export const species = [
  ["Dragon", "Barde des brumes", 1],
  ["Renard", "Gardien des braises", 2],
  ["Elfe", "Sentinelle des bois", 1],
  ["Sorcière", "Alchimiste lunaire", 0],
  ["Fae", "Esprit des fleurs", 3],
  ["Loup-garou", "Chevalier du givre", 4],
  ["Vampire", "Prince du crépuscule", 0],
];
export const palettes = [
  ["Lavande", "#48366f", "#7953ae", "#ac80ec", "#e5c4ff"],
  ["Menthe", "#194550", "#286b69", "#56bf98", "#bdf8bf"],
  ["Abricot", "#79354a", "#bb5240", "#f69446", "#ffdc87"],
  ["Rose", "#77295a", "#bf4872", "#fa81a1", "#ffccce"],
  ["Brume", "#294064", "#40669b", "#6bade1", "#c1f3ff"],
];
export const adoptionPrice = 100,
  variantPrice = 40;

// La première entrée de chaque liste est la dernière teinte portée.
export function restoreCollection(state) {
  const collection = state.collection ?? species.map(() => []);
  const starter = species[0][2];
  if (!collection[0].includes(starter)) collection[0].push(starter);
  if (!collection[state.kind].includes(state.color))
    collection[state.kind].unshift(state.color);
  state.collection = collection;
}
export function cost(state, kind, color) {
  const owned = state.collection[kind];
  if (
    !Number.isInteger(kind) ||
    !Number.isInteger(color) ||
    !owned ||
    !palettes[color]
  )
    return Infinity;
  return owned.includes(color)
    ? 0
    : owned.length
      ? variantPrice
      : adoptionPrice;
}
export function equip(state, kind, color) {
  const price = cost(state, kind, color);
  if (!Number.isFinite(price) || price > state.money) return false;
  state.money -= price;
  state.collection[kind] = [
    color,
    ...state.collection[kind].filter((c) => c !== color),
  ];
  state.kind = kind;
  state.color = color;
  return true;
}
