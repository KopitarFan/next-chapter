"use client";

import { ChangeEvent, useEffect, useMemo, useState } from "react";

type Recommendation = {
  title: string;
  author: string;
  narrator: string;
  hours: number;
  genre: string;
  mood: string[];
  description: string;
  accent: string;
  score?: number;
  source?: string;
  externalUrl?: string;
  rating?: number;
  ratingsCount?: number;
  communityLabel?: string;
  reddit?: {
    searchUrl: string;
    label: string;
    score: number;
    discussionCount: number;
    discussions: Array<{
      title: string;
      url: string;
      subreddit: string;
      score: number;
      comments: number;
    }>;
  };
};

type LibraryBook = {
  title: string;
  authors: string[];
  narrators: string[];
  genres: string[];
  finished: boolean;
};

type FeedbackKind = "not-interested" | "not-now" | "already-read";

type FeedbackEntry = {
  book: Recommendation;
  kind: FeedbackKind;
};

const catalog: Recommendation[] = [
  {
    title: "The Will of the Many",
    author: "James Islington",
    narrator: "Euan Morton",
    hours: 28.2,
    genre: "Fantasy",
    mood: ["immersive", "clever", "tense"],
    description: "A razor-smart academy mystery built around power, identity, and a rebellion hiding in plain sight.",
    accent: "violet",
  },
  {
    title: "Sea of Tranquility",
    author: "Emily St. John Mandel",
    narrator: "John Lee & ensemble",
    hours: 5.7,
    genre: "Science fiction",
    mood: ["thoughtful", "atmospheric", "hopeful"],
    description: "A luminous, time-bending novel about art, exile, and the strange connections that survive centuries.",
    accent: "coral",
  },
  {
    title: "The Tainted Cup",
    author: "Robert Jackson Bennett",
    narrator: "Andrew Fallaize",
    hours: 13.5,
    genre: "Fantasy mystery",
    mood: ["clever", "witty", "immersive"],
    description: "A brilliant detective and her anxious assistant investigate an impossible murder in a strange empire.",
    accent: "lime",
  },
  {
    title: "North Woods",
    author: "Daniel Mason",
    narrator: "Mark Bramhall & ensemble",
    hours: 13.1,
    genre: "Literary fiction",
    mood: ["atmospheric", "thoughtful", "surprising"],
    description: "One New England house becomes the stage for centuries of longing, comedy, violence, and wonder.",
    accent: "blue",
  },
  {
    title: "The Adventures of Amina al-Sirafi",
    author: "Shannon Chakraborty",
    narrator: "Lameece Issaq",
    hours: 16.8,
    genre: "Historical fantasy",
    mood: ["adventurous", "witty", "immersive"],
    description: "A retired pirate captain is pulled into one last impossible job across the medieval Indian Ocean.",
    accent: "gold",
  },
  {
    title: "Yellowface",
    author: "R. F. Kuang",
    narrator: "Helen Laser",
    hours: 8.5,
    genre: "Satire",
    mood: ["tense", "witty", "provocative"],
    description: "A propulsive literary thriller about ambition, identity, and a lie that becomes impossible to contain.",
    accent: "coral",
  },
  {
    title: "Piranesi",
    author: "Susanna Clarke",
    narrator: "Chiwetel Ejiofor",
    hours: 6.8,
    genre: "Literary fantasy",
    mood: ["atmospheric", "thoughtful", "immersive"],
    description: "A haunting puzzle-box of a novel set inside an endless house filled with statues, tides, and secrets.",
    accent: "blue",
  },
  {
    title: "Tomorrow, and Tomorrow, and Tomorrow",
    author: "Gabrielle Zevin",
    narrator: "Jennifer Kim & Julian Cihi",
    hours: 13.9,
    genre: "Literary fiction",
    mood: ["thoughtful", "hopeful", "immersive"],
    description: "A moving story of friendship, creative obsession, and the games people build together across decades.",
    accent: "violet",
  },
  {
    title: "The Spear Cuts Through Water",
    author: "Simon Jimenez",
    narrator: "Joel de la Fuente",
    hours: 16.8,
    genre: "Epic fantasy",
    mood: ["immersive", "atmospheric", "surprising"],
    description: "A formally daring, deeply human epic about two warriors escorting a fallen god across a broken land.",
    accent: "coral",
  },
  {
    title: "A Gentleman in Moscow",
    author: "Amor Towles",
    narrator: "Nicholas Guy Smith",
    hours: 17.8,
    genre: "Historical fiction",
    mood: ["witty", "hopeful", "thoughtful"],
    description: "An elegant, warmhearted life unfolds inside a grand hotel while history reshapes the world outside.",
    accent: "gold",
  },
  {
    title: "Remarkably Bright Creatures",
    author: "Shelby Van Pelt",
    narrator: "Marin Ireland & Michael Urie",
    hours: 11.3,
    genre: "Contemporary fiction",
    mood: ["hopeful", "witty", "thoughtful"],
    description: "A grieving aquarium cleaner and a remarkably observant octopus untangle an old disappearance.",
    accent: "lime",
  },
  {
    title: "Dungeon Crawler Carl",
    author: "Matt Dinniman",
    narrator: "Jeff Hays",
    hours: 13.3,
    genre: "Science fantasy",
    mood: ["witty", "tense", "immersive"],
    description: "A spectacularly performed, darkly funny survival adventure built for listeners who want momentum.",
    accent: "coral",
  },
  {
    title: "An Immense World",
    author: "Ed Yong",
    narrator: "Ed Yong",
    hours: 14.2,
    genre: "Science",
    mood: ["thoughtful", "surprising", "hopeful"],
    description: "A vivid tour through the radically different sensory worlds experienced by the animals around us.",
    accent: "blue",
  },
  {
    title: "The Wager",
    author: "David Grann",
    narrator: "Dion Graham",
    hours: 8.5,
    genre: "Narrative history",
    mood: ["tense", "immersive", "surprising"],
    description: "Shipwreck, mutiny, endurance, and competing versions of truth collide in a gripping maritime history.",
    accent: "gold",
  },
  {
    title: "Babel",
    author: "R. F. Kuang",
    narrator: "Chris Lew Kum Hoi & Billie Fulford-Brown",
    hours: 21.8,
    genre: "Historical fantasy",
    mood: ["clever", "immersive", "provocative"],
    description: "Language becomes literal power in a dark-academia epic about translation, empire, and resistance.",
    accent: "violet",
  },
  {
    title: "The Thursday Murder Club",
    author: "Richard Osman",
    narrator: "Lesley Manville",
    hours: 12.4,
    genre: "Mystery",
    mood: ["witty", "clever", "hopeful"],
    description: "Four irrepressible retirement-village friends apply their considerable talents to a fresh murder.",
    accent: "lime",
  },
];

