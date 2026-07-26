# Next Chapter

Next Chapter is a private-first audiobook recommendation prototype. It combines
an exported Audible library with Google Books metadata and optional Spotify
audiobook enrichment to generate personalized listening recommendations.

Live app: https://next-chapter-listens.friarpuck.chatgpt.site

## Recommendation signals

- Titles, authors, narrators, genres, and completion status from a user-provided
  Audible CSV or JSON export
- Current mood, preferred genres, maximum listening length, and fiction/content
  filters
- Google Books metadata, ratings, and rating counts
- Optional Spotify audiobook edition, narrator, duration, and availability data
- Optional Reddit post-level engagement from relevant public book discussions

## Reddit data use

The optional Reddit integration searches public posts by book title and author
in a small set of book-focused communities. It reads only:

- Post title
- Subreddit
- Permalink
- Score
- Comment count

These fields provide a bounded engagement signal and direct links to the
original discussions. Next Chapter does not post, vote, message users, access
private account data, reproduce or summarize comment text, profile Reddit
users, or use Reddit content to train an AI or machine-learning model.

When Reddit credentials are absent, the application provides ordinary links to
Reddit's own search page without retrieving API data.

## Privacy

Library exports and recommendation feedback are stored for the signed-in user
in the hosted application's private database, with device-local storage as a
fallback. Secrets are supplied through hosted runtime environment variables and
are excluded from source control.

## Local development

Requirements: Node.js 22.13 or newer.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Optional integrations are configured through `.env.local`:

```dotenv
GOOGLE_BOOKS_API_KEY=
SPOTIFY_CLIENT_ID=
SPOTIFY_CLIENT_SECRET=
REDDIT_CLIENT_ID=
REDDIT_CLIENT_SECRET=
REDDIT_USER_AGENT=web:next-chapter:v0.1 (by /u/your_reddit_username)
```

Build the production application with:

```bash
npm run build
```
