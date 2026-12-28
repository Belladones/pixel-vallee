import { createServer } from "node:http";
import { randomBytes, createHash } from "node:crypto";
import {
  settings,
  exchange,
} from "../src/server/adapters/integrations/oauth.js";
const provider = process.argv[2];
if (!["teams", "jira"].includes(provider))
  throw Error("npm run connect -- jira ou teams");
const c = settings(provider, process.env);
const state = randomBytes(32).toString("hex");
const verifier = randomBytes(48).toString("base64url");
const microsoft = provider === "teams";
const url = new URL(c.authorize);
url.search = new URLSearchParams({
  client_id: c.client_id,
  redirect_uri: c.redirect_uri,
  scope: c.scope,
  response_type: "code",
  state,
  prompt: "consent",
  ...(microsoft
    ? {
        code_challenge_method: "S256",
        code_challenge: createHash("sha256")
          .update(verifier)
          .digest("base64url"),
      }
    : { audience: "api.atlassian.com" }),
});
let used = false;
const server = createServer(async (req, res) => {
  const callback = new URL(req.url, c.redirect_uri);
  const code = callback.searchParams.get("code");
  if (
    used ||
    req.headers.host !== "localhost:8795" ||
    callback.pathname !== "/callback" ||
    callback.searchParams.get("state") !== state
  ) {
    res.writeHead(400);
    return res.end("Requête invalide");
  }
  used = true;
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  try {
    if (!code) throw Error();
    await exchange(c, {
      grant_type: "authorization_code",
      code,
      redirect_uri: c.redirect_uri,
      ...(microsoft ? { code_verifier: verifier } : {}),
    });
    res.end("Compte connecté. Retourne dans Pixel Vallée.");
    console.log("Connexion enregistrée pour", c.workspace);
  } catch {
    process.exitCode = 1;
    res.writeHead(400);
    res.end(
      "Échec OAuth. Vérifie le consentement, les identifiants et l’URL de retour.",
    );
  } finally {
    clearTimeout(timer);
    server.close();
  }
});
const timer = setTimeout(() => {
  server.close();
  process.exitCode = 1;
  console.error("Autorisation expirée");
}, 300000);
server.listen(8795, "127.0.0.1", () =>
  console.log("Ouvre ce lien dans ton navigateur sur cette machine", url.href),
);
