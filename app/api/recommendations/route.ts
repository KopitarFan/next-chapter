type RequestBody = {
  moods?: string[];
  maxHours?: number;
  ownedTitles?: string[];
  genres?: string[];
  authors?: string[];
  narrators?: string[];
  offset?: number;
  limit?: number;
  contentFilters?: {
    fiction?: boolean;
    nonfiction?: boolean;
    children?: boolean;
  };
};

type GoogleVolume = {
  id: string;
  volumeInfo?: {
    title?: string;
    authors?: string[];
    description?: string;
    categories?: string[];
    imageLinks?: { thumbnail?: string };
    previewLink?: string;
    infoLink?: string;
    averageRating?: number;
    ratingsCount?: number;
  };
};

type Candidate = {
  id: string;
  title: string;
  author: string;
  narrator: string;
  hours: number;
  genre: string;
  mood: string[];
  description: string;
  accent: string;
  score: number;
  source: "Google Books" | "Google Books + Spotify";
  externalUrl: string;
};

const accents = ["violet", "coral", "lime", "blue", "gold"];
const moodWords: Record<string, string[]> = {
  immersive: ["epic", "world", "adventure", "sweeping", "journey", "fantasy"],
  clever: ["mystery", "detective", "puzzle", "wit", "intellectual", "ingenious"],
  hopeful: ["uplifting", "hope", "heartwarming", "friendship", "healing", "love"],
  atmospheric: ["haunting", "lyrical", "gothic", "atmospheric", "evocative", "landscape"],
  witty: ["funny", "humor", "comic", "witty", "satire", "hilarious"],
  tense: ["thriller", "suspense", "murder", "danger", "gripping", "survival"],
};