const moodOptions = ["immersive", "clever", "hopeful", "atmospheric", "witty", "tense"];
const genreOptions = [
  "Science fiction",
  "Fantasy",
  "Mystery",
  "Thriller",
  "Historical fiction",
  "Literary fiction",
  "Biography",
  "History",
  "Science",
  "Romance",
  "Horror",
  "Humor",
];
const storageKey = "next-chapter-state-v1";

function splitCSVLine(line: string) {
  const values: string[] = [];
  let value = "";
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    if (character === '"') {
      if (quoted && line[index + 1] === '"') {
        value += '"';
        index += 1;
      } else {
        quoted = !quoted;
      }
    } else if (character === "," && !quoted) {
      values.push(value.trim());
      value = "";
    } else {
      value += character;
    }
  }
  values.push(value.trim());
  return values;
}

function asList(value: unknown) {
  if (Array.isArray(value)) return value.map(String).filter(Boolean);
  return String(value ?? "")
    .split(/\s*(?:;|\||,|\/)\s*/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function normalizeBook(record: Record<string, unknown>): LibraryBook {
  const entries = Object.fromEntries(
    Object.entries(record).map(([key, value]) => [key.toLowerCase().replace(/[^a-z0-9]/g, ""), value]),
  );
  const first = (...keys: string[]) => keys.map((key) => entries[key]).find((value) => value != null && value !== "");
  const status = String(first("status", "listeningstatus", "state", "finished", "isfinished") ?? "").toLowerCase();
  return {
    title: String(first("title", "shorttitle", "booktitle", "name") ?? "").trim(),
    authors: asList(first("authors", "author", "authorname")),
    narrators: asList(first("narrators", "narrator", "narratorname")),
    genres: asList(first("genres", "genre", "categories", "category", "tags")),
    finished: /finished|complete|completed|true|yes|100/.test(status),
  };
}

function parseLibrary(text: string, fileName: string) {
  if (fileName.toLowerCase().endsWith(".json")) {
    const parsed = JSON.parse(text);
    const records = Array.isArray(parsed) ? parsed : parsed.books ?? parsed.items ?? parsed.library ?? [];
    return (records as Record<string, unknown>[]).map(normalizeBook).filter((book) => book.title);
  }
  const lines = text.split(/\r?\n/).filter((line) => line.trim());
  if (lines.length < 2) return [];
  const headers = splitCSVLine(lines[0]);
  return lines
    .slice(1)
    .map((line) => {
      const values = splitCSVLine(line);
      return normalizeBook(Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ""])));
    })
    .filter((book) => book.title);
}

