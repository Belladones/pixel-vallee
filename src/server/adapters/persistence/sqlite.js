import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { sqlRepository } from "./sql.js";
export async function sqlite(c) {
  const { DatabaseSync } = await import("node:sqlite");
  mkdirSync(dirname(c.SQLITE_FILE), { recursive: true });
  const db = new DatabaseSync(c.SQLITE_FILE);
  db.exec("PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000");
  const run = (sql, params = []) =>
    db.prepare(sql.replace(/\$\d/g, "?")).get(...params);
  const close = () => db.close();
  return sqlRepository(run, close);
}
