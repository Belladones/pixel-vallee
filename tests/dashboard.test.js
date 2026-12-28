import { test } from "node:test";
import assert from "node:assert/strict";
import { dailyPlan } from "../src/web/domain/dashboard.js";

test("L’accueil présente les missions du jour et les retards actifs par priorité", () => {
  const normal = { project: 0, priority: 1, due: 4, status: 0 };
  const urgent = { ...normal, due: 2, priority: 0 };
  const done = { ...urgent, status: 2, due: 4 };
  const tasks = [
    done,
    normal,
    urgent,
    { ...urgent, inactive: true },
    { ...normal, project: -1 },
    { ...urgent, status: 2 },
    { ...normal, due: 5 },
    { ...normal, due: null },
  ];
  const plan = dailyPlan({ tasks, slots: [], meetings: [] }, 4);
  assert.deepEqual(plan.missions, [urgent, normal, done]);
  assert.equal(plan.done, 1);
  assert.equal(tasks[0], done);
});
test("L’agenda fusionne les créneaux et réunions à la minute sans doubler une mission", () => {
  const task = { project: 0, due: 4, status: 0 },
    future = { ...task, due: 6 };
  const slot = { day: 4, hour: 11, task },
    later = { day: 4, hour: 14, task: future };
  const meeting = { day: 4, hour: 11, minute: 30 };
  const plan = dailyPlan(
    {
      tasks: [future, task],
      slots: [later, slot],
      meetings: [
        meeting,
        { ...meeting, day: 3 },
        { ...meeting, inactive: true },
      ],
    },
    4,
  );
  assert.equal(plan.missions.length, 2);
  assert.deepEqual(plan.events, [slot, meeting, later]);
  assert.equal(plan.events[0].task, task);
});