function topSignals(library: LibraryBook[], field: "authors" | "narrators" | "genres", limit = 3) {
  const counts = new Map<string, number>();
  library.forEach((book) => {
    book[field].forEach((value) => counts.set(value, (counts.get(value) ?? 0) + (book.finished ? 2 : 1)));
  });
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit).map(([value]) => value);
}

function scoreBook(book: Recommendation, moods: string[], genres: string[], maxHours: number, library: LibraryBook[]) {
  const moodScore = book.mood.filter((m) => moods.includes(m)).length * 12;
  const selectedGenreScore = genres.some((genre) =>
    book.genre.toLowerCase().includes(genre.toLowerCase()) || genre.toLowerCase().includes(book.genre.toLowerCase()),
  ) ? 16 : 0;
  const lengthScore = book.hours <= maxHours ? 9 : Math.max(-10, 9 - (book.hours - maxHours) * 2);
  const affinity = [...book.title].reduce((sum, char) => sum + char.charCodeAt(0), 0) % 11;
  const favoriteAuthors = topSignals(library, "authors", 6).map((item) => item.toLowerCase());
  const favoriteNarrators = topSignals(library, "narrators", 6).map((item) => item.toLowerCase());
  const favoriteGenres = topSignals(library, "genres", 8).map((item) => item.toLowerCase());
  const authorScore = favoriteAuthors.some((author) => book.author.toLowerCase().includes(author)) ? 10 : 0;
  const narratorScore = favoriteNarrators.some((narrator) => book.narrator.toLowerCase().includes(narrator)) ? 8 : 0;
  const genreScore = favoriteGenres.some((genre) =>
    book.genre.toLowerCase().includes(genre) || genre.includes(book.genre.toLowerCase()),
  ) ? 12 : 0;
  return Math.min(98, 61 + moodScore + selectedGenreScore + lengthScore + affinity + authorScore + narratorScore + genreScore);
}