function normalize(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function stripHTML(value: string) {
  return value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function inferMoods(description: string, categories: string[]) {
  const haystack = `${description} ${categories.join(" ")}`.toLowerCase();
  return Object.entries(moodWords)
    .filter(([, words]) => words.some((word) => haystack.includes(word)))
    .map(([mood]) => mood)
    .slice(0, 3);
}

function classifyBook(categories: string[], description: string) {
  const categoryText = categories.join(" ").toLowerCase();
  const descriptionText = description.toLowerCase();
  const children = /juvenile|children|young adult|middle grade|picture book/.test(categoryText);
  const explicitNonfiction = /\bnon[\s-]?fiction\b/.test(categoryText);
  const explicitFiction = !explicitNonfiction && (
    /\bfiction\b|\bfantasy\b|\bmystery\b|\bromance\b|\bhorror\b|\bthriller\b/.test(categoryText)
  );
  const nonfictionCategory = !explicitFiction && (
    explicitNonfiction ||
    /\bbiography\b|\bmemoir\b|\bhistory\b|\bscience\b|\bpsychology\b|\bbusiness\b|\bself-help\b|\btrue crime\b|\bphilosophy\b|\breligion\b|\btravel\b|\bpolitics\b|\bsocial science\b/.test(categoryText)
  );

  if (explicitFiction || nonfictionCategory) {
    return { children, fiction: explicitFiction, nonfiction: nonfictionCategory };
  }

  const fictionFromDescription = /\bnovel\b|\bfantasy\b|\bmystery\b|\bromance\b|\bhorror\b|\bthriller\b|\bfictional\b/.test(descriptionText);
  const nonfictionFromDescription = !fictionFromDescription && (
    /\bmemoir\b|\bbiography\b|\btrue story\b|\bresearch\b|\bguide\b|\bhistory of\b|\bjournalist\b|\bscientist\b/.test(descriptionText)
  );
  return { children, fiction: fictionFromDescription, nonfiction: nonfictionFromDescription };
}

async function googleSearch(query: string, startIndex: number, maxResults: number) {
  const params = new URLSearchParams({
    q: query,
    printType: "books",
    langRestrict: "en",
    maxResults: String(Math.min(40, Math.max(5, maxResults))),
    startIndex: String(Math.max(0, startIndex)),
    orderBy: "relevance",
  });
  if (process.env.GOOGLE_BOOKS_API_KEY) params.set("key", process.env.GOOGLE_BOOKS_API_KEY);
  const response = await fetch(`https://www.googleapis.com/books/v1/volumes?${params}`, {
    headers: { Accept: "application/json" },
  });
  if (!response.ok) throw new Error(`Google Books returned ${response.status}`);
  const data = (await response.json()) as { items?: GoogleVolume[] };
  return data.items ?? [];
}

async function spotifyToken() {
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  if (!clientId || !clientSecret) return null;
  const credentials = btoa(`${clientId}:${clientSecret}`);
  const response = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  if (!response.ok) return null;
  const data = (await response.json()) as { access_token?: string };
  return data.access_token ?? null;
}

async function spotifyEnrich(candidate: Candidate, token: string) {
  const params = new URLSearchParams({
    q: `${candidate.title} ${candidate.author}`,
    type: "audiobook",
    market: "US",
    limit: "3",
  });
  const response = await fetch(`https://api.spotify.com/v1/search?${params}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) return candidate;
  const data = (await response.json()) as {
    audiobooks?: {
      items?: Array<{
        id: string;
        name: string;
        narrators?: Array<{ name: string }>;
        external_urls?: { spotify?: string };
      }>;
    };
  };
  const match = data.audiobooks?.items?.find((item) => normalize(item.name) === normalize(candidate.title))
    ?? data.audiobooks?.items?.[0];
  if (!match) return candidate;

  let hours = 0;
  const details = await fetch(`https://api.spotify.com/v1/audiobooks/${match.id}?market=US`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (details.ok) {
    const audiobook = (await details.json()) as {
      chapters?: { items?: Array<{ duration_ms?: number }> };
    };
    hours = (audiobook.chapters?.items ?? []).reduce((sum, chapter) => sum + (chapter.duration_ms ?? 0), 0) / 3_600_000;
  }

  return {
    ...candidate,
    narrator: match.narrators?.map((narrator) => narrator.name).join(" & ") || candidate.narrator,
    hours: hours ? Math.round(hours * 10) / 10 : candidate.hours,
    source: "Google Books + Spotify" as const,
    externalUrl: match.external_urls?.spotify ?? candidate.externalUrl,
    score: Math.min(98, candidate.score + 4),
  };
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as RequestBody;
    const owned = new Set((body.ownedTitles ?? []).map(normalize));
    const selectedMoods = body.moods ?? [];
    const favoriteGenres = body.genres ?? [];
    const offset = Math.max(0, body.offset ?? 0);
    const limit = Math.min(20, Math.max(5, body.limit ?? 10));
    const filters = {
      fiction: body.contentFilters?.fiction ?? true,
      nonfiction: body.contentFilters?.nonfiction ?? false,
      children: body.contentFilters?.children ?? false,
    };
    const queries = [
      favoriteGenres[0] ? `subject:${favoriteGenres[0]}` : "",
      favoriteGenres[1] ? `subject:${favoriteGenres[1]}` : selectedMoods.join(" "),
      selectedMoods.length ? selectedMoods.join(" ") : "award winning fiction",
    ].filter(Boolean);

    const results = await Promise.allSettled(queries.map((query) => googleSearch(query, offset, limit)));
    const volumes = results.flatMap((result) => result.status === "fulfilled" ? result.value : []);
    const seen = new Set<string>();
    const candidates: Candidate[] = [];

    for (const volume of volumes) {
      const info = volume.volumeInfo ?? {};
      const title = info.title?.trim();
      const description = stripHTML(info.description ?? "");
      if (!title || !description || owned.has(normalize(title)) || seen.has(normalize(title))) continue;
      seen.add(normalize(title));
      const categories = info.categories ?? [];
      const classification = classifyBook(categories, description);
      if (!filters.children && classification.children) continue;
      if (!filters.fiction && classification.fiction) continue;
      if (!filters.nonfiction && classification.nonfiction) continue;
      if (!classification.fiction && !classification.nonfiction) continue;
      if (!filters.fiction && !filters.nonfiction) continue;
      const inferredMoods = inferMoods(description, categories);
      const moodScore = inferredMoods.filter((mood) => selectedMoods.includes(mood)).length * 9;
      const genreScore = categories.some((category) =>
        favoriteGenres.some((genre) => category.toLowerCase().includes(genre.toLowerCase())),
      ) ? 12 : 0;
      const authorScore = (info.authors ?? []).some((author) =>
        (body.authors ?? []).some((favorite) => normalize(author) === normalize(favorite)),
      ) ? 10 : 0;
      const ratingScore = Math.min(8, Math.round((info.averageRating ?? 0) * 1.5));
      candidates.push({
        id: volume.id,
        title,
        author: info.authors?.join(" & ") || "Unknown author",
        narrator: "Audiobook edition lookup pending",
        hours: 0,
        genre: categories[0] || "Fiction",
        mood: inferredMoods.length ? inferredMoods : selectedMoods.slice(0, 2),
        description: description.length > 240 ? `${description.slice(0, 237)}…` : description,
        accent: accents[candidates.length % accents.length],
        score: Math.min(94, 61 + moodScore + genreScore + authorScore + ratingScore),
        source: "Google Books",
        externalUrl: info.infoLink ?? info.previewLink ?? `https://books.google.com/books?id=${volume.id}`,
      });
    }

    const initial = candidates.sort((a, b) => b.score - a.score).slice(0, limit);
    const token = await spotifyToken();
    const enriched = token
      ? await Promise.all(initial.map((candidate, index) => index < 10 ? spotifyEnrich(candidate, token) : candidate))
      : initial;
    enriched.sort((a, b) => b.score - a.score);

    return Response.json({
      recommendations: enriched,
      sources: {
        google: true,
        spotify: Boolean(token),
      },
      hasMore: enriched.length >= limit,
    });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Recommendation search failed" },
      { status: 500 },
    );
  }
}
