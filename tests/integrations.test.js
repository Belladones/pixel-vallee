import test from "node:test";
import assert from "node:assert/strict";
import {
  jira,
  teams,
  providers,
} from "../src/server/adapters/integrations/providers.js";
import { mergeRemote } from "../src/server/domain/import.js";
import { occupied } from "../src/web/domain/calendar.js";
import { api } from "../api.js";
import { front } from "../front.js";
import { once } from "node:events";
import { emptyWorkspace } from "../src/web/domain/initial.js";
import { sqlite } from "../src/server/adapters/persistence/sqlite.js";
const site = "https://test.atlassian.net";
const ticket = {
  jiraId: "a:123",
  key: "DEV-1",
  status: 1,
  priority: 0,
  title: "Ticket",
  assignee: "Léa",
  due: null,
};
test("Jira Cloud utilise le bon site et lit toutes les pages en GET", async () => {
  const calls = [];
  const rows = await jira(
    { JIRA_SITE: site },
    "test",
    undefined,
    async (url, options) => {
      assert.equal(options.headers.Authorization, "Bearer test");
      assert.equal(options.method, undefined);
      calls.push(String(url));
      if (calls.length === 1) return Response.json([{ id: "a", url: site }]);
      if (calls.length === 2)
        return Response.json({ issues: [], nextPageToken: "continue" });
      return Response.json({
        issues: [
          {
            id: "123",
            key: "DEV-1",
            fields: {
              summary: "Ticket",
              priority: { id: "2" },
              status: { statusCategory: { key: "indeterminate" } },
              assignee: { displayName: "Léa" },
            },
          },
        ],
      });
    },
  );
  assert.deepEqual(rows, [ticket]);
  assert.match(calls[2], /nextPageToken=continue/);
});
test("Graph conserve les minutes et le changement d’heure, écarte les annulations et autres événements", async () => {
  const event = {
    id: "aa",
    subject: "Point",
    onlineMeetingProvider: "teamsForBusiness",
    start: { dateTime: "2026-03-29T08:30:00.0000000" },
    end: { dateTime: "2026-03-29T09:30:00" },
  };
  const week = Date.parse("2026-03-23") / 86400000;
  const list = await teams({}, "test", undefined, week, async () =>
    Response.json({
      value: [
        event,
        { ...event, isCancelled: true },
        { ...event, onlineMeetingProvider: "unknown" },
      ],
    }),
  );
  assert.equal(list.length, 1);
  const [row] = list;
  assert.equal(row.hour, 10);
  assert.equal(row.minute, 30);
  assert.equal(row.endHour, 11);
  assert.ok(occupied(row, { day: week + 6, hour: 11 }));
  assert.ok(!occupied(row, { day: week + 6, hour: 12 }));
  await assert.rejects(
    teams({}, "test", undefined, week, async () =>
      Response.json({ value: [], "@odata.nextLink": "https://example.org/" }),
    ),
    /upstream/,
  );
});
test("Seul l’espace choisi peut importer", async () => {
  await assert.rejects(
    providers({ SYNC_WORKSPACE: "a" })("jira", "b", 0),
    /configuration/,
  );
});
test("Actualisation sans doublons, liens conservés et retrait réversible", () => {
  const data = { tasks: [{ ...ticket, project: 2, note: "locale" }] };
  const changed = { ...ticket, title: "Nouveau" };
  const { tasks } = mergeRemote(data, "jira", [changed, changed], 0);
  assert.equal(tasks.length, 1);
  assert.equal(tasks[0].project, 2);
  assert.equal(tasks[0].note, "locale");
  assert.equal(tasks[0].title, "Nouveau");
  const hidden = mergeRemote({ tasks }, "jira", [], 0);
  assert.equal(hidden.tasks[0].inactive, true);
  assert.equal(
    mergeRemote(hidden, "jira", [changed], 0).tasks[0].inactive,
    false,
  );
});
test("L’import passe par le proxy, contrôle les versions et conserve les données après une panne", async (t) => {
  const c = {
    API_HOST: "127.0.0.1",
    HOST: "127.0.0.1",
    MAX_BYTES: 12000000,
    SQLITE_FILE: ":memory:",
  };
  async function listen(s) {
    s.listen(0, c.HOST);
    await once(s, "listening");
    t.after(() => s.close());
    return "http://127.0.0.1:" + s.address().port;
  }
  let calls = 0;
  const url = await listen(
    front({
      ...c,
      API_URL: await listen(
        await api(c, async (kind) => {
          calls++;
          if (kind === "jira") return [ticket];
          throw Error("réseau");
        }),
      ),
    }),
  );
  const call = (path, body) =>
    fetch(url + "/api/v1/" + path, {
      method: body ? "PATCH" : "GET",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  assert.equal(
    (
      await call("workspace", {
        version: 0,
        changes: {
          ...emptyWorkspace(),
          project: 0,
          favorite: -1,
          paused: false,
        },
      })
    ).status,
    200,
  );
  const result = await (
    await call("sync/jira", { version: 1, week: 0 })
  ).json();
  assert.equal(result.count, 1);
  assert.equal(result.data.tasks[0].jiraId, ticket.jiraId);
  assert.equal((await call("sync/jira", { version: 1, week: 0 })).status, 409);
  assert.equal(calls, 1);
  assert.equal((await call("sync/teams", { version: 2, week: 0 })).status, 502);
  assert.equal((await (await call("workspace")).json()).version, 2);
});
test("La remise à zéro invalide les anciennes révisions et préserve les autres espaces", async (t) => {
  const db = await sqlite({ SQLITE_FILE: ":memory:" });
  t.after(() => db.close());
  await db.write("a", 0, {});
  await db.write("b", 0, {});
  await db.clear("a", 1);
  assert.deepEqual(await db.read("a"), { version: 2, data: null });
  assert.equal(await db.write("a", 1, {}), undefined);
  assert.deepEqual((await db.read("b")).data, {});
});
