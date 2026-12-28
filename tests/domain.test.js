import test from "node:test";
import assert from "node:assert/strict";
import { moveMission, toggleDecoration } from "../src/web/domain/rewards.js";
import { availableSlots } from "../src/web/domain/calendar.js";
import { findPath } from "../src/web/domain/navigation.js";
import { synchronize } from "../src/web/application/synchronize.js";

test("Terminer une mission ne récompense qu'une fois et plafonne la satisfaction", () => {
  const task = { status: 0, paid: false },
    state = { money: 0, joy: 90 };
  assert.equal(moveMission(task, 2, state), "rewarded");
  moveMission(task, 0, state);
  assert.equal(moveMission(task, 2, state), "moved");
  assert.deepEqual(state, { money: 20, joy: 100 });
});
test("Achat, retrait et réinstallation sans second débit", () => {
  const state = { money: 60, on: [false, false], owned: [false, false] };
  assert.equal(toggleDecoration(state, 1), false);
  assert.equal(toggleDecoration(state, 0), true);
  toggleDecoration(state, 0);
  toggleDecoration(state, 0);
  assert.deepEqual(state, {
    money: 0,
    on: [true, false],
    owned: [true, false],
  });
});
test("Un créneau occupé reste disponible uniquement pour son propre bloc", () => {
  const task = {},
    meeting = { day: 1, hour: 11 };
  const calendar = {
    week: 0,
    slots: [{ day: 1, hour: 10, task }],
    meetings: [meeting],
  };
  assert.equal(availableSlots(calendar).length, 61);
  assert.equal(availableSlots(calendar, task).length, 62);
  assert.equal(availableSlots(calendar, null, meeting).length, 62);
});
test("Le compagnon contourne le bureau", () => {
  const end = { x: 48, y: 24 };
  const path = findPath({ x: 8, y: 24 }, end, [
    { i: 0, x: 24, y: 24, w: 10, d: 10 },
  ]);
  assert.deepEqual(path.at(-1), end);
  assert.ok(path.some((p) => Math.abs(p.y - 24) >= 8));
});
test("La synchronisation bloque les réécritures après conflit", async () => {
  const model = {
    tasks: [],
    notes: [],
    slots: [],
    meetings: [],
    paused: false,
  };
  let writes = 0;
  const queue = await synchronize({
    initial: { version: 3, data: structuredClone(model) },
    snapshot: () => model,
    restore: () => {},
    notify: () => {},
    write: async (command) => {
      writes++;
      assert.deepEqual(command, { version: 3, changes: { paused: true } });
      throw Object.assign(Error(), { reason: "conflict" });
    },
  });
  model.paused = true;
  queue.save();
  await new Promise(setImmediate);
  queue.save();
  await new Promise(setImmediate);
  assert.equal(writes, 1);
  assert.equal(queue.pending(), true);
});