export default function Home() {
  const [step, setStep] = useState<"welcome" | "taste" | "results">("welcome");
  const [moods, setMoods] = useState<string[]>(["immersive", "clever"]);
  const [genres, setGenres] = useState<string[]>(["Science fiction", "Fantasy"]);
  const [maxHours, setMaxHours] = useState(16);
  const [libraryCount, setLibraryCount] = useState(0);
  const [libraryName, setLibraryName] = useState("");
  const [library, setLibrary] = useState<LibraryBook[]>([]);
  const [importError, setImportError] = useState("");
  const [saved, setSaved] = useState<string[]>([]);
  const [liveRecommendations, setLiveRecommendations] = useState<Recommendation[]>([]);
  const [catalogStatus, setCatalogStatus] = useState<"idle" | "loading" | "live" | "fallback">("idle");
  const [sourceStatus, setSourceStatus] = useState({ google: false, spotify: false, reddit: false });
  const [resultLimit, setResultLimit] = useState(10);
  const [contentFilters, setContentFilters] = useState({
    fiction: true,
    nonfiction: false,
    children: false,
  });
  const [popularity, setPopularity] = useState<"low" | "balanced" | "high">("balanced");
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [feedback, setFeedback] = useState<FeedbackEntry[]>([]);
  const [storageReady, setStorageReady] = useState(false);
  const [persistenceMode, setPersistenceMode] = useState<"account" | "device">("device");

  useEffect(() => {
    let active = true;
    async function restoreState() {
      try {
        let state: {
          library?: LibraryBook[];
          libraryName?: string;
          feedback?: FeedbackEntry[];
          saved?: string[];
        } | null = null;
        const response = await fetch("/api/state");
        if (response.ok) {
          const remote = await response.json() as { state?: typeof state };
          state = remote.state ?? null;
          setPersistenceMode("account");
        }
        if (!state) {
          const stored = window.localStorage.getItem(storageKey);
          state = stored ? JSON.parse(stored) : null;
        }
        if (!active || !state) return;
        const restoredLibrary = Array.isArray(state.library) ? state.library : [];
        setLibrary(restoredLibrary);
        setLibraryCount(restoredLibrary.length);
        setLibraryName(state.libraryName ?? "");
        setFeedback(Array.isArray(state.feedback) ? state.feedback : []);
        setSaved(Array.isArray(state.saved) ? state.saved : []);
      } catch {
        window.localStorage.removeItem(storageKey);
      } finally {
        if (active) setStorageReady(true);
      }
    }
    void restoreState();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    const state = {
      library,
      libraryName,
      feedback,
      saved,
    };
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      // Account persistence remains authoritative when browser storage is unavailable.
    }
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch("/api/state", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(state),
        });
        if (response.ok) setPersistenceMode("account");
      } catch {
        setPersistenceMode("device");
      }
    }, 500);
    return () => window.clearTimeout(timer);
  }, [storageReady, library, libraryName, feedback, saved]);

  const tasteSignals = useMemo(() => ({
    authors: topSignals(library, "authors"),
    narrators: topSignals(library, "narrators"),
    genres: topSignals(library, "genres"),
    finished: library.filter((book) => book.finished).length,
  }), [library]);

  const ranked = useMemo(
    () =>
      catalog
        .filter((book) => !library.some((owned) => owned.title.toLowerCase() === book.title.toLowerCase()))
        .map((book) => ({ ...book, score: scoreBook(book, moods, genres, maxHours, library) }))
        .sort((a, b) => b.score - a.score),
    [moods, genres, maxHours, library],
  );

  function importLibrary(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const books = parseLibrary(String(reader.result ?? ""), file.name);
        if (!books.length) throw new Error("No recognizable titles found");
        setLibrary(books);
        setLibraryCount(books.length);
        setLibraryName(file.name);
        setImportError("");
      } catch {
        setLibrary([]);
        setLibraryCount(0);
        setLibraryName("");
        setImportError("We couldn’t read that export. Try an OpenAudible CSV or JSON file.");
      }
    };
    reader.readAsText(file);
  }

  function toggleMood(mood: string) {
    setMoods((current) =>
      current.includes(mood) ? current.filter((item) => item !== mood) : [...current, mood],
    );
  }

  function toggleGenre(genre: string) {
    setGenres((current) =>
      current.includes(genre) ? current.filter((item) => item !== genre) : [...current, genre],
    );
  }

  function changeContentFilter(key: keyof typeof contentFilters) {
    setContentFilters((current) => ({ ...current, [key]: !current[key] }));
    setLiveRecommendations([]);
    setCatalogStatus("idle");
    setHasMore(true);
    if (step === "results") {
      setStep("taste");
      requestAnimationFrame(() => document.querySelector("#recommender")?.scrollIntoView({ behavior: "smooth" }));
    }
  }

  function begin() {
    setStep("taste");
    requestAnimationFrame(() => document.querySelector("#recommender")?.scrollIntoView({ behavior: "smooth" }));
  }

  async function fetchRecommendations(offset: number, append: boolean) {
    if (append) setLoadingMore(true);
    else setCatalogStatus("loading");
    try {
      const response = await fetch("/api/recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          moods,
          maxHours,
          ownedTitles: [
            ...library.map((book) => book.title),
            ...feedback.map((entry) => entry.book.title),
            ...(append ? liveRecommendations.map((book) => book.title) : []),
          ],
          genres: [...new Set([...genres, ...tasteSignals.genres])],
          authors: tasteSignals.authors,
          narrators: tasteSignals.narrators,
          offset,
          limit: resultLimit,
          contentFilters,
          popularity,
        }),
      });
      if (!response.ok) throw new Error("Catalog unavailable");
      const data = await response.json() as {
        recommendations?: Recommendation[];
        sources?: { google: boolean; spotify: boolean; reddit: boolean };
        hasMore?: boolean;
      };
      if (!data.recommendations?.length) throw new Error("No catalog matches");
      setLiveRecommendations((current) => append ? [...current, ...data.recommendations!] : data.recommendations!);
      setSourceStatus(data.sources ?? { google: true, spotify: false, reddit: false });
      setHasMore(data.hasMore ?? false);
      setCatalogStatus("live");
    } catch {
      if (!append) {
        setLiveRecommendations([]);
        setSourceStatus({ google: false, spotify: false, reddit: false });
        setCatalogStatus("fallback");
      } else {
        setHasMore(false);
      }
    } finally {
      setLoadingMore(false);
    }
  }

  async function reveal() {
    setStep("results");
    requestAnimationFrame(() => document.querySelector("#results")?.scrollIntoView({ behavior: "smooth" }));
    await fetchRecommendations(0, false);
  }

  function giveFeedback(book: Recommendation, kind: FeedbackKind) {
    setFeedback((current) => [...current, { book, kind }]);
    setLiveRecommendations((current) => current.filter((item) => item.title !== book.title));
  }

  function undoFeedback(index: number) {
    const entry = feedback[index];
    if (!entry) return;
    setLiveRecommendations((current) => [entry.book, ...current]);
    setFeedback((current) => current.filter((_, itemIndex) => itemIndex !== index));
  }

  function forgetSavedData() {
    window.localStorage.removeItem(storageKey);
    void fetch("/api/state", { method: "DELETE" });
    setLibrary([]);
    setLibraryCount(0);
    setLibraryName("");
    setFeedback([]);
    setSaved([]);
    setLiveRecommendations([]);
    setCatalogStatus("idle");
  }

  return (
    <main>
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      <nav className="nav">
        <button className="brand" onClick={() => setStep("welcome")} aria-label="Next Chapter home">
          <span className="brand-mark">N</span>
          <span>NEXT CHAPTER</span>
        </button>
        <div className="nav-right">
          <span className="privacy"><i /> Local-first prototype</span>
          <button className="nav-button" onClick={begin}>Find a book <span>↗</span></button>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow"><span>✦</span> Your personal listening oracle</p>
          <h1>Your next great listen is <em>already waiting.</em></h1>
          <p className="lede">
            Bring your listening history. We’ll read the signals in your library,
            match tonight’s mood, and surface the audiobook that belongs in your ears next.
          </p>
          <button className="primary" onClick={begin}>Find my next listen <span>→</span></button>
          <p className="microcopy">No account needed · Your library stays on this device</p>
        </div>

        <div className="hero-orbit" aria-label="Featured recommendation preview">
          <div className="orbit orbit-a" />
          <div className="orbit orbit-b" />
          <div className="float-chip taste-chip"><b>✦</b><span><small>TASTE MATCH</small>Rich world-building</span></div>
          <div className="float-chip time-chip"><b>◷</b><span><small>JUST RIGHT</small>13h 32m</span></div>
          <article className="preview-card">
            <div className="book-art">
              <span className="book-kicker">A NOVEL</span>
              <strong>THE<br />TAINTED<br />CUP</strong>
              <span className="book-author">ROBERT JACKSON BENNETT</span>
              <div className="sun" />
              <div className="mountain m-one" />
              <div className="mountain m-two" />
            </div>
            <div className="preview-info">
              <div className="match-line"><span>96% match</span><i><b /></i></div>
              <p>“A strange, brilliant mystery with exactly the kind of world you disappear into.”</p>
              <div className="preview-meta"><span>Fantasy mystery</span><span>13h 32m</span></div>
            </div>
          </article>
        </div>
      </section>

      <section className="stats-strip">
        <div><strong>{libraryCount || "—"}</strong><span>Titles in your library</span></div>
        <div><strong>{tasteSignals.finished || "—"}</strong><span>Finished titles detected</span></div>
        <div><strong>{moods.length}</strong><span>Taste signals selected</span></div>
        <div className="ready"><i /><span>{libraryName ? `${libraryName} ready` : "Ready when you are"}</span></div>
      </section>

      <section id="recommender" className="recommender">
        <div className="section-heading">
          <p className="eyebrow"><span>01</span> Bring your listening history</p>
          <h2>Let your library do the talking.</h2>
          <p>Your authors, narrators, genres, and completed books create a much richer taste signal.</p>
        </div>

        <div className="input-grid library-only">
          <label className="upload">
            <input type="file" accept=".csv,.json,.txt" onChange={importLibrary} />
            <span className="upload-icon">↥</span>
            <span><strong>{libraryName || "Add your Audible library"}</strong><small>{libraryCount ? `${libraryCount} titles found` : "Drop in a CSV, JSON, or text export"}</small></span>
            <b>{libraryCount ? "✓" : "Browse"}</b>
          </label>
        </div>
        {importError && <p className="import-error">{importError}</p>}
        {library.length > 0 && (
          <>
            <div className="library-profile">
              <div>
              <span>FINISHED</span>
              <strong>{tasteSignals.finished || "—"}</strong>
              </div>
              <div>
              <span>TOP AUTHORS</span>
              <p>{tasteSignals.authors.join(" · ") || "Not included in export"}</p>
              </div>
              <div>
              <span>FAVORITE NARRATORS</span>
              <p>{tasteSignals.narrators.join(" · ") || "Not included in export"}</p>
              </div>
              <div>
              <span>GENRE SIGNALS</span>
              <p>{tasteSignals.genres.join(" · ") || "Not included in export"}</p>
              </div>
            </div>
            <div className="local-save-note">
              <span><i /> Library and feedback saved to this {persistenceMode === "account" ? "account" : "device"}</span>
              <button onClick={forgetSavedData}>Forget saved data</button>
            </div>
          </>
        )}

        {step !== "welcome" && (
          <div className="taste-panel">
            <div className="taste-header">
              <div>
                <p className="eyebrow"><span>02</span> Set tonight’s frequency</p>
                <h2>What are you in the mood for?</h2>
              </div>
              <label className="length">
                <span>Up to <strong>{maxHours} hours</strong></span>
                <input type="range" min="5" max="30" value={maxHours} onChange={(e) => setMaxHours(Number(e.target.value))} />
              </label>
            </div>
            <div className="mood-list">
              {moodOptions.map((mood) => (
                <button key={mood} className={moods.includes(mood) ? "active" : ""} onClick={() => toggleMood(mood)}>
                  {mood}<span>{moods.includes(mood) ? "✓" : "+"}</span>
                </button>
              ))}
            </div>
            <div className="genre-picker">
              <div className="picker-label">
                <span>GENRES</span>
                <small>Choose as many as you like</small>
              </div>
              <div className="genre-list">
                {genreOptions.map((genre) => (
                  <button key={genre} className={genres.includes(genre) ? "active" : ""} onClick={() => toggleGenre(genre)}>
                    <span>{genre}</span><b>{genres.includes(genre) ? "✓" : "+"}</b>
                  </button>
                ))}
              </div>
            </div>
            <div className="catalog-gates">
              <div className="picker-label">
                <span>CATALOG FILTERS</span>
                <small>Set the boundaries before we search</small>
              </div>
              <div className="toggle-list">
                {[
                  { key: "fiction", label: "Fiction", description: "Novels, stories, fantasy, mystery, and more" },
                  { key: "nonfiction", label: "Non-fiction", description: "History, biography, science, ideas, and more" },
                  { key: "children", label: "Children’s / Juvenile", description: "Include younger-reader and family titles" },
                ].map((filter) => {
                  const key = filter.key as keyof typeof contentFilters;
                  return (
                    <button
                      key={key}
                      className={contentFilters[key] ? "active" : ""}
                      role="switch"
                      aria-checked={contentFilters[key]}
                      onClick={() => changeContentFilter(key)}
                    >
                      <span><strong>{filter.label}</strong><small>{filter.description}</small></span>
                      <i><b /></i>
                    </button>
                  );
                })}
              </div>
              {!contentFilters.fiction && !contentFilters.nonfiction && (
                <p className="filter-warning">Turn on Fiction or Non-fiction to generate recommendations.</p>
              )}
            </div>
            <div className="popularity-control">
              <div>
                <span>POPULARITY INFLUENCE</span>
                <small>How much should other readers affect your ranking?</small>
              </div>
              <div className="segmented" role="group" aria-label="Popularity influence">
                {(["low", "balanced", "high"] as const).map((level) => (
                  <button key={level} className={popularity === level ? "active" : ""} onClick={() => setPopularity(level)}>
                    {level}
                  </button>
                ))}
              </div>
            </div>
            <button className="primary reveal" onClick={reveal} disabled={!contentFilters.fiction && !contentFilters.nonfiction}>
              Read my taste <span>✦</span>
            </button>
          </div>
        )}
      </section>

      {step === "results" && (
        <section id="results" className="results">
          <div className="results-top">
            <div>
              <p className="eyebrow"><span>✦</span> Your listening shortlist</p>
              <h2>Ten possibilities. One clear favorite.</h2>
            </div>
            <button className="text-button" onClick={() => setStep("taste")}>Adjust your taste ↗</button>
          </div>
          <div className={`catalog-status ${catalogStatus}`}>
            <i />
            {catalogStatus === "loading" && <span>Searching live book and audiobook catalogs…</span>}
            {catalogStatus === "live" && (
              <span>
                Live discovery from Google Books
                {sourceStatus.spotify ? " · Audiobook editions enriched by Spotify" : " · Spotify enrichment awaiting credentials"}
                {sourceStatus.reddit ? " · Reddit reader signal active" : " · Reddit discussion links ready"}
              </span>
            )}
            {catalogStatus === "fallback" && <span>Live search is temporarily unavailable · Showing the curated fallback catalog</span>}
          </div>
          <div className="result-grid">
            {(liveRecommendations.length ? liveRecommendations : ranked.slice(0, 10)).map((book, index) => (
              <article className={`result-card ${index === 0 ? "winner" : ""}`} key={book.title}>
                {index === 0 && <span className="best">BEST MATCH</span>}
                <div className={`mini-cover ${book.accent}`}>
                  <small>{book.genre}</small>
                  <strong>{book.title}</strong>
                  <span>{book.author}</span>
                </div>
                <div className="result-content">
                  <div className="score"><strong>{book.score}%</strong><span>taste match</span></div>
                  <h3>{book.title}</h3>
                  <p className="byline">{book.author} · Narrated by {book.narrator}</p>
                  {book.rating && book.ratingsCount ? (
                    <div className="community-rating">
                      <strong>{book.rating.toFixed(1)} <span>★</span></strong>
                      <p>{book.ratingsCount.toLocaleString()} ratings</p>
                      <small>{book.communityLabel}</small>
                    </div>
                  ) : book.source ? (
                    <div className="community-rating muted">
                      <strong>—</strong><p>No reliable consensus</p><small>Limited rating data</small>
                    </div>
                  ) : null}
                  {book.reddit && (
                    <div className={`reddit-signal ${book.reddit.discussions.length ? "active" : ""}`}>
                      <div className="reddit-signal-head">
                        <span><b>r/</b> Reader signal</span>
                        {book.reddit.discussions.length > 0 && (
                          <small>{book.reddit.discussionCount} relevant threads · {book.reddit.score.toFixed(1)} signal</small>
                        )}
                      </div>
                      <p>{book.reddit.label}</p>
                      {book.reddit.discussions.length > 0 && (
                        <div className="reddit-discussions">
                          {book.reddit.discussions.map((discussion) => (
                            <a href={discussion.url} target="_blank" rel="noreferrer" key={discussion.url}>
                              <span>{discussion.title}</span>
                              <small>r/{discussion.subreddit} · {discussion.score} votes · {discussion.comments} comments</small>
                            </a>
                          ))}
                        </div>
                      )}
                      <a className="reddit-search" href={book.reddit.searchUrl} target="_blank" rel="noreferrer">
                        {book.reddit.discussions.length ? "See more on Reddit ↗" : "Search this book on Reddit ↗"}
                      </a>
                    </div>
                  )}
                  <p className="reason">{book.description}</p>
                  {library.length > 0 && (
                    <p className="library-reason">
                      ✦ Shaped by {tasteSignals.genres[0] ? `your interest in ${tasteSignals.genres[0]}` : "your library history"}
                      {tasteSignals.narrators.some((name) => book.narrator.toLowerCase().includes(name.toLowerCase()))
                        ? " and a narrator you already know"
                        : ""}.
                    </p>
                  )}
                  <div className="pills">
                    {book.mood.slice(0, 2).map((mood) => <span key={mood}>{mood}</span>)}
                    {book.hours > 0 && <span>{book.hours}h</span>}
                    {book.source && <span>{book.source}</span>}
                  </div>
                  <div className="result-actions">
                    <button
                      className={saved.includes(book.title) ? "saved" : ""}
                      onClick={() => setSaved((items) => items.includes(book.title) ? items.filter((x) => x !== book.title) : [...items, book.title])}
                    >
                      {saved.includes(book.title) ? "Saved ✓" : "Shortlist +"}
                    </button>
                    {book.externalUrl && <a href={book.externalUrl} target="_blank" rel="noreferrer">View title ↗</a>}
                  </div>
                  <div className="feedback-actions" aria-label={`Feedback for ${book.title}`}>
                    <button onClick={() => giveFeedback(book, "not-interested")}><span>×</span>Not interested</button>
                    <button onClick={() => giveFeedback(book, "not-now")}><span>◷</span>Not for now</button>
                    <button onClick={() => giveFeedback(book, "already-read")}><span>✓</span>Already read</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          {feedback.length > 0 && (
            <div className="feedback-history">
              <span>RECENT FEEDBACK</span>
              <div>
                {feedback.slice(-3).map((entry, index) => {
                  const actualIndex = Math.max(0, feedback.length - 3) + index;
                  return (
                    <p key={`${entry.book.title}-${actualIndex}`}>
                      <b>{entry.book.title}</b>
                      <small>{entry.kind.replaceAll("-", " ")}</small>
                      <button onClick={() => undoFeedback(actualIndex)}>Undo</button>
                    </p>
                  );
                })}
              </div>
            </div>
          )}
          <div className="load-more">
            <div>
              <span>More recommendations</span>
              <small>Keep your current filters and skip everything you’ve dismissed.</small>
            </div>
            <label>
              <span>Fetch</span>
              <select value={resultLimit} onChange={(event) => setResultLimit(Number(event.target.value))}>
                <option value="5">5</option>
                <option value="10">10</option>
                <option value="20">20</option>
                <option value="50">50</option>
              </select>
            </label>
            <button
              onClick={() => fetchRecommendations(liveRecommendations.length + feedback.length, true)}
              disabled={loadingMore || !hasMore || catalogStatus !== "live"}
            >
              {loadingMore ? "Searching…" : hasMore ? `Find ${resultLimit} more` : "No more matches"}
              <span>→</span>
            </button>
          </div>
          <div className="transparency">
            <span>HOW THIS WORKS</span>
            <p>Next Chapter searches Google Books using your strongest library genres, removes recognized owned titles, and scores the results against your mood and taste signals. Spotify can enrich audiobook editions. Reddit’s influence uses only relevant thread engagement and links you to the original discussions; comment text is not copied, summarized, or used to train a model.</p>
          </div>
        </section>
      )}

      <footer>
        <span className="brand"><span className="brand-mark">N</span><span>NEXT CHAPTER</span></span>
        <p>Better recommendations start with better signals.</p>
        <span>Weekend prototype · 2026</span>
      </footer>
    </main>
  );
}
