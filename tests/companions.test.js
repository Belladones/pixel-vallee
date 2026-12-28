import test from "node:test";
import assert from "node:assert/strict";
import { emptyWorkspace } from "../src/web/domain/initial.js";
import {
  cost,
  equip,
  restoreCollection,
} from "../src/web/domain/companions.js";
import { moveMission } from "../src/web/domain/rewards.js";
import { validate } from "../src/server/adapters/validation.js";

test("Une ancienne sauvegarde conserve le compagnon actif et reçoit le dragon Menthe", () => {
  const { state } = emptyWorkspace();
  delete state.collection;
  state.kind = 6;
  state.color = 3;
  restoreCollection(state);
  restoreCollection(state);
  assert.deepEqual(state.collection, [[1], [], [], [], [], [], [3]]);
  assert.ok(equip(state, 0, 1));
  assert.ok(equip(state, 6, 3));
  assert.equal(state.money, 0);
});

test("Cinq missions financent une adoption et deux autres une couleur propre à cette espèce", () => {
  const { state } = emptyWorkspace();
  for (let i = 0; i < 5; i++) moveMission({}, 2, state);
  assert.equal(cost(state, 2, 4), 100);
  assert.ok(equip(state, 2, 4));
  assert.equal(state.money, 0);
  assert.equal(cost(state, 2, 1), 40);
  assert.equal(cost(state, 1, 4), 100);
  for (let i = 0; i < 2; i++) moveMission({}, 2, state);
  assert.ok(equip(state, 2, 1));
  assert.ok(equip(state, 2, 1));
  assert.ok(equip(state, 2, 4));
  assert.deepEqual(state.collection[2], [4, 1]);
  assert.equal(state.money, 0);
});

test("Solde insuffisant et références inconnues ne modifient pas la collection", () => {
  const { state } = emptyWorkspace();
  state.money = 99;
  const before = structuredClone(state);
  for (const [kind, color] of [
    [1, 2],
    [7, 1],
    [0, 5],
    [0, -1],
    [0, 1.2],
  ])
    assert.equal(equip(state, kind, color), false);
  assert.deepEqual(state, before);
});

test("L’API conserve les achats et rejette les collections mal formées", () => {
  const data = { ...emptyWorkspace(), project: 0, favorite: -1, paused: false };
  data.state.money = 100;
  equip(data.state, 4, 0);
  assert.deepEqual(validate(data).data.state.collection, data.state.collection);
  data.state.collection[4].push(0);
  assert.ok(validate(data).path);
  data.state.collection[4] = [5];
  assert.ok(validate(data).path);
  data.state.collection = [];
  assert.ok(validate(data).path);
});
