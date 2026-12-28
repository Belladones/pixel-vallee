import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { config } from "./src/server/config.js";
export function front(c = config) {
  const origin = c.API_URL || "http://127.0.0.1:" + c.API_PORT;
  const assets = new Map(
    [
      "adapters/canvas/companion.js",
      "adapters/canvas/valley.js",
      "adapters/ui/dashboard.js",
      "domain/dashboard.js",
      "dashboard.css",
      "adapters/canvas/scene.js",
      "domain/initial.js",
      "domain/companions.js",
      "adapters/ui/collection.js",
      "domain/rooms.js",
      "adapters/canvas/interior.js",
      "adapters/canvas/layers.js",
      "adapters/http/workspace.js",
      "adapters/ui/elements.js",
      "adapters/ui/images.js",
      "adapters/ui/sync.js",
      "app.js",
      "application/codec.js",
      "application/planning.js",
      "application/synchronize.js",
      "domain/calendar.js",
      "domain/navigation.js",
      "domain/rewards.js",
      "index.html",
      "style.css",
    ].map((name) => [
      "/" + name,
      readFileSync(new URL("./src/web/" + name, import.meta.url)),
    ]),
  );
  return createServer(async (req, res) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "no-store");
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
    );
    if (req.url.startsWith("/api/")) {
      if (
        !/^\/api\/[a-zA-Z0-9/]+$/.test(req.url) ||
        !["GET", "PATCH"].includes(req.method)
      ) {
        res.writeHead(400);
        return res.end();
      }
      try {
        const headers = {};
        for (const k of ["authorization", "content-type", "sec-fetch-site"])
          if (req.headers[k]) headers[k] = req.headers[k];
        const upstream = await fetch(origin + req.url, {
          method: req.method,
          headers,
          body: req.method === "PATCH" ? req : undefined,
          duplex: "half",
          redirect: "error",
          signal: AbortSignal.timeout(20000),
        });
        res.writeHead(upstream.status, { "Content-Type": "application/json" });
        res.end(await upstream.text());
      } catch {
        res.writeHead(502);
        res.end();
      }
      return;
    }
    const path = req.url === "/" ? "/index.html" : req.url;
    if (!assets.has(path)) {
      res.writeHead(404);
      return res.end();
    }
    res.setHeader(
      "Content-Type",
      (path.endsWith(".html")
        ? "text/html"
        : path.endsWith(".css")
          ? "text/css"
          : "text/javascript") + "; charset=utf-8",
    );
    res.end(assets.get(path));
  });
}
if (import.meta.url === pathToFileURL(process.argv[1]).href)
  front().listen(config.PORT, config.HOST);
