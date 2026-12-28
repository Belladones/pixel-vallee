import test from "node:test";
import assert from "node:assert/strict";
import {
  createRooms,
  visible,
  layout,
  moveObject,
  support,
  drop,
  depth,
} from "../src/web/domain/rooms.js";
import { emptyWorkspace } from "../src/web/domain/initial.js";
import { validate } from "../src/server/adapters/validation.js";

test("Chaque pièce a ses propres objets, y compris les quatre décorations de boutique", () => {
  const rooms = createRooms(emptyWorkspace().objects);
  for (const room of rooms) {
    assert.equal(visible(room, Array(4).fill(false)).length, 29);
    assert.equal(visible(room, Array(4).fill(true)).length, 33);
    assert.deepEqual(
      visible(room, [true, false, false, false])
        .filter((o) => o.i >= 7 && o.i <= 10)
        .map((o) => o.i),
      [10],
    );
    for (const o of room) {
      const [x, y] = [o.x, o.y];
      moveObject(room, o, x < 72 ? 95 : 49, 30);
      assert.ok(o.x !== x || o.y !== y);
    }
  }
});
test("Déplacement, rotation et retrait des accessoires sur les meubles", () => {
  const [room] = createRooms(emptyWorkspace().objects);
  const desk = room[0],
    book = room[20];
  assert.equal(support(room, book), desk);
  moveObject(room, desk, 65, 57, true);
  assert.equal(book.x, 64);
  assert.equal(book.y, 57);
  assert.ok(depth(room, book) > depth(room, desk));
  drop(room, book, 81, 120);
  moveObject(room, desk, 72, 78);
  assert.equal(book.y, 120);
  assert.equal(support(room, book), undefined);
  drop(room, book, 52, 58);
  assert.equal(support(room, book), desk);
});
test("Ancienne sauvegarde, agencements indépendants et aller-retour API", () => {
  const model = { ...emptyWorkspace(), project: 0, favorite: 1, paused: false };
  model.objects[5].x = 71;
  const rooms = createRooms(model.objects, undefined, true);
  assert.deepEqual(
    rooms.map((room) => room[5].x),
    [71, 71, 71],
  );
  moveObject(rooms[2], rooms[2][5], 90, 60);
  rooms[1][11].side = -1;
  moveObject(rooms[1], rooms[1][11], 999, 999);
  assert.equal(rooms[1][11].y, 45);
  model.state.layouts = rooms.map(layout);
  const { data } = validate(JSON.parse(JSON.stringify(model)));
  const restored = createRooms(data.objects, data.state.layouts);
  assert.deepEqual(restored.map(layout), model.state.layouts);
  assert.deepEqual(
    restored.map((room) => room[5].x),
    [71, 71, 90],
  );
  model.state.layouts[0][0].x = -1;
  assert.ok(validate(model).path);
});
