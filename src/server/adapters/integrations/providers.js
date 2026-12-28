import { access, failure, settings } from "./oauth.js";
const dayMs = 86400000;
async function get(url, token, signal, request) {
  const res = await request(url, {
    headers: {
      Authorization: "Bearer " + token,
      Accept: "application/json",
      ...(new URL(url).hostname === "graph.microsoft.com"
        ? { Prefer: 'outlook.timezone="UTC", IdType="ImmutableId"' }
        : {}),
    },
    signal,
    redirect: "error",
  });
  if (!res.ok)
    throw failure(
      res.status === 429
        ? "limited"
        : [401, 403].includes(res.status)
          ? "authorization"
          : "upstream",
    );
  return res.json();
}
export async function jira(env, token, signal, request = fetch) {
  const sites = await get(
    "https://api.atlassian.com/oauth/token/accessible-resources",
    token,
    signal,
    request,
  );
  const site = sites.find((s) => s.url === env.JIRA_SITE?.replace(/\/$/, ""));
  if (!site || !/^[-a-z0-9]+$/i.test(site.id)) throw failure("configuration");
  const url = new URL(
    "https://api.atlassian.com/ex/jira/" + site.id + "/rest/api/3/search/jql",
  );
  url.search = new URLSearchParams({
    jql: env.JIRA_JQL || "assignee = currentUser() ORDER BY updated DESC",
    fields: "summary,status,priority,assignee,duedate",
    maxResults: "100",
  });
  const items = [];
  for (let page = 0; page < 100; page++) {
    const data = await get(url, token, signal, request);
    for (const { id, key, fields: f } of data.issues) {
      const status =
        { done: 2, indeterminate: 1, new: 0 }[f.status.statusCategory.key] ?? 0;
      if (!id || !key || !f.summary) throw failure("upstream");
      items.push({
        jiraId: site.id + ":" + id,
        key,
        title: f.summary.slice(0, 150),
        status,
        assignee: f.assignee?.displayName || "Non attribué",
        priority:
          Number(f.priority?.id) < 3 ? 0 : Number(f.priority?.id) > 3 ? 2 : 1,
        due: f.duedate ? Date.parse(f.duedate) / dayMs : null,
      });
    }
    if (!data.nextPageToken) {
      if (data.isLast === false) throw failure("upstream");
      return items;
    }
    url.searchParams.set("nextPageToken", data.nextPageToken);
  }
  throw failure("limited");
}
function localTime(stamp, formatter) {
  const date = new Date(stamp.endsWith("Z") ? stamp : stamp + "Z");
  const parts = Object.fromEntries(
    formatter.formatToParts(date).map((p) => [p.type, +p.value]),
  );
  return {
    day: Date.UTC(parts.year, parts.month - 1, parts.day) / dayMs,
    hour: parts.hour,
    minute: parts.minute,
  };
}
export async function teams(env, token, signal, week, request = fetch) {
  const formatter = new Intl.DateTimeFormat("fr-FR", {
    timeZone: env.SYNC_TIMEZONE || "Europe/Paris",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  let url = new URL("https://graph.microsoft.com/v1.0/me/calendarView");
  url.search = new URLSearchParams({
    startDateTime: new Date((week - 1) * dayMs).toISOString(),
    endDateTime: new Date((week + 8) * dayMs).toISOString(),
    $top: "200",
    $select:
      "id,subject,start,end,isCancelled,isOnlineMeeting,onlineMeetingProvider",
  });
  const items = [];
  for (let page = 0; page < 50; page++) {
    if (url.origin !== "https://graph.microsoft.com") throw failure("upstream");
    const data = await get(url, token, signal, request);
    for (const e of data.value) {
      if (e.isCancelled || e.onlineMeetingProvider !== "teamsForBusiness")
        continue;
      const start = localTime(e.start.dateTime, formatter),
        end = localTime(e.end.dateTime, formatter);
      if (start.day < week || start.day >= week + 7) continue;
      if (!e.id) throw failure("upstream");
      items.push({
        teamsId: e.id,
        title: (e.subject?.trim() || "Réunion Teams").slice(0, 150),
        ...start,
        endDay: end.day,
        endHour: end.hour,
        endMinute: end.minute,
      });
    }
    if (!data["@odata.nextLink"]) return items;
    url = new URL(data["@odata.nextLink"]);
  }
  throw failure("limited");
}
export function providers(env) {
  return async (kind, id, week) => {
    if (id !== (env.SYNC_WORKSPACE || "local")) throw failure("configuration");
    const signal = AbortSignal.timeout(17000);
    const token = await access(settings(kind, env), signal);
    return kind === "jira"
      ? jira(env, token, signal)
      : teams(env, token, signal, week);
  };
}
