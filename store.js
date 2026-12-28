// One atomic compare-and-swap per workspace, including on separate API replicas.
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
export async function connect(c) {
  let run, close;
  if (c.DATABASE_URL) {
    const { Pool } = await import("pg");
    const pool = new Pool({
      connectionString: c.DATABASE_URL,
      max: c.DB_POOL,
      connectionTimeoutMillis: 5000,
      statement_timeout: 10000,
    });
    pool.on("error", () => console.error("Connexion PostgreSQL interrompue"));
    run = async (sql, params = []) => (await pool.query(sql, params)).rows[0];
    close = () => pool.end();
  } else {
    const { DatabaseSync } = await import("node:sqlite");
    mkdirSync(dirname(c.SQLITE_FILE), { recursive: true });
    const db = new DatabaseSync(c.SQLITE_FILE);
    db.exec("PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000");
    run = (sql, params = []) =>
      db.prepare(sql.replace(/\$\d/g, "?")).get(...params);
    close = () => db.close();
  }
  await run(
    "CREATE TABLE IF NOT EXISTS workspaces (id TEXT PRIMARY KEY, version INTEGER NOT NULL, payload TEXT NOT NULL)",
  );
  return {
    close,
    ready: () => run("SELECT 1"),
    async read(id) {
      const row = await run(
        "SELECT version,payload FROM workspaces WHERE id=$1",
        [id],
      );
      return row
        ? { version: row.version, data: JSON.parse(row.payload) }
        : { version: 0, data: null };
    },
    async write(id, version, json) {
      const row =
        version === 0
          ? await run(
              "INSERT INTO workspaces(id,version,payload) VALUES ($1,1,$2) ON CONFLICT(id) DO NOTHING RETURNING version",
              [id, json],
            )
          : await run(
              "UPDATE workspaces SET payload=$1, version=version+1 WHERE id=$2 AND version=$3 RETURNING version",
              [json, id, version],
            );
      return row?.version;
    },
  };
}
