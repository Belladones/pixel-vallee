import { createServer } from "node:http";
import { createHash, timingSafeEqual } from "node:crypto";
const status = {
  configuration: 503,
  authorization: 403,
  limited: 429,
  upstream: 502,
  format: 400,
  conflict: 409,
  invalid_workspace: 422,
  too_large: 413,
};
const digest = (s) => createHash("sha256").update(s).digest();
export function createApi({
  pull,
  entries,
  service,
  sections,
  maxBytes,
  ready,
}) {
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
        await ready();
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
      const kind = req.url.match(/^\/api\/v1\/sync\/(jira|teams)$/)?.[1];
      if (kind && req.method !== "PATCH") return send(405, { error: "method" });
      if (!kind && (!base || (resource && !sections.includes(resource))))
        return send(404, { error: "not_found" });
      if (req.method === "GET")
        return send(200, await service.read(id, resource));
      if (req.method !== "PATCH" || resource)
        return send(405, { error: "method" });
      if (req.headers["content-type"]?.split(";")[0] !== "application/json")
        return send(415, { error: "json_required" });
      let size = 0,
        chunks = [];
      for await (const chunk of req) {
        size += chunk.length;
        if (size > maxBytes) return send(413, { error: "too_large" });
        chunks.push(chunk);
      }
      let body;
      try {
        body = JSON.parse(Buffer.concat(chunks).toString());
      } catch {
        return send(400, { error: "json" });
      }
      const result = kind
        ? await pull(id, kind, body)
        : await service.update(id, body);
      return send(result.error ? status[result.error] : 200, result);
    } catch (e) {
      console.error("API", e.code || e.name);
      if (!res.headersSent) send(503, { error: "unavailable" });
    }
  });
  return server;
}
