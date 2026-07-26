"use client";

import { ChangeEvent, useMemo, useState } from "react";

type Recommendation = {
  title: string;
  author: string;
  narrator: string;
  hours: number;
  genre: string;
  mood: string[];
  description: string;
  accent: string;
};

type LibraryBook = {
  title: string;
  authors: string[];
  narrators: string[];
  genres: string[];
  finished: boolean;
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
];

const moodOptions = ["immersive", "clever", "hopeful", "atmospheric", "witty", "tense"];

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

function scoreBook(book: Recommendation, moods: string[], maxHours: number, lastBook: string, library: LibraryBook[]) {
  const moodScore = book.mood.filter((m) => moods.includes(m)).length * 12;
  const lengthScore = book.hours <= maxHours ? 9 : Math.max(-10, 9 - (book.hours - maxHours) * 2);
  const titleSeed = [...lastBook].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const affinity = (titleSeed + [...book.title].reduce((sum, char) => sum + char.charCodeAt(0), 0)) % 11;
  const favoriteAuthors = topSignals(library, "authors", 6).map((item) => item.toLowerCase());
  const favoriteNarrators = topSignals(library, "narrators", 6).map((item) => item.toLowerCase());
  const favoriteGenres = topSignals(library, "genres", 8).map((item) => item.toLowerCase());
  const authorScore = favoriteAuthors.some((author) => book.author.toLowerCase().includes(author)) ? 10 : 0;
  const narratorScore = favoriteNarrators.some((narrator) => book.narrator.toLowerCase().includes(narrator)) ? 8 : 0;
  const genreScore = favoriteGenres.some((genre) =>
    book.genre.toLowerCase().includes(genre) || genre.includes(book.genre.toLowerCase()),
  ) ? 12 : 0;
  return Math.min(98, 61 + moodScore + lengthScore + affinity + authorScore + narratorScore + genreScore);
}

export default function Home() {
  const [step, setStep] = useState<"welcome" | "taste" | "results">("welcome");
  const [lastBook, setLastBook] = useState("");
  const [moods, setMoods] = useState<string[]>(["immersive", "clever"]);
  const [maxHours, setMaxHours] = useState(16);
  const [libraryCount, setLibraryCount] = useState(0);
  const [libraryName, setLibraryName] = useState("");
  const [library, setLibrary] = useState<LibraryBook[]>([]);
  const [importError, setImportError] = useState("");
  const [saved, setSaved] = useState<string[]>([]);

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
        .map((book) => ({ ...book, score: scoreBook(book, moods, maxHours, lastBook, library) }))
        .sort((a, b) => b.score - a.score),
    [lastBook, moods, maxHours, library],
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

  function begin() {
    setStep("taste");
    requestAnimationFrame(() => document.querySelector("#recommender")?.scrollIntoView({ behavior: "smooth" }));
  }

  function reveal() {
    setStep("results");
    requestAnimationFrame(() => document.querySelector("#results")?.scrollIntoView({ behavior: "smooth" }));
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
            Tell us what you just finished. We’ll read the signals in your library,
            match your mood, and surface the audiobook that belongs in your ears next.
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
        <div><strong>{lastBook ? "1" : "—"}</strong><span>Recently finished</span></div>
        <div><strong>{moods.length}</strong><span>Taste signals selected</span></div>
        <div className="ready"><i /><span>{libraryName ? `${libraryName} ready` : "Ready when you are"}</span></div>
      </section>

      <section id="recommender" className="recommender">
        <div className="section-heading">
          <p className="eyebrow"><span>01</span> Start with what you know</p>
          <h2>What did you just finish?</h2>
          <p>The title gives us a strong first signal. Your library makes it sharper.</p>
        </div>

        <div className="input-grid">
          <label className="field">
            <span>Latest audiobook</span>
            <input
              value={lastBook}
              onChange={(event) => setLastBook(event.target.value)}
              placeholder="e.g. Project Hail Mary"
              aria-label="Latest audiobook title"
            />
            <small>Title and author work best</small>
          </label>
          <label className="upload">
            <input type="file" accept=".csv,.json,.txt" onChange={importLibrary} />
            <span className="upload-icon">↥</span>
            <span><strong>{libraryName || "Add your Audible library"}</strong><small>{libraryCount ? `${libraryCount} titles found` : "Drop in a CSV, JSON, or text export"}</small></span>
            <b>{libraryCount ? "✓" : "Browse"}</b>
          </label>
        </div>
        {importError && <p className="import-error">{importError}</p>}
        {library.length > 0 && (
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
            <button className="primary reveal" onClick={reveal} disabled={!lastBook.trim()}>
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
              <h2>Three books. One clear favorite.</h2>
            </div>
            <button className="text-button" onClick={() => setStep("taste")}>Adjust your taste ↗</button>
          </div>
          <div className="result-grid">
            {ranked.slice(0, 3).map((book, index) => (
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
                    <span>{book.hours}h</span>
                  </div>
                  <button
                    className={saved.includes(book.title) ? "saved" : ""}
                    onClick={() => setSaved((items) => items.includes(book.title) ? items.filter((x) => x !== book.title) : [...items, book.title])}
                  >
                    {saved.includes(book.title) ? "Saved to shortlist ✓" : "Save to shortlist +"}
                  </button>
                </div>
              </article>
            ))}
          </div>
          <div className="transparency">
            <span>HOW THIS WORKS</span>
            <p>This prototype now reads titles, authors, narrators, genres, and completion signals from common OpenAudible CSV/JSON exports. It removes books you already own and blends your library affinities with tonight’s mood and preferred length. The catalog itself is still curated rather than live.</p>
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
