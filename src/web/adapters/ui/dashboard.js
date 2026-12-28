import { button, el } from "./elements.js";
import { dailyPlan } from "../../domain/dashboard.js";
import { valley } from "../canvas/valley.js";

const paths = {
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6",
  moon: "M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z",
  tune: "M3 7h8m4 0h6M3 17h3m4 0h11M15 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M10 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
  missions:
    "M20 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h10M8 11l4 4L21 5",
  agenda: "M3 6h18v15H3ZM7 3v6m10-6v6M3 11h18",
  room: "M2 11 12 3 22 11M5 9v12h14V9M10 21v-8h4v8",
  notes: "M5 3h14v13l-5 5H5ZM14 21v-5h5M8 8h8M8 12h5",
};
function icon(parent, key) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("glyph");
  const path = document.createElementNS(svg.namespaceURI, "path");
  path.setAttribute("d", paths[key]);
  svg.append(path);
  parent.prepend(svg);
}
const titles = {
  missions: "Mes missions",
  room: "Ma chambre",
  agenda: "Agenda du jour",
  notes: "Notes récentes",
};
function load() {
  try {
    return JSON.parse(localStorage.getItem("pv.display")) || {};
  } catch {
    return {};
  }
}
export function dashboard(root, actions) {
  const q = (s) => root.querySelector(s),
    dialog = q("#palette"),
    prefs = load();
  const menu = q("#mobileMenu");
  menu.onclick = () =>
    menu.setAttribute(
      "aria-expanded",
      String(menu.getAttribute("aria-expanded") !== "true"),
    );
  q("#customize").title = "Personnaliser";
  const save = () => {
    try {
      localStorage.setItem("pv.display", JSON.stringify(prefs));
    } catch {}
  };
  const ids = Object.keys(titles);
  const order = () =>
    [...new Set([...(prefs.order || []), ...ids])].filter((k) =>
      ids.includes(k),
    );
  function apply() {
    document.documentElement.style.colorScheme = prefs.dark ? "dark" : "light";
    root.classList.toggle("slim", !!prefs.slim);
    q("#mode").title = prefs.dark ? "Mode clair" : "Mode sombre";
    q("#mode").setAttribute("aria-label", q("#mode").title);
  }
  prefs.dark ??= matchMedia("(prefers-color-scheme: dark)").matches;
  apply();
  icon(q("#mode"), "moon");
  icon(q("#find"), "search");
  icon(q("#customize"), "tune");
  q("#mode").onclick = () => {
    prefs.dark = !prefs.dark;
    apply();
    save();
    actions.redraw();
  };
  function modal(title) {
    dialog.replaceChildren();
    dialog.setAttribute("aria-label", title);
    const head = el(dialog, "div", "split");
    el(head, "h3", "", title);
    button(head, "pad", "Fermer ×", () => dialog.close());
    if (!dialog.open) dialog.showModal();
  }
  q("#customize").onclick = () => {
    menu.setAttribute("aria-expanded", "false");
    modal("Personnaliser l’accueil");
    const name = el(dialog, "input");
    name.placeholder = "Ton prénom (facultatif)";
    name.maxLength = 28;
    name.setAttribute("aria-label", "Prénom");
    name.value = prefs.name || "";
    name.oninput = () => {
      prefs.name = name.value.trim();
      save();
      actions.redraw();
    };
    function check(parent, text, value, change) {
      const row = el(parent, "label", "row"),
        input = el(row, "input");
      input.type = "checkbox";
      input.checked = value;
      el(row, "span", "", text);
      input.onchange = () => {
        change(input.checked);
        save();
        apply();
        actions.redraw();
      };
    }
    check(
      dialog,
      "Réduire le menu latéral",
      !!prefs.slim,
      (v) => (prefs.slim = v),
    );
    el(dialog, "strong", "", "Ordre des cartes");
    const list = el(dialog, "div");
    function arrange() {
      list.replaceChildren();
      const keys = order();
      keys.forEach((key, i) => {
        const row = el(list, "div", "split option");
        el(row, "span", "", titles[key]);
        const group = el(row, "div", "row");
        prefs.wide ??= {};
        check(
          group,
          "Pleine largeur",
          !!prefs.wide[key],
          (v) => (prefs.wide[key] = v),
        );
        for (const d of [-1, 1]) {
          const b = button(group, "pad", d < 0 ? "↑" : "↓", () => {
            keys.splice(i, 1);
            keys.splice(i + d, 0, key);
            prefs.order = keys;
            save();
            arrange();
            actions.redraw();
          });
          b.disabled = !keys[i + d];
          b.setAttribute(
            "aria-label",
            (d < 0 ? "Monter " : "Descendre ") + titles[key],
          );
        }
      });
    }
    arrange();
    el(
      dialog,
      "small",
      "",
      "Ces préférences sont enregistrées dans ce navigateur.",
    );
  };
  q("#find").onclick = () => {
    modal("Rechercher dans Pixel Vallée");
    const field = el(dialog, "input");
    field.type = "search";
    field.placeholder = "Mission, projet, note ou réunion…";
    field.setAttribute("aria-label", "Rechercher");
    field.focus();
    const results = el(dialog, "div", "results");
    const { tasks, projects, notes, meetings } = actions.data();
    const match = (s) =>
      s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
    const items = [
      ...projects.map((p, i) => ["Projet", p, () => actions.project(i)]),
      ...tasks
        .filter((t) => !t.inactive)
        .map((t) => [t.key || "Mission", t.title, () => actions.editor(t)]),
      ...notes
        .filter((n) => !n.archived)
        .map((n) => ["Note", n.title, () => actions.openNote(n)]),
      ...meetings
        .filter((m) => !m.inactive)
        .map((m) => ["Réunion", m.title, () => actions.meetingEdit(m)]),
    ];
    field.oninput = () => {
      results.replaceChildren();
      for (const [type, title, open] of items
        .filter(([type, title]) =>
          match(type + " " + title).includes(match(field.value.trim())),
        )
        .slice(0, 40)) {
        const row = button(results, "result", "", () => {
          dialog.close();
          open();
        });
        el(row, "small", "", type);
        el(row, "span", "", title);
      }
      if (!results.children.length) el(results, "p", "", "Aucun résultat");
    };
    field.onkeydown = (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        results.firstElementChild?.click();
      }
    };
    field.oninput();
  };
  window.addEventListener("keydown", (e) => {
    if (
      !root.inert &&
      (e.ctrlKey || e.metaKey) &&
      e.key.toLowerCase() === "k"
    ) {
      e.preventDefault();
      q("#find").click();
    }
  });
  return function draw(work) {
    const data = actions.data(),
      { today, state, projects, notes } = data;
    const { missions, events, done } = dailyPlan(data, today);
    const hero = el(work, "section", "welcome");
    const canvas = el(hero, "canvas");
    canvas.width = 420;
    canvas.height = 90;
    valley(canvas, prefs.dark);
    const date = el(
      hero,
      "div",
      "date",
      actions.label(today, { weekday: "long", day: "numeric", month: "long" }),
    );
    icon(date, "agenda");
    el(
      hero,
      "h1",
      "",
      (new Date().getHours() >= 18 ? "Bonsoir" : "Bonjour") +
        (prefs.name ? ", " + prefs.name : "") +
        " !",
    );
    const progress = el(hero, "div", "daily");
    el(
      progress,
      "span",
      "",
      missions.length
        ? done + " / " + missions.length + " missions terminées"
        : "Aucune mission prévue",
    );
    const bar = el(progress, "div", "meter");
    bar.hidden = !missions.length;
    el(bar, "div").style.width = (done / (missions.length || 1)) * 100 + "%";
    const grid = el(work, "div", "dash");
    if (
      order().join() === ids.join() &&
      !Object.values(prefs.wide || {}).some(Boolean)
    )
      grid.classList.add("standard");
    const cards = {
      missions(card, head) {
        button(head, "primary", "＋ Mission", () => actions.editor());
        if (!missions.length) {
          el(card, "strong", "emptyTitle", "Ta journée est libre");
          el(
            card,
            "p",
            "",
            "Ajoute une mission ou planifie un ticket depuis tes projets.",
          );
        }
        for (const t of missions) {
          const row = el(card, "div", "entry");
          const done = t.status === 2;
          if (!t.jiraId) {
            const check = button(row, "check", done ? "✓" : "", () =>
              actions.finish(t),
            );
            check.setAttribute(
              "aria-label",
              (done ? "Rouvrir " : "Terminer ") + t.title,
            );
            check.setAttribute("aria-pressed", String(done));
          } else el(row, "span", "jiraMark", "◈");
          const b = button(
            row,
            "summary" + (done ? " completed" : ""),
            t.title,
            () => actions.editor(t),
          );
          el(
            b,
            "small",
            "",
            [
              t.key,
              projects[t.project],
              t.due != null && t.due < today && !done ? "En retard" : "",
            ]
              .filter(Boolean)
              .join(" · "),
          );
          el(
            row,
            "span",
            "priority p" + t.priority,
            actions.priorities[t.priority],
          );
        }
        button(card, "dashLink", "Voir les projets →", () =>
          actions.go("projects"),
        );
      },
      room(card, head) {
        button(head, "dashLink", "Ouvrir →", () => actions.go("home"));
        const enter = button(card, "enter", "", () => actions.go("home"));
        enter.setAttribute("aria-label", "Entrer dans ma chambre");
        const cv = el(enter, "canvas");
        cv.width = 352;
        cv.height = 300;
        cv.id = "refuge";
        const pet = button(card, "petRow", "", () => actions.go("look"));
        el(pet, "strong", "", state.name);
        el(pet, "span", "", "♥ " + state.joy + " %");
        el(pet, "small", "", "Compagnons →");
      },
      agenda(card, head) {
        button(head, "dashLink", "Semaine →", () => actions.go("calendar"));
        if (!events.length)
          el(
            card,
            "p",
            "",
            "Aucun rendez-vous ni créneau de travail aujourd’hui.",
          );
        for (const m of events) {
          const b = button(card, "result", "", () =>
            m.task ? actions.editor(m.task) : actions.meetingEdit(m),
          );
          el(
            b,
            "small",
            "",
            String(m.hour).padStart(2, "0") +
              ":" +
              String(m.minute ?? 0).padStart(2, "0"),
          );
          el(b, "span", "", m.task?.title || m.title);
        }
        button(card, "dashLink", "＋ Réunion", () => actions.meetingEdit());
      },
      notes(card, head) {
        button(head, "dashLink", "Toutes les notes →", () =>
          actions.go("notes"),
        );
        const recent = notes.filter((n) => !n.archived).slice(0, 3);
        if (!recent.length)
          el(
            card,
            "p",
            "",
            "Garde tes idées et comptes rendus à portée de main.",
          );
        for (const n of recent) {
          const b = button(card, "result", "", () => actions.openNote(n));
          el(b, "small", "", projects[n.project]);
          el(b, "span", "", n.title);
        }
        button(card, "dashLink", "＋ Note", () => actions.noteEdit());
      },
    };
    for (const key of order()) {
      const card = el(
        grid,
        "section",
        "widget card-" + key + (prefs.wide?.[key] ? " wide" : ""),
      );
      const head = el(card, "div", "split");
      const title = el(head, "h3", "", titles[key]);
      icon(title, key);
      cards[key](card, head);
    }
    actions.paint();
  };
}
