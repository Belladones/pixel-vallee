import test from "node:test";
import assert from "node:assert/strict";
import { workspaces } from "../src/server/application/workspaces.js";

const data = {
  projects: ["Test"],
  project: 0,
  tasks: [],
  notes: [],
  meetings: [],
  slots: [],
  objects: [],
};
function service(write, maxBytes = 1000) {
  return workspaces({
    repository: { read: async () => ({ version: 1, data }), write },
    validate: (data) => ({ data }),
    maxBytes,
  });
}
test("Mise à jour partielle avec contrôle de version sans SQL", async () => {
  const app = service(async (id, version, next) => {
    assert.equal(id, "local");
    assert.equal(version, 1);
    assert.deepEqual(next, { ...data, paused: true });
    return 2;
  });
  assert.deepEqual(
    await app.update("local", { version: 1, changes: { paused: true } }),
    { version: 2 },
  );
  assert.deepEqual(await app.read("local", "projects"), {
    version: 1,
    data: ["Test"],
  });
});
test("Rejet avant écriture des références invalides, conflits et dépassements", async () => {
  let writes = 0;
  const app = service(async () => {
    writes++;
  });
  assert.equal(
    (await app.update("a", { version: 1, changes: { project: 2 } })).error,
    "invalid_workspace",
  );
  assert.equal(
    (await app.update("a", { version: 0, changes: {} })).error,
    "conflict",
  );
  assert.equal(
    (
      await app.update("a", {
        version: 1,
        changes: { projects: ["é".repeat(500)] },
      })
    ).error,
    "too_large",
  );
  assert.equal(writes, 0);
});
test("Un conflit entre lecture et écriture est signalé", async () => {
  const app = service(async () => undefined);
  assert.deepEqual(await app.update("a", { version: 1, changes: {} }), {
    error: "conflict",
  });
});
