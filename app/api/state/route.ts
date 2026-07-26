import { env } from "cloudflare:workers";
import { getChatGPTUser } from "../../chatgpt-auth";

const schema = `
  CREATE TABLE IF NOT EXISTS user_state (
    user_email TEXT PRIMARY KEY,
    state_json TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`;

async function readyDatabase() {
  if (!env.DB) throw new Error("Database unavailable");
  await env.DB.prepare(schema).run();
  return env.DB;
}

export async function GET() {
  const user = await getChatGPTUser();
  if (!user) return Response.json({ error: "Authentication required" }, { status: 401 });
  try {
    const database = await readyDatabase();
    const row = await database
      .prepare("SELECT state_json FROM user_state WHERE user_email = ?")
      .bind(user.email)
      .first<{ state_json: string }>();
    return Response.json({ state: row ? JSON.parse(row.state_json) : null });
  } catch {
    return Response.json({ error: "Persistence unavailable" }, { status: 503 });
  }
}

export async function PUT(request: Request) {
  const user = await getChatGPTUser();
  if (!user) return Response.json({ error: "Authentication required" }, { status: 401 });
  try {
    const body = await request.json();
    const serialized = JSON.stringify(body);
    if (serialized.length > 2_000_000) {
      return Response.json({ error: "Saved state is too large" }, { status: 413 });
    }
    const database = await readyDatabase();
    await database
      .prepare(`
        INSERT INTO user_state (user_email, state_json, updated_at)
        VALUES (?, ?, CURRENT_TIMESTAMP)
        ON CONFLICT(user_email) DO UPDATE SET
          state_json = excluded.state_json,
          updated_at = CURRENT_TIMESTAMP
      `)
      .bind(user.email, serialized)
      .run();
    return Response.json({ saved: true });
  } catch {
    return Response.json({ error: "Persistence unavailable" }, { status: 503 });
  }
}

export async function DELETE() {
  const user = await getChatGPTUser();
  if (!user) return Response.json({ error: "Authentication required" }, { status: 401 });
  try {
    const database = await readyDatabase();
    await database.prepare("DELETE FROM user_state WHERE user_email = ?").bind(user.email).run();
    return Response.json({ deleted: true });
  } catch {
    return Response.json({ error: "Persistence unavailable" }, { status: 503 });
  }
}
