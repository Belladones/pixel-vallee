import { button, el } from "./elements.js";
import {
  species,
  palettes,
  adoptionPrice,
  variantPrice,
  cost,
  equip,
} from "../../domain/companions.js";

function portrait(parent, kind, color, custom) {
  const cv = el(parent, "canvas", "portrait");
  cv.width = 52;
  cv.height = 44;
  Object.assign(cv.dataset, { kind, color, custom: custom ? "yes" : "no" });
  cv.setAttribute("aria-hidden", "true");
  return cv;
}

export function collection(parent, state, onEquip, redraw) {
  let selected = state.kind,
    color = state.color;
  const root = el(parent, "section", "collection");
  const grid = el(root, "div", "friends");
  const detail = el(root, "div", "friendDetail");
  const cards = species.map(([name, role, base], i) => {
    const card = button(grid, "friend", "", () => {
      selected = i;
      color = state.collection[i][0] ?? base;
      render();
    });
    const art = el(card, "div", "friendArt");
    const cv = portrait(art, i, base, false);
    el(card, "strong", "", name);
    const badge = el(card, "small");
    return { card, cv, badge };
  });
  function render() {
    cards.forEach(({ card, cv, badge }, i) => {
      const owned = state.collection[i];
      const c = owned[0] ?? species[i][2];
      cv.dataset.color = c;
      cv.dataset.custom = i === state.kind ? "yes" : "no";
      card.style.setProperty("--tone", palettes[c][3]);
      card.setAttribute("aria-pressed", String(i === selected));
      badge.textContent =
        i === state.kind
          ? "✓ Actif"
          : owned.length
            ? "Adopté"
            : adoptionPrice + " pts";
    });
    detail.replaceChildren();
    const [name, role] = species[selected],
      owned = state.collection[selected];
    const active = state.kind === selected && state.color === color;
    const price = cost(state, selected, color);
    detail.style.setProperty("--tone", palettes[color][3]);
    const stage = el(detail, "div", "previewStage");
    portrait(stage, selected, color, true);
    const info = el(detail, "div", "friendInfo");
    el(info, "small", "", role);
    el(info, "h3", "", name + " · " + palettes[color][0]);
    const variants = el(info, "div", "variants");
    palettes.forEach(([label, , border, tone], i) => {
      const swatch = button(
        variants,
        "swatch",
        owned.includes(i) ? "✓" : "",
        () => {
          color = i;
          render();
          detail
            .querySelector('[aria-pressed="true"]')
            .focus({ preventScroll: true });
        },
      );
      swatch.style.setProperty("--swatch", tone);
      swatch.style.setProperty("--rim", border);
      swatch.title = label;
      swatch.setAttribute("aria-pressed", String(color === i));
      swatch.setAttribute(
        "aria-label",
        label + (owned.includes(i) ? " · acquise" : ""),
      );
    });
    el(
      info,
      "small",
      "",
      owned.length
        ? owned.length +
            " / " +
            palettes.length +
            " couleurs · " +
            variantPrice +
            " pts par variante"
        : "Première couleur au choix incluse",
    );
    const actions = el(info, "div", "row");
    const buy = button(
      actions,
      "primary",
      active
        ? "✓ Compagnon actif"
        : !price
          ? "Équiper"
          : (owned.length ? "Acheter la couleur" : "Adopter") +
            " · " +
            price +
            " pts",
      () => {
        if (!equip(state, selected, color)) return;
        onEquip(name, palettes[color][0]);
        render();
      },
    );
    buy.disabled = active || price > state.money;
    if (price > state.money)
      el(actions, "small", "", "Il manque " + (price - state.money) + " pts");
    redraw();
  }
  render();
}
