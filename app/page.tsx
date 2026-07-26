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

function scoreBook(book: Recommendation, moods: string[], maxHours: number, lastBook: string) {
  const moodScore = book.mood.filter((m) => moods.includes(m)).length * 12;
  const lengthScore = book.hours <= maxHours ? 9 : Math.max(-10, 9 - (book.hours - maxHours) * 2);
  const titleSeed = [...lastBook].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const affinity = (titleSeed + [...book.title].reduce((sum, char) => sum + char.charCodeAt(0), 0)) % 11;
  return Math.min(98, 71 + moodScore + lengthScore + affinity);
}

export default function Home() {
  const [step, setStep] = useState<"welcome" | "taste" | "results">("welcome");
  const [lastBook, setLastBook] = useState("");
  const [moods, setMoods] = useState<string[]>(["immersive", "clever"]);
  const [maxHours, setMaxHours] = useState(16);
  const [libraryCount, setLibraryCount] = useState(0);
  const [libraryName, setLibraryName] = useState("");
  const [saved, setSaved] = useState<string[]>([]);

  const ranked = useMemo(
    () =>
      catalog
        .map((book) => ({ ...book, score: scoreBook(book, moods, maxHours, lastBook) }))
        .sort((a, b) => b.score - a.score),
    [lastBook, moods, maxHours],
  );

  function importLibrary(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? "");
      const lines = text.split(/\r?\n/).filter(Boolean);
      setLibraryCount(Math.max(0, lines.length - (file.name.endsWith(".csv") ? 1 : 0)));
      setLibraryName(file.name);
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
            <p>This prototype ranks a curated catalog using your mood, preferred length, latest title, and imported-library count. The next version will enrich your real Audible metadata and search the live catalog.</p>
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
