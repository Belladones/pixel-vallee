import { restoreCollection } from "./companions.js";
export function emptyWorkspace() {
  const state = {
    name: "Pip",
    kind: 0,
    color: 1,
    hat: 0,
    scarf: true,
    on: Array(4).fill(false),
    owned: Array(4).fill(false),
    money: 0,
    joy: 60,
  };
  restoreCollection(state);
  const objects = [
    ["Bureau", 17, 94, 23, 52, 36],
    ["Lit", 104, 27, 60, 36, 26],
    ["Bibliothèque", 14, 37, 18, 42, 37],
    ["Plante", 34, 16, 15, 15, 21],
    ["Tabouret", 43, 93, 15, 15, 15],
    ["Tapis", 80, 84, 66, 57, 3],
    ["Table de nuit", 58, 15, 19, 19, 16],
    ["Aquarium", 102, 118, 23, 15, 21],
    ["Lampe champignon", 126, 64, 15, 15, 21],
    ["Coussin nuage", 74, 119, 24, 13, 10],
  ].map(([name, x, y, w, d, h], i) => ({ name, x, y, w, d, h, i, rot: false }));
  return {
    projects: ["Mon projet"],
    goals: [""],
    tasks: [],
    meetings: [],
    notes: [],
    slots: [],
    objects,
    state,
  };
}
