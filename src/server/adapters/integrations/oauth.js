import { mkdir, readFile, writeFile, rename } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { join } from "node:path";

export function failure(reason) {
  return Object.assign(Error(reason), { reason });
}
export function settings(provider, env) {
  const jira = provider === "jira";
  const tenant = env.MS_TENANT_ID || "organizations";
  if (!/^[a-zA-Z0-9.-]+$/.test(tenant)) throw failure("configuration");
  const client_id = jira ? env.JIRA_CLIENT_ID : env.MS_CLIENT_ID;
  const client_secret = jira ? env.JIRA_CLIENT_SECRET : env.MS_CLIENT_SECRET;
  if (!client_id || !client_secret) throw failure("configuration");
  const base = jira
    ? "https://auth.atlassian.com/"
    : "https://login.microsoftonline.com/" + tenant + "/oauth2/v2.0/";
  const folder = env.SYNC_TOKEN_DIR || "data/oauth";
  return {
    provider,
    client_id,
    client_secret,
    folder,
    file: join(folder, provider + ".json"),
    workspace: env.SYNC_WORKSPACE || "local",
    authorize: base + "authorize",
    token: base + (jira ? "oauth/token" : "token"),
    redirect_uri: "http://localhost:8795/callback",
    scope: jira
      ? "read:jira-work offline_access"
      : "offline_access Calendars.ReadBasic",
  };
}
export async function exchange(c, params, previous = {}, signal) {
  const body = {
    client_id: c.client_id,
    client_secret: c.client_secret,
    ...params,
  };
  const jira = c.provider === "jira";
  const r = await fetch(c.token, {
    method: "POST",
    redirect: "error",
    signal: signal || AbortSignal.timeout(15000),
    headers: {
      "Content-Type": jira
        ? "application/json"
        : "application/x-www-form-urlencoded",
    },
    body: jira ? JSON.stringify(body) : new URLSearchParams(body),
  });
  if (!r.ok) throw failure(r.status === 429 ? "limited" : "authorization");
  const token = await r.json();
  if (!token.access_token) throw failure("authorization");
  const entry = {
    workspace: c.workspace,
    client: c.client_id,
    endpoint: c.token,
    access: token.access_token,
    refresh: token.refresh_token || previous.refresh,
    expires: Date.now() + Number(token.expires_in) * 1000,
  };
  await mkdir(c.folder, { recursive: true, mode: 0o700 });
  const tmp = c.file + "." + randomUUID();
  await writeFile(tmp, JSON.stringify(entry), { flag: "wx", mode: 0o600 });
  await rename(tmp, c.file);
  return entry.access;
}
const running = new Map();
export async function access(c, signal) {
  let saved;
  try {
    saved = JSON.parse(await readFile(c.file, "utf8"));
  } catch {
    throw failure("configuration");
  }
  if (
    saved.workspace !== c.workspace ||
    saved.client !== c.client_id ||
    saved.endpoint !== c.token
  )
    throw failure("configuration");
  if (saved.expires > Date.now() + 90000) return saved.access;
  if (!saved.refresh) throw failure("authorization");
  if (!running.has(c.file))
    running.set(
      c.file,
      exchange(
        c,
        { grant_type: "refresh_token", refresh_token: saved.refresh },
        saved,
        signal,
      ).finally(() => running.delete(c.file)),
    );
  return running.get(c.file);
}
