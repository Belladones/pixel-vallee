import { test } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { randomBytes } from "node:crypto";
import { api } from "../api.js";
import { front } from "../front.js";
import { encode, decode } from "../src/web/application/codec.js";
import { config } from "../src/server/config.js";

const data = {
  projects: ["Test"],
  goals: ["Vérifier"],
  project: 0,
  tasks: [],
  notes: [],
  slots: [],
  meetings: [],
  favorite: 0,
  paused: false,
  state: {
    name: "Pip",
    kind: 0,
    color: 0,
    hat: 0,
    money: 50,
    joy: 60,
    scarf: false,
    owned: Array(4).fill(false),
    on: Array(4).fill(false),
  },
  objects: Array.from({ length: 10 }, (_, i) => ({
    name: "Objet",
    i,
    x: 10,
    y: 15,
    w: 5,
    h: 5,
    d: 5,
    rot: false,
  })),
};
test("Les liens notes, missions et créneaux survivent au transport JSON", () => {
  const task = {},
    note = { ticket: task };
  task.source = note;
  const d = decode(
    JSON.parse(
      JSON.stringify(
        encode({ ...data, tasks: [task], notes: [note], slots: [{ task }] }),
      ),
    ),
  );
  assert.equal(d.tasks[0].source, d.notes[0]);
  assert.equal(d.notes[0].ticket, d.slots[0].task);
});
test("API derrière le front, isolation, validation et concurrence", async (t) => {
  const a = randomBytes(24).toString("hex"),
    b = randomBytes(24).toString("hex");
  const c = {
    ...config,
    SQLITE_FILE: ":memory:",
    DATABASE_URL: process.env.TEST_DATABASE_URL,
    WORKSPACE_KEYS: JSON.stringify({
      [a.slice(0, 16)]: a,
      [b.slice(0, 16)]: b,
    }),
  };
  async function listen(server) {
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    t.after(() => server.close());
    return "http://127.0.0.1:" + server.address().port;
  }
  const url = await listen(
    front({ ...c, API_URL: await listen(await api(c)) }),
  );
  const call = (body, key = a, path = "") =>
    fetch(url + "/api/v1/workspace" + path, {
      method: body ? "PATCH" : "GET",
      headers: {
        Authorization: "Bearer " + key,
        "Content-Type": "application/json",
      },
      body: body && JSON.stringify(body),
    });
  assert.equal((await fetch(url + "/api/health")).status, 200);
  assert.equal((await fetch(url + "/config.js")).status, 404);
  assert.equal((await call(null, "invalide")).status, 401);
  assert.equal((await call({ version: 0, changes: data })).status, 200);
  assert.equal((await (await call(null, b)).json()).version, 0);
  assert.equal(
    (await call({ version: 1, changes: { project: 10 } })).status,
    422,
  );
  const responses = await Promise.all(
    ["A", "B"].map((name) =>
      call({ version: 1, changes: { projects: [name] } }),
    ),
  );
  assert.deepEqual(responses.map((r) => r.status).sort(), [200, 409]);
  assert.equal((await (await call(null, a, "/projects")).json()).version, 2);
});
