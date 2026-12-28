import test from "node:test";
import assert from "node:assert/strict";
import { planning } from "../src/web/application/planning.js";
import { encode, decode } from "../src/web/application/codec.js";
import { moveMission, toggleDecoration } from "../src/web/domain/rewards.js";
import { emptyWorkspace } from "../src/web/domain/initial.js";
import { workspaces } from "../src/server/application/workspaces.js";
import { validate } from "../src/server/adapters/validation.js";
import { sqlite } from "../src/server/adapters/persistence/sqlite.js";

test("Réunion, note, mission, déplacement, récompense et boutique après relecture", async (t) => {
  const repository = await sqlite({ SQLITE_FILE: ":memory:" });
  t.after(() => repository.close());
  const service = workspaces({ repository, validate, maxBytes: 12000000 });
  const model = {
    ...emptyWorkspace(),
    project: 0,
    paused: false,
    favorite: -1,
  };
  model.state.money = 100;
  const app = planning(model);
  const meeting = app.saveMeeting(
    null,
    { day: 6, hour: 9 },
    { title: "Suivi", project: 0, people: "", body: "" },
  );
  const note = app.saveNote(null, {
    title: "Décision",
    body: "",
    images: [],
    project: 0,
    event: meeting,
  });
  const task = app.saveMission(null, {
    source: note,
    time: { day: 6, hour: 10 },
    fields: {
      title: "Suite",
      note: "",
      project: 0,
      due: 6,
      owner: 0,
      priority: 1,
      images: [],
    },
  });
  app.saveMission(task, {
    time: { day: 6, hour: 11 },
    fields: { title: "Action" },
  });
  moveMission(task, 2, model.state);
  toggleDecoration(model.state, 0);
  assert.deepEqual(
    await service.update("local", { version: 0, changes: encode(model) }),
    { version: 1 },
  );
  const restored = decode((await service.read("local")).data);
  const saved = restored.tasks.at(-1);
  assert.equal(saved.source.event.title, "Suivi");
  assert.equal(saved.status, 2);
  assert.deepEqual(
    restored.slots.filter((s) => s.task === saved).map((s) => s.hour),
    [11],
  );
  assert.equal(restored.state.money, 60);
  assert.equal(restored.state.on[0], true);
});
