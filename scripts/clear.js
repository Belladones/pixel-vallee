import { config } from "../src/server/config.js";
import { postgres } from "../src/server/adapters/persistence/postgres.js";
import { sqlite } from "../src/server/adapters/persistence/sqlite.js";
import { mkdir, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";

const id = process.argv[2] || "local";
if (!/^[a-z0-9_-]{1,60}$/i.test(id)) throw Error("Espace invalide");
const db = await (config.DATABASE_URL ? postgres : sqlite)(config);
try {
  const before = await db.read(id);
  if (before.data) {
    await mkdir("data/backups", { recursive: true, mode: 0o700 });
    const path = "data/backups/" + randomUUID() + ".json";
    await writeFile(path, JSON.stringify({ id, ...before }), {
      mode: 0o600,
      flag: "wx",
    });
    if (!(await db.clear(id, before.version)))
      throw Error("Espace modifié, suppression annulée");
    console.log("Sauvegarde locale", path);
  }
  if ((await db.read(id)).data)
    throw Error("Espace déjà réinitialisé par un client actif");
  console.log("Espace vidé", id);
} finally {
  await db.close();
}
