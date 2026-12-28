import { dims } from "./navigation.js";

// Les dix premiers indices restent ceux des sauvegardes historiques.
export function createRooms(base, layouts, legacy = false) {
  return [0, 1, 2].map((theme) => {
    const extras = [
      ["Guirlande solaire", 92, 76, 62, 10, -1],
      [
        ["Fenêtre sur les cimes", "Arche lunaire", "Baie panoramique"][theme],
        58,
        36,
        64,
        46,
        1,
      ],
      ["Étagère", 81, 51, 45, 19, -1],
      ["Tableau", 37, 54, 24, 20, -1],
      ["Plante suspendue", 15, 49, 15, 34, 1],
      ["Suspension", 121, 42, 18, 42, -1],
      [
        ["Érable en pot", "Cerisier enchanté", "Distributeur"][theme],
        129,
        84,
        25,
        25,
      ],
      [["Poêle en fonte", "Brasero", "Borne d’arcade"][theme], 35, 130, 21, 19],
      [
        ["Jardinière", "Clairière fleurie", "Jardin hydroponique"][theme],
        119,
        122,
        30,
        15,
      ],
      ["Fougère", 18, 114, 10, 9],
      [["Carnet", "Grimoire", "Terminal"][theme], 17, 93, 13, 16],
      [["Veilleuse", "Orbe", "Hologramme"][theme], 58, 15, 10, 10],
      ["Plante grasse", 14, 47, 10, 10],
      ["Lanterne", 16, 75, 8, 8],
      ["Livres", 13, 27, 9, 12],
      ["Coussin", 76, 123, 18, 18],
      [
        ["Calendrier", "Carte astrale", "Enseigne néon"][theme],
        117,
        47,
        24,
        24,
        1,
      ],
      ["Lierre", 97, 56, 12, 30, 1],
      ["Horloge", 61, 67, 13, 13, -1],
      ["Affiche", 14, 57, 14, 24, -1],
      ["Bouquet", 87, 134, 11, 11],
      ["Lampe murale", 135, 33, 10, 16, 1],
      ["Oreiller", 104, 27, 12, 26],
    ];
    const room = base.map((o) => ({ ...o }));
    for (const [name, x, y, w, d, side] of extras)
      room.push({
        i: room.length,
        name,
        x,
        y,
        w,
        d,
        h: side ? d : 20,
        side,
        rot: false,
      });
    if (theme === 1) Object.assign(room[17], { x: 99, y: 88 });
    if (theme === 2) Object.assign(room[17], { x: 44, y: 130 });
    room.forEach((o, i) => {
      const saved = layouts?.[theme]?.[i];
      if (saved) {
        o.x = saved.x;
        o.y = saved.y;
        o.rot = saved.rot;
        if (o.side && saved.side) o.side = saved.side;
      } else if (i === 32) {
        const bed = room[1];
        o.x = bed.x + (bed.rot ? 0 : 16);
        o.y = bed.y + (bed.rot ? 16 : 0);
        o.rot = bed.rot;
      } else if (i >= 19 && i <= 24) {
        const host = room[[0, 0, 6, 2, 0, 2][i - 19]];
        const original =
          host.i === 0 ? [17, 94] : host.i === 2 ? [14, 37] : [58, 15];
        const dx = o.x - original[0],
          dy = o.y - original[1];
        o.x = host.x + (host.rot ? dy : dx);
        o.y = host.y + (host.rot ? dx : dy);
      }
      constrain(o);
    });
    if (!legacy && !layouts && theme === 1) {
      // L’atelier inverse les deux murs pour dégager le foyer.
      for (const o of room) {
        if (o.side) o.side *= -1;
        else if (o.i !== 18 && o.i !== 30) {
          [o.x, o.y] = [o.y, o.x];
          if ([0, 1, 2, 5, 32].includes(o.i)) o.rot = !o.rot;
        }
      }
      Object.assign(room[16], { x: 16, y: 125 });
      Object.assign(room[25], { x: 125, y: 82 });
      Object.assign(room[30], { x: 57, y: 130 });
    }
    if (!legacy && !layouts && theme === 2) {
      moveObject(room, room[16], 126, 89);
      moveObject(room, room[1], 93, 24);
      moveObject(room, room[17], 24, 132);
      moveObject(room, room[0], 22, 86);
      moveObject(room, room[4], 47, 83);
      moveObject(room, room[18], 120, 121);
      moveObject(room, room[25], 94, 127);
      moveObject(room, room[30], 43, 129);
    }
    return room;
  });
}

export function layout(room) {
  return room.map(({ x, y, rot, side }) => ({
    x,
    y,
    rot,
    ...(side ? { side } : {}),
  }));
}
export function visible(room, on) {
  return room.filter(({ i }) => i < 7 || i > 10 || on[i === 10 ? 0 : i - 6]);
}
const bound = (n, min, max) => Math.round(Math.max(min, Math.min(max, n)));
export function constrain(o) {
  if (o.side) {
    o.x = bound(o.x, o.w / 2 + 2, 142 - o.w / 2);
    o.y = bound(o.y, 4, 91 - o.h);
  } else {
    const [w, d] = dims(o);
    o.x = bound(o.x, w / 2, 144 - w / 2);
    o.y = bound(o.y, d / 2, 144 - d / 2);
  }
}
const surfaces = { 0: 20, 1: 14, 2: 35, 6: 17 };
function supportsFor(o) {
  if (o.i === 32) return [1];
  if (o.i === 30 || (o.i >= 19 && o.i <= 24)) return [2, 0, 6];
  return [];
}
export function support(room, o) {
  return supportsFor(o)
    .map((i) => room[i])
    .find((host) => {
      const [w, d] = dims(host);
      return Math.abs(o.x - host.x) <= w / 2 && Math.abs(o.y - host.y) <= d / 2;
    });
}
export function elevation(room, o) {
  const host = support(room, o);
  return host ? surfaces[host.i] : 0;
}
export function moveObject(room, o, x, y, turn = false) {
  const children = room.filter((c) => support(room, c) === o);
  const oldX = o.x,
    oldY = o.y;
  if (turn) o.rot = !o.rot;
  o.x = x;
  o.y = y;
  constrain(o);
  for (const child of children) {
    if (turn && child.i === 32) child.rot = !child.rot;
    const dx = child.x - oldX,
      dy = child.y - oldY;
    child.x = o.x + (turn ? dy : dx);
    child.y = o.y + (turn ? dx : dy);
    constrain(child);
  }
}
export function depth(room, o) {
  if (o.side) return -1000 - o.y;
  if (o.i === 5) return -1;
  const parent = support(room, o);
  return parent ? parent.x + parent.y + 0.1 + (o.x + o.y) / 1000 : o.x + o.y;
}

// La souris désigne un point à la hauteur du plateau, pas au niveau du sol.
export function drop(room, o, x, y) {
  for (const host of supportsFor(o)) {
    const z = surfaces[host];
    const candidate = { ...o, x: x + z, y: y + z };
    if (support(room, candidate) === room[host]) {
      moveObject(room, o, candidate.x, candidate.y);
      return;
    }
  }
  moveObject(room, o, x, y);
}
