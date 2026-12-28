import { createServer } from "node:http";
import { createHash, timingSafeEqual } from "node:crypto";
import { pathToFileURL } from "node:url";
import { config, keys } from "./config.js";
import { connect } from "./store.js";
import { workspace, sections } from "./schema.js";

const digest = (s) => createHash("sha256").update(s).digest();
export async function api(c = config) {
  const entries = keys(c),
    db = await connect(c);
  const server = createServer(async (req, res) => {
    const send = (status, value) => {
      res.writeHead(status, {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      });
      res.end(JSON.stringify(value));
    };
    try {
      if (req.url === "/api/health") {
        await db.ready();
        return send(200, { ok: true });
      }
      if (req.headers["sec-fetch-site"] === "cross-site")
        return send(403, { error: "origin" });
      const id = entries.length
        ? entries.find(([, key]) =>
            timingSafeEqual(
              digest(req.headers.authorization || ""),
              digest("Bearer " + key),
            ),
          )?.[0]
        : "local";
      if (!id) return send(401, { error: "authentication" });
      const [, base, resource] =
        req.url.match(/^(\/api\/v1\/workspace)(?:\/([a-z]+))?$/) || [];
      if (!base || (resource && !sections.includes(resource)))
        return send(404, { error: "not_found" });
      if (req.method === "GET") {
        const { version, data } = await db.read(id);
        return send(200, {
          version,
          data: resource ? (data?.[resource] ?? null) : data,
        });
      }
      if (req.method !== "PATCH" || resource)
        return send(405, { error: "method" });
      if (req.headers["content-type"]?.split(";")[0] !== "application/json")
        return send(415, { error: "json_required" });
      let size = 0,
        chunks = [];
      for await (const chunk of req) {
        size += chunk.length;
        if (size > c.MAX_BYTES) return send(413, { error: "too_large" });
        chunks.push(chunk);
      }
      let body;
      try {
        body = JSON.parse(Buffer.concat(chunks).toString());
      } catch {
        return send(400, { error: "json" });
      }
      if (
        !Number.isInteger(body?.version) ||
        !body.changes ||
        typeof body.changes !== "object" ||
        Array.isArray(body.changes)
      )
        return send(400, { error: "format" });
      const current = await db.read(id);
      if (body.version !== current.version)
        return send(409, { error: "conflict" });
      const result = workspace.safeParse({ ...current.data, ...body.changes });
      if (!result.success)
        return send(422, {
          error: "invalid_workspace",
          path: result.error.issues[0].path,
        });
      const json = JSON.stringify(result.data);
      if (Buffer.byteLength(json) > c.MAX_BYTES)
        return send(413, { error: "too_large" });
      const version = await db.write(id, current.version, json);
      return version
        ? send(200, { version })
        : send(409, { error: "conflict" });
    } catch (e) {
      console.error("API", e.code || e.name);
      if (!res.headersSent) send(503, { error: "unavailable" });
    }
  });
  server.on("close", () => db.close());
  return server;
}
if (import.meta.url === pathToFileURL(process.argv[1]).href)
  (await api()).listen(config.API_PORT, config.API_HOST);
