import { z } from "zod";
const port = z.coerce.number().int().min(1).max(65535);
export const config = z
  .object({
    HOST: z.string().default("127.0.0.1"),
    PORT: port.default(8780),
    API_HOST: z.string().default("127.0.0.1"),
    API_PORT: port.default(8781),
    API_URL: z.url({ protocol: /^https?$/ }).optional(),
    SQLITE_FILE: z.string().default("./data/pixel.db"),
    DATABASE_URL: z.string().optional(),
    DB_POOL: z.coerce.number().int().min(1).max(100).default(8),
    MAX_BYTES: z.coerce
      .number()
      .int()
      .min(1024)
      .max(50000000)
      .default(12000000),
    WORKSPACE_KEYS: z.string().optional(),
  })
  .parse(process.env);
export function keys(c) {
  const entries = Object.entries(JSON.parse(c.WORKSPACE_KEYS || "{}"));
  if (
    !entries.length &&
    (process.env.NODE_ENV === "production" ||
      ![c.API_HOST, c.HOST].every((h) => ["127.0.0.1", "::1"].includes(h)))
  )
    throw Error("WORKSPACE_KEYS requis hors développement local");
  if (
    entries.some(
      ([name, key]) =>
        !/^[a-z0-9_-]{1,60}$/i.test(name) ||
        typeof key !== "string" ||
        !/^[a-zA-Z0-9_-]{32,128}$/.test(key),
    ) ||
    new Set(entries.map((e) => e[1])).size !== entries.length
  )
    throw Error("Clés distinctes de 32 à 128 caractères requises");
  return entries;
}
