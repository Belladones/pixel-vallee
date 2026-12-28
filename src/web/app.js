import { roomLayers } from "./adapters/canvas/layers.js";
import {
  createRooms,
  layout,
  drop,
  moveObject,
  visible,
  depth,
  elevation,
} from "./domain/rooms.js";
import { planning } from "./application/planning.js";
import { occupied, same, availableSlots } from "./domain/calendar.js";
import { sync } from "./adapters/ui/sync.js";
import { emptyWorkspace } from "./domain/initial.js";
import { el, button, toggle } from "./adapters/ui/elements.js";
import { files } from "./adapters/ui/images.js";
import { createScene } from "./adapters/canvas/scene.js";
import { dims, findPath } from "./domain/navigation.js";
import { prices, moveMission, toggleDecoration } from "./domain/rewards.js";

(async () => {
  const R = document.getElementById("pixelProjets"),
    q = (s) => R.querySelector(s),
    ctx = q("#iso").getContext("2d");
  // Calendar days use UTC ordinals built from the local civil date.
  const todayDate = new Date();
  const today = Math.floor(
    Date.UTC(
      todayDate.getFullYear(),
      todayDate.getMonth(),
      todayDate.getDate(),
    ) / 86400000,
  );
  const monday = today - ((todayDate.getDay() + 6) % 7);
  let { projects, state, tasks, objects, goals, meetings, notes, slots } =
    emptyWorkspace();
  const planner = planning({ tasks, meetings, notes, slots });
  const colors = [
    ["#b28aef", "#825bbc"],
    ["#80e2cb", "#40a49b"],
    ["#ffae79", "#c66560"],
    ["#fba3cc", "#bb679b"],
  ];
  const stages = ["À faire", "En cours", "Terminé"],
    products = [
      "Guirlande solaire",
      "Aquarium",
      "Lampe champignon",
      "Coussin nuage",
    ];
  let project = 0,
    filter = 0,
    page = "home",
    drag = null;
  const happy = () => state.joy;
  const tray = q(".tray");
  function say(s) {
    q("#feedback").textContent = s;
  }
  const species = [
    "Dragon",
    "Renard",
    "Elfe",
    "Sorcière",
    "Fae",
    "Loup-garou",
    "Vampire",
  ];
  let view = "home",
    paused = matchMedia("(prefers-reduced-motion: reduce)").matches,
    tick = 4,
    party = 0,
    chosen = -1,
    grab = null,
    history = [],
    dirty = true;
  const iso = q("#iso"),
    mini = q("#mini"),
    bg = document.createElement("canvas");
  bg.width = 352;
  bg.height = 300;
  let theme = 0,
    favorite = -1,
    editing = false;
  let rooms = createRooms(objects);
  objects = rooms[0];
  function active() {
    return visible(objects, state.on);
  }
  let sleeping = false,
    walking = false;
  const scene = createScene({
    ctx,
    bg,
    getTheme: () => theme,
    clean: () => {
      dirty = false;
    },
    animation: () => ({ state, sleeping, walking, tick, party }),
  });
  const {
    r,
    box,
    oval,
    star,
    random,
    ornament,
    wood,
    cream,
    P,
    pick,
    glow,
    tree,
    bush,
    city,
    backdrop,
    pet,
  } = scene;
  const layers = roomLayers(scene, ctx);
  const acts = ["Balade", "Bureau", "Lecture", "Jardin", "Sieste"];
  const routine = [0, 1, 2, 3, 0, 4],
    targets = [5, 0, 2, 3, 1];
  let critter = { x: 80, y: 83 },
    action = 0,
    cycle = 0,
    rest = 0,
    route = [],
    manual = false,
    previous = "";
  function goal(i) {
    const o = objects[targets[i]],
      [w, d] = dims(o);
    let x = o.x,
      y = o.y;
    if (i === 1 || i === 2) {
      if (o.rot) y += d / 2 + 12;
      else x += w / 2 + 12;
    }
    if (i === 3) {
      x += 5;
      y += d / 2 + 12;
    }
    if (i === 4) y += d / 2 + 8;
    return {
      x: Math.min(137, Math.max(7, x)),
      y: Math.min(137, Math.max(7, y)),
    };
  }
  const path = (dest) =>
    findPath(
      critter,
      dest,
      active().filter((o) => !o.side && !elevation(objects, o)),
    );
  function visit(i, byHand = false) {
    action = i;
    manual = byHand;
    rest = 0;
    route = path(goal(i));
    if (byHand) {
      paused = false;
      pause();
      cycle = routine.indexOf(i);
    }
    updateTools();
  }
  function stepPet() {
    if (editing) return;
    while (route.length) {
      let next = route[0],
        dx = next.x - critter.x,
        dy = next.y - critter.y,
        len = Math.hypot(dx, dy);
      if (len <= 2.4) {
        critter = { ...next };
        route.shift();
        if (len > 1) return;
      } else {
        critter.x += (dx * 2.4) / len;
        critter.y += (dy * 2.4) / len;
        return;
      }
    }
    rest++;
    if (rest > (action === 0 ? 32 : manual ? 82 : 54)) {
      cycle = (cycle + 1) % routine.length;
      visit(routine[cycle]);
    }
  }
  function drawAnimal() {
    const moving = route.length > 0,
      bed = objects[1],
      t = action === 4 && !moving ? Math.min(1, rest / 9) : 0;
    let [x, y] = P(
      critter.x * (1 - t) + bed.x * t,
      critter.y * (1 - t) + bed.y * t,
      17 * t + Math.sin(t * Math.PI) * 14,
    );
    x = Math.round(x);
    y = Math.round(y);
    walking = moving;
    sleeping = t === 1;
    if (moving) y -= Math.round(Math.abs(Math.sin(tick * 0.57)) * 3);
    if (!moving && action === 1) y -= 7;
    if (!moving && action === 0 && rest % 30 < 12)
      y -= Math.round(6 * Math.sin(((rest % 30) / 12) * Math.PI));
    if (sleeping) {
      scene.context.save();
      scene.context.translate(x, y);
      scene.context.scale(1, 0.77);
      pet(0, 0);
      scene.context.restore();
      for (let i = 0; i < 3; i++) {
        let j = (tick + 12 * i) % 36,
          U = x + 9 + Math.floor(j / 4),
          V = y - 21 - Math.floor(j / 2);
        r(U, V, 5, 1, cream);
        r(U, V + 4, 5, 1, cream);
        for (let n = 0; n < 3; n++) r(U + 3 - n, V + 1 + n, 1, 1, cream);
      }
    } else pet(x, y);
    walking = false;
    sleeping = false;
    if (!moving && (action === 2 || (action === 1 && theme !== 2))) {
      box(x - 10, y - 9, 21, 9, theme === 1 ? "#b581ed" : wood);
      r(x - 9, y - 9, 9, 6, cream);
      r(x + 1, y - 9, 9, 6, cream);
      for (let a of [-8, 2])
        for (let b of [-8, -6]) r(x + a, y + b, 6, 1, wood);
      let page = tick % 24;
      if (page < 10) r(x + 4 - page, y - 11, 3, 8, "#fff4d7");
    }
    if (!moving && action === 1 && theme === 2) {
      box(x - 11, y - 11, 23, 12, "#564687");
      star(x, y - 6, "#5cf5fd");
      for (let i = 0; i < 3; i++)
        r(x - 8 + i * 6, y - 2 - ((tick + i) % 2), 4, 1, "#ff80dc");
    }
    if (!moving && action === 3) {
      let [a, b] = P(objects[3].x, objects[3].y, 17);
      box(x + 6, y - 11, 10, 8, "#4ba7bf");
      for (let j = 0; j < 5; j++) {
        let v = ((tick * 2 + j * 7) % 32) / 32;
        r(
          x + 14 + (a - x - 14) * v,
          y - 9 + (b - y + 9) * v - 12 * Math.sin(v * Math.PI),
          2,
          3,
          "#9bfbff",
        );
      }
      for (let j = 0; j < 3; j++)
        if (rest > j * 7)
          star(a + j * 5 - 5, b - 7 + Math.sin(tick / 5 + j) * 2, "#ff99b8");
    }
    const status = editing
      ? objects[chosen]?.name || "Décoration"
      : moving
        ? "En balade…"
        : [
            "Sur le tapis",
            pick(
              "Écrit dans son carnet",
              "Étudie les potions",
              "Code au bureau",
            ),
            "Lit un livre",
            "Arrose la plante",
            "Fait la sieste",
          ][action];
    if (previous !== status) {
      q("#statusPet").textContent = status;
      previous = status;
    }
  }
  function overlay() {
    for (let j = 0; j < 36; j++) {
      let x = (j * 83 + Math.sin(tick * 0.024 + j) * 12 + 352) % 352,
        y = ((j * 37 + tick * (theme === 2 ? 3 : 0.35)) % 259) - 26;
      if (theme === 2) {
        if (x < 46 || x > 304 || y < 12) r(x, y, 1, 7, "#75eaff7c");
      } else if (j % 4 === 0 && theme === 0) {
        r(x, y, 3, 2, "#ffbac3");
        r(x + 2, y - 1, 2, 2, "#ffe7c1");
      } else if (Math.sin(j + tick * 0.1) > 0.25) {
        star(x, y, theme === 1 ? "#ffe5f5" : "#fff79d");
        glow(x, y, 6, "#ffcf59");
      }
    }
    const lamp = objects[21];
    const [u, v] = P(lamp.x, lamp.y, elevation(objects, lamp) + 9);
    glow(
      u,
      v,
      19 + Math.sin(tick * 0.12) * 3,
      pick("#ffb338", "#ca72ff", "#4adfff"),
    );
    if (theme === 1) {
      const fire = objects[17],
        [a, b] = P(fire.x, fire.y);
      glow(a, b - 9, 42 + Math.sin(tick * 0.6) * 4, "#ff9637");
      for (let j = 0; j < 6; j++) {
        const t = (tick + j * 7) % 37;
        r(a + Math.sin(t * 0.25 + j) * 6, b - 10 - t, 1, 2, "#ffe7a4");
      }
    }
  }
  function frame() {
    if (view === "home") {
      if (dirty) backdrop();
      scene.context = ctx;
      scene.context.setTransform(1, 0, 0, 1, 0, 0);
      scene.context.drawImage(bg, 0, 0);
      scene.context.translate(0, 40);
      const list = layers.sorted(objects, active());
      let done = false;
      for (const o of list) {
        if (
          !done &&
          depth(objects, o) > critter.x + critter.y + 14 &&
          !(action === 4 && !route.length)
        ) {
          drawAnimal();
          done = true;
        }
        layers.draw(objects, o, theme, editing && o.i === chosen);
      }
      if (!done) drawAnimal();
      overlay();
    }
    scene.context = (view === "home" ? mini : q("#short")).getContext("2d");
    scene.context.clearRect(0, 0, 52, 44);
    pet(26, 40);
    if (view === "look")
      R.querySelectorAll(".pet canvas").forEach((cv, i) => {
        scene.context = cv.getContext("2d");
        scene.context.clearRect(0, 0, 52, 44);
        pet(
          26,
          40,
          i,
          i === state.kind ? state.color : defaults[i],
          i === state.kind,
        );
      });
    scene.context = ctx;
  }
  const defaults = [1, 2, 1, 0, 3, 4, 0],
    picker = q("#furniture");
  let placing = false;
  function controls() {
    picker.replaceChildren(new Option("Choisir un élément", "-1"));
    active().forEach((o) => picker.add(new Option(o.name, String(o.i))));
    picker.value = String(chosen);
    q("#turn").disabled =
      ![0, 1, 2, 5, 32].includes(chosen) && !objects[chosen]?.side;
    q("#turn").textContent = objects[chosen]?.side
      ? "⇄ Autre mur"
      : "↻ Pivoter";
    q("#undo").disabled = !history.length;
    frame();
  }
  function remember(o) {
    history.push({ theme, i: o.i, positions: layout(objects) });
    if (history.length > 50) history.shift();
  }
  function placeAt(o, u, v) {
    if (o.side) {
      o.side = u < 176 ? -1 : 1;
      const distance = Math.abs(u - 176);
      moveObject(objects, o, distance, 68 + distance / 2 - v - o.h / 2);
    } else drop(objects, o, ...floor(u, v));
  }
  function point(e) {
    let b = iso.getBoundingClientRect();
    return [
      ((e.clientX - b.left) * 352) / b.width,
      ((e.clientY - b.top) * 300) / b.height - 40,
    ];
  }
  function floor(u, v) {
    return [v - 68 + (u - 176) / 2, v - 68 - (u - 176) / 2];
  }
  iso.onpointerdown = (e) => {
    const [u, v] = point(e),
      [x, y] = floor(u, v);
    if (grab || !e.isPrimary || e.button !== 0) return;
    const hit = layers.hit(objects, active(), theme, u, v);
    if (!editing) {
      if (hit) {
        let a = targets.indexOf(hit.i);
        visit(a < 0 ? 0 : a, true);
      } else if (x > 4 && x < 139 && y > 4 && y < 139) {
        visit(0, true);
        route = path({ x, y });
      }
      return;
    }
    if (placing && chosen >= 0 && hit?.i !== chosen) {
      placing = false;
      remember(objects[chosen]);
      placeAt(objects[chosen], u, v);
      controls();
      return;
    }
    placing = false;
    if (hit) {
      chosen = hit.i;
      grab = {
        id: e.pointerId,
        o: hit,
        u,
        v,
        dx: hit.x,
        dy: hit.y,
        side: hit.side,
        z: elevation(objects, hit),
        moved: false,
      };
      iso.setPointerCapture(e.pointerId);
    } else if (
      chosen >= 0 &&
      (objects[chosen].side || (x >= 0 && y >= 0 && x <= 144 && y <= 144))
    ) {
      remember(objects[chosen]);
      placeAt(objects[chosen], u, v);
    } else chosen = -1;
    controls();
  };
  iso.onpointermove = (e) => {
    if (grab?.id !== e.pointerId) return;
    const [u, v] = point(e),
      du = u - grab.u,
      dv = v - grab.v;
    if (!grab.moved) {
      if (Math.hypot(du, dv) < 1.5) return;
      remember(grab.o);
      grab.moved = true;
    }
    const start = history.at(-1);
    start.positions.forEach((position, i) =>
      Object.assign(objects[i], position),
    );
    if (grab.side) {
      const offset = grab.dx * grab.side + du;
      grab.o.side = offset < 0 ? -1 : 1;
      moveObject(
        objects,
        grab.o,
        Math.abs(offset),
        grab.dy + (Math.abs(offset) - grab.dx) / 2 - dv,
      );
    } else
      drop(
        objects,
        grab.o,
        grab.dx + dv + du / 2 - grab.z,
        grab.dy + dv - du / 2 - grab.z,
      );
    frame();
  };
  iso.onpointerup =
    iso.onpointercancel =
    iso.onlostpointercapture =
      (e) => {
        if (grab?.id !== e.pointerId) return;
        const cancel = e.type !== "pointerup" && grab.moved;
        grab = null;
        if (cancel) undo();
        else controls();
      };
  picker.onchange = () => {
    chosen = +picker.value;
    placing = chosen >= 0;
    controls();
    q("#undo").disabled
      ? q("#decor").focus({ preventScroll: true })
      : q("#undo").focus({ preventScroll: true });
  };
  q("#turn").onclick = () => {
    if (grab) return;
    placing = false;
    const o = objects[chosen];
    if (!o) return;
    remember(o);
    if (o.side) o.side *= -1;
    else moveObject(objects, o, o.x, o.y, true);
    controls();
  };
  function undo() {
    if (grab) return;
    placing = false;
    const entry = history.pop();
    if (!entry) return;
    entry.positions.forEach((position, i) =>
      Object.assign(rooms[entry.theme][i], position),
    );
    if (theme !== entry.theme) choose(entry.theme);
    chosen = active().includes(objects[entry.i]) ? entry.i : -1;
    controls();
  }
  q("#undo").onclick = undo;
  R.addEventListener("keydown", (e) => {
    if (
      grab ||
      !editing ||
      chosen < 0 ||
      view !== "home" ||
      e.target === picker
    )
      return;
    let d = {
      ArrowLeft: [-1, 1],
      ArrowRight: [1, -1],
      ArrowUp: [-1, -1],
      ArrowDown: [1, 1],
    }[e.key];
    if (d) {
      placing = false;
      e.preventDefault();
      let o = objects[chosen];
      remember(o);
      if (o.side)
        moveObject(
          objects,
          o,
          o.x + (o.side * (d[0] - d[1])) / 2,
          o.y - (d[0] + d[1]) / 2,
        );
      else moveObject(objects, o, o.x + d[0], o.y + d[1]);
      controls();
    }
  });
  const worldsUI = Array.from(R.querySelectorAll(".world"));
  function updateTools() {
    q(".tools").replaceChildren();
    acts.forEach((a, i) =>
      toggle(
        q(".tools"),
        i === 3 ? "Arroser" : i === 0 ? "Tapis" : a,
        action === i,
        () => {
          if (editing) arrange(false);
          visit(i, true);
        },
      ),
    );
    button(q(".tools"), "", "✦ Compagnon", () => go("look"));
  }
  function arrange(on) {
    editing = on;
    placing = false;
    q("#arrange").classList.toggle("active", on);
    q("#arrange").textContent = on ? "✓ Terminer" : "✥ Aménager";
    q("#editMode").hidden = !on;
    iso.style.cursor = on ? "grab" : "pointer";
    if (!on) {
      preview(theme);
      chosen = -1;
      visit(0);
    }
    controls();
  }
  q("#arrange").onclick = () => arrange(!editing);
  function choose(n) {
    if (grab) return;
    if (editing) preview(theme);
    theme = n;
    objects = rooms[n];
    chosen = -1;
    placing = false;
    dirty = true;
    visit(0);
    if (editing) controls();
    worldsUI.forEach((b, i) => {
      b.setAttribute("aria-pressed", String(n === i));
      b.querySelector("b").hidden = i !== n;
    });
    q(".heroText").textContent = ["Le chalet", "L’atelier", "Le loft"][theme];
    q("#prefer").textContent =
      favorite === theme ? "♥ Mon refuge" : "♡ Choisir ce refuge";
    q("#prefer").setAttribute("aria-pressed", String(favorite === theme));
    frame();
  }
  q("#prefer").onclick = () => {
    favorite = theme;
    choose(theme);
    party = 22;
  };
  function previewsWorld() {
    worldsUI.forEach((b, i) => {
      preview(i);
      b.onclick = () => choose(i);
    });
  }
  function preview(i) {
    const previousTheme = theme,
      b = worldsUI[i];
    theme = i;
    objects = rooms[i];
    backdrop();
    scene.context = ctx;
    scene.context.setTransform(1, 0, 0, 1, 0, 0);
    scene.context.drawImage(bg, 0, 0);
    scene.context.translate(0, 40);
    layers
      .sorted(objects, active())
      .forEach((o) => layers.draw(objects, o, i, false));
    const small = b.querySelector("canvas").getContext("2d");
    small.imageSmoothingEnabled = false;
    small.drawImage(iso, 0, 42, 352, 176, 0, 0, 176, 88);
    theme = previousTheme;
    objects = rooms[theme];
    dirty = true;
  }
  function refresh() {
    q("#wallet").textContent = state.money + " pts";
    q("#petname").textContent = state.name;
    q("#mood").textContent = state.joy + " %";
    q(".love").replaceChildren();
    for (let i = 0; i < 5; i++) {
      const h = el(q(".love"), "span", "", "♥");
      if (i * 20 >= state.joy) h.style.color = "var(--edge)";
    }
    dirty = true;
    frame();
  }
  const pages = {
    today: "Aujourd’hui",
    projects: "Projets",
    jira: "Tickets Jira",
    calendar: "Agenda Teams",
    notes: "Notes",
    home: "Ma chambre",
    look: "Compagnons",
    shop: "Boutique",
  };
  const icons = [
    "M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0",
    "M2 6h8l2 3h10v11H2ZM2 9h10",
    "M12 2 22 12 12 22 2 12ZM12 9l3 3-3 3-3-3Z",
    "M3 5h18v16H3ZM7 3v4m10-4v4M3 10h18",
    "M2 11 12 3 22 11M5 9v12h14V9M10 21v-8h4v8",
    "M3 4l6 4h6l6-4v13l-6 4H9l-6-4ZM8 12v2m8-2v2",
    "M4 10v11h16V10M2 10l3-7h14l3 7-5 2-5-2-5 2ZM10 21v-6h4v6",
  ];
  icons.splice(4, 0, "M5 3h14v13l-5 5H5ZM14 21v-5h5M8 8h8M8 12h5");
  Object.keys(pages).forEach((key, i) => {
    if (i === 0 || i === 4)
      el(q("nav"), "small", "", i ? "MON UNIVERS" : "ORGANISATION");
    let b = toggle(q("nav"), "", false, () => go(key));
    b.dataset.view = key;
    b.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="' +
      icons[i] +
      '"/></svg>' +
      [
        "Jour",
        "Projets",
        "Jira",
        "Agenda",
        "Notes",
        "Chambre",
        "Amis",
        "Boutique",
      ][i];
    b.setAttribute("aria-label", pages[key]);
  });
  function nav() {
    R.querySelectorAll("nav button").forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.view === view)),
    );
  }
  function close() {
    page = "home";
    tray.replaceChildren();
    tray.className = "tray";
  }
  function panel(name, id) {
    requestAnimationFrame(() => tray.scrollIntoView({ block: "start" }));
    close();
    page = id;
    tray.className = "tray panel";
    const top = el(tray, "div", "split");
    el(top, "h3", "", name);
    button(
      top,
      "pad",
      ["shop", "look"].includes(id) ? "Ma chambre →" : "Fermer ×",
      () => (["shop", "look"].includes(id) ? go("home") : close()),
    );
  }
  function go(k) {
    view = k;
    close();
    say("");
    nav();
    q("#short").hidden = k === "home";
    q("#heading").textContent = k === "home" ? "Pixel Vallée" : pages[k];
    q("#home").hidden = k !== "home";
    q("#work").hidden = ["home", "look", "shop"].includes(k);
    if (k === "home") {
      if (chosen >= 0 && !active().includes(objects[chosen])) chosen = -1;
      controls();
    }
    if (k === "shop") shop();
    if (k === "look") look();
    if (k === "projects") tab = 0;
    filter = 0;
    search = "";
    priorityFilter = 0;
    jiraProject = -2;
    day = week === monday ? today : week;
    if (!q("#work").hidden) board();
    refresh();
  }
  q("#decor").onclick = () => go("shop");
  function shop() {
    panel("Boutique & inventaire", "shop");
    el(
      tray,
      "small",
      "",
      "Les achats sont installés dans ta chambre. Retire-les ou replace-les gratuitement.",
    );
    const grid = el(tray, "div", "shop");
    products.forEach((name, i) => {
      let card = el(grid, "div", "product"),
        cv = el(card, "canvas");
      cv.width = 68;
      cv.height = 26;
      scene.context = cv.getContext("2d");
      ornament(i, 34, [12, 22, 23, 12][i]);
      scene.context = ctx;
      el(card, "b", "", name);
      const owned = state.owned[i],
        missing = prices[i] - state.money;
      let b = button(
        card,
        owned ? "pad" : "primary",
        owned
          ? state.on[i]
            ? "Retirer"
            : "Installer"
          : missing > 0
            ? "Manque " + missing + " pts"
            : "Acheter · " + prices[i] + " pts",
        () => {
          if (!toggleDecoration(state, i)) return;
          chosen = state.on[i] ? (i ? i + 6 : 10) : -1;
          say(
            name +
              (state.on[i] ? " · Dans la chambre" : " · Dans l’inventaire"),
          );
          refresh();
          shop();
        },
      );
      b.disabled = !owned && missing > 0;
      if (!owned && missing > 0) el(card, "small", "", prices[i] + " pts");
    });
  }
  function field(parent, label, value, tag = "input", choices = []) {
    let l = el(parent, "label", "field", label),
      f = el(l, tag);
    choices.forEach((x, i) => f.add(new Option(x, String(i))));
    f.value = String(value);
    return f;
  }
  function look() {
    panel("Choisir mon compagnon", "look");
    const grid = el(tray, "div", "critters");
    species.forEach((s, i) => {
      const b = button(grid, "pet", "", () => {
        state.kind = i;
        state.color = defaults[i];
        party = 12;
        look();
        refresh();
      });
      b.setAttribute("aria-pressed", String(state.kind === i));
      let cv = el(b, "canvas");
      cv.width = 52;
      cv.height = 44;
      el(b, "span", "", (state.kind === i ? "✓ " : "") + s);
    });
    const row = el(tray, "div", "row"),
      nm = field(row, "Prénom", state.name);
    nm.maxLength = 10;
    nm.oninput = () => {
      state.name = nm.value.trim() || "Pip";
      refresh();
    };
    const hue = field(row, "Couleur", state.color, "select", [
      "Lavande",
      "Menthe",
      "Abricot",
      "Rose",
      "Brume",
    ]);
    const hat = field(row, "Accessoire", state.hat, "select", [
      "Aucun",
      "Pousse",
      "Chapeau de mage",
      "Nœud rose",
    ]);
    hue.onchange = () => {
      state.color = +hue.value;
      refresh();
    };
    hat.onchange = () => {
      state.hat = +hat.value;
      refresh();
    };
    toggle(row, "Écharpe " + (state.scarf ? "✓" : ""), state.scarf, () => {
      state.scarf = !state.scarf;
      look();
      refresh();
    });
    frame();
  }
  function move(t, n) {
    if (t.jiraId) return;
    const old = state.joy;
    const outcome = moveMission(t, n, state);
    if (outcome === "unchanged") return;
    if (outcome === "rewarded") {
      party = 26;
      say(
        "✓ " +
          t.title +
          " · +20 pts · " +
          state.name +
          (old < 100
            ? " gagne 20 points de satisfaction !"
            : " est aux anges !"),
      );
    } else
      say(
        t.title +
          " · " +
          stages[n] +
          (t.paid ? " · Récompense déjà reçue" : ""),
      );
    refresh();
  }
  let week = monday;
  const dateOf = (n) => new Date(n * 86400000);
  const label = (n, opts = { day: "numeric", month: "short" }) =>
    dateOf(n).toLocaleDateString("fr-FR", { ...opts, timeZone: "UTC" });
  const span = () =>
    label(week) +
    " – " +
    label(week + 6, { day: "numeric", month: "short", year: "numeric" });
  const work = q("#work"),
    owners = ["Moi", "Lina", "Noé"],
    priorities = ["Haute", "Normale", "Basse"];
  let tab = 0,
    search = "",
    jiraProject = -2,
    day = 0,
    priorityFilter = 0,
    current = 0,
    archived = false,
    compact = window.innerWidth <= 720;
  function sel(root, label, options, value, fn) {
    const s = el(root, "select");
    s.setAttribute("aria-label", label);
    options.forEach(([v, l]) => s.add(new Option(l, String(v))));
    s.value = String(value);
    s.onchange = () => fn(+s.value);
    return s;
  }
  const opts = (xs) => xs.map((x, i) => [i, x]);
  function projectSelector(p) {
    sel(p, "Projet", opts(projects), project, (i) => {
      project = i;
      current = -1;
      archived = false;
      resetFilters();
      close();
      say("");
      board();
    });
  }
  function resetFilters() {
    filter = 0;
    search = "";
    priorityFilter = 0;
    jiraProject = -2;
  }
  function cover(title, sub, p, list) {
    const zone = el(work, "div", "cover"),
      cv = el(zone, "canvas");
    cv.width = 440;
    cv.height = 85;
    const old = theme;
    theme = [0, 2, 1][p % 3];
    scene.seed = 52;
    scene.context = cv.getContext("2d");
    let g = scene.context.createLinearGradient(0, 0, 0, 85);
    g.addColorStop(0, pick("#688dbc", "#201444", "#69259d"));
    g.addColorStop(0.68, pick("#ffd98d", "#db779f", "#ff81ad"));
    g.addColorStop(1, pick("#799a7e", "#905ab8", "#ffac61"));
    r(0, 0, 440, 85, g);
    for (let j = 0; j < 90; j++) {
      const x = random(440),
        y = random(55);
      if (j % 12) r(x, y, 1, 1, "#fffae6");
      else star(x, y);
    }
    oval(281, 32, 20, 20, "#fff1c1");
    if (theme === 1) oval(289, 25, 18, 18, "#8e4ba2");
    for (let j = 0; j < 16; j++) {
      let x = random(430),
        y = random(40) + 10;
      r(x, y, random(50) + 6, 2, "#ffe3d073");
      r(x + 6, y - 2, 15, 2, "#ffc4c360");
    }
    for (let x = 0; x < 440; x++) {
      let y =
        Math.round(50 + 7 * Math.sin(x / 12) + 8 * Math.cos(x / 27)) +
        random(3);
      r(x, y, 1, 85 - y, pick("#648883", "#6c3e87", "#813480"));
    }
    if (theme === 0) {
      for (let j = 0; j < 44; j++)
        tree(random(440), 85 + random(15), 23 + random(41));
      for (let j = 0; j < 10; j++)
        bush(390 + random(68), random(72), 14, j % 3 ? 0 : 1);
    } else
      for (let j = 0; j < 29; j++)
        city(j * 16, 31 + random(41), 17, 51, !!(j % 2));
    scene.context = ctx;
    theme = old;
    const txt = el(zone, "div");
    el(txt, "span", "", sub);
    el(txt, "strong", "", title);
    if (list) {
      const done = list.filter((t) => t.status === 2).length,
        m = el(zone, "div", "meterP", done + " / " + list.length + " terminés");
      el(el(m, "div"), "i").style.width =
        (list.length ? (100 * done) / list.length : 0) + "%";
    }
  }
  function board() {
    work.replaceChildren();
    const mine = tasks.filter((t) => !t.inactive && t.project === project);
    if (view === "projects" || view === "notes") {
      const row = el(work, "div", "split space"),
        left = el(row, "div", "row");
      projectSelector(left);
      button(left, "pad", "＋ Projet", newProject);
      if (view === "projects") {
        button(left, "pad", "Modifier", () => projectEdit());
        button(row, "primary pink", "＋ Mission", () => editor());
        cover(projects[project], goals[project] || "Mon projet", project, mine);
        const bar = el(work, "div", "split ribbon"),
          nav = el(bar, "div", "row");
        [
          "Tableau",
          "Notes · " +
            notes.filter((n) => !n.archived && n.project === project).length,
          "Agenda",
        ].forEach((name, i) =>
          toggle(nav, name, tab === i, () => {
            tab = i;
            close();
            say("");
            board();
          }),
        );
        if (tab === 0) button(bar, "pad", "Associer un ticket Jira", link);
        if (tab === 1) button(bar, "primary", "＋ Note", () => noteEdit());
        if (tab === 2)
          button(bar, "primary", "＋ Réunion", () => meetingEdit());
        if (tab === 0) kanban(mine);
        if (tab === 1) notebook();
        if (tab === 2) calendar(true);
      } else {
        button(row, "primary pink", "＋ Note", () => noteEdit());
        notebook();
      }
    } else if (view === "jira") {
      cover(
        "Tickets Jira",
        "Jira Cloud · lecture seule",
        1,
        tasks.filter((t) => !t.inactive && t.key),
      );
      kanban(tasks.filter((t) => !t.inactive && t.key));
    } else if (view === "calendar") {
      const head = el(work, "div", "split space");
      el(head, "h3", "", span());
      button(head, "primary pink", "＋ Réunion", () => meetingEdit());
      syncButton(head, "teams");
      calendar(false);
    } else {
      const open = tasks.filter(
        (t) =>
          !t.inactive &&
          t.status !== 2 &&
          t.project >= 0 &&
          ((t.due != null && t.due <= today) ||
            slots.some((s) => s.task === t && s.day === today)),
      );
      cover(
        label(today, { weekday: "long", day: "numeric", month: "long" }),
        "Mes priorités",
        2,
      );
      const row = el(work, "div", "split space");
      el(row, "h3", "", "À faire aujourd’hui");
      button(row, "primary pink", "＋ Mission", () => editor());
      const list = el(work, "div", "blank");
      if (!open.length)
        el(list, "p", "", "Tout est terminé pour aujourd’hui !");
      open.forEach((t) => {
        const line = el(list, "div", "row line");
        const b = button(line, "details", t.title, () => editor(t));
        el(b, "small", "", (t.key || "Mission") + " · " + projects[t.project]);
        if (!t.jiraId)
          button(line, "pad", t.paid ? "Terminer" : "✓ +20 pts", () => {
            move(t, 2);
            board();
          });
      });
      const a = el(work, "div", "split space");
      el(a, "h3", "", "Réunions");
      button(a, "pad", "Voir la semaine →", () => go("calendar"));
      meetings
        .filter((e) => !e.inactive && e.day === today)
        .sort((a, b) => a.hour - b.hour)
        .forEach(meetingRow);
    }
  }
  function syncButton(parent, kind) {
    const name =
      kind === "jira" ? "Actualiser Jira" : "Actualiser Teams · semaine";
    button(parent, "primary pink", name, async () => {
      if (tray.querySelector("form")) {
        say("Enregistre ou ferme le formulaire avant de synchroniser.");
        return;
      }
      say("Synchronisation…");
      const message = await pull(kind, week);
      close();
      board();
      say(message);
    });
  }
  function kanban(all) {
    const bar = el(work, "div", "row space"),
      global = view === "jira";
    if (global)
      sel(
        bar,
        "Projet Jira",
        [[-2, "Tous les projets"], [-1, "Sans projet"], ...opts(projects)],
        jiraProject,
        (i) => {
          jiraProject = i;
          draw();
        },
      );
    else
      sel(bar, "Type", opts(["Tout", "Jira", "Missions"]), filter, (i) => {
        filter = i;
        draw();
      });
    sel(
      bar,
      "Priorité",
      opts(["Toutes les priorités", ...priorities]),
      priorityFilter,
      (i) => {
        priorityFilter = i;
        draw();
      },
    );
    const input = el(bar, "input");
    input.type = "search";
    input.placeholder = "Titre ou clé Jira";
    input.setAttribute("aria-label", "Rechercher un ticket");
    input.value = search;
    input.oninput = () => {
      search = input.value;
      draw();
    };
    if (global) syncButton(bar, "jira");
    const grid = el(work, "div", "board");
    function draw() {
      grid.replaceChildren();
      const list = all.filter(
        (t) =>
          (!filter || (filter === 1 ? !!t.key : !t.key)) &&
          (!global || jiraProject === -2 || jiraProject === t.project) &&
          (!priorityFilter || priorityFilter === t.priority + 1) &&
          (t.key + " " + t.title).toLowerCase().includes(search.toLowerCase()),
      );
      stages.forEach((name, i) => {
        const col = el(grid, "div", "column"),
          set = list.filter((t) => t.status === i),
          head = el(col, "strong");
        el(head, "i", "dot").style.background = [
          "#f25498",
          "#d08c12",
          "#1ca577",
        ][i];
        el(head, "span", "", name + " · " + set.length);
        col.ondragover = (e) => {
          if (drag) {
            e.preventDefault();
            col.classList.add("over");
          }
        };
        col.ondragleave = () => col.classList.remove("over");
        col.ondrop = (e) => {
          e.preventDefault();
          if (drag) {
            move(drag, i);
            drag = null;
            close();
            board();
          }
        };
        if (!set.length) el(col, "small", "empty", "Déposer ici");
        set.forEach((t) => {
          const card = el(col, "article", "ticket");
          card.draggable = !t.jiraId;
          card.ondragstart = (e) => {
            drag = t;
            e.dataTransfer.setData("text/plain", t.key || "Mission");
          };
          card.ondragend = () => {
            drag = null;
            R.querySelectorAll(".over").forEach((x) =>
              x.classList.remove("over"),
            );
          };
          const top = el(card, "div", "split");
          el(
            top,
            "span",
            t.key ? "tag jira" : "tag",
            t.key ? "◆ " + t.key : "✦ Mission",
          );
          el(top, "small", "", ["↑ Haute", "→ Normale", "↓ Basse"][t.priority]);
          const open = button(card, "title", "", () => editor(t));
          el(open, i === 2 ? "s" : "span", "", t.title);
          const meta = el(card, "div", "row");
          el(
            meta,
            "small",
            "",
            global
              ? projects[t.project] || "Sans projet"
              : t.due == null
                ? "Sans échéance"
                : label(t.due),
          );
          const linked = notes.filter((n) => n.ticket === t && !n.archived);
          if (linked.length)
            button(meta, "smallnote", "✎ " + linked.length, () =>
              openNote(linked[0]),
            );
          else if (t.images.length)
            el(meta, "small", "", t.images.length + " img");
          const bottom = el(card, "div", "split foot");
          const who = el(
            bottom,
            "span",
            "avatar",
            (t.assignee || owners[t.owner]).slice(0, 2),
          );
          who.setAttribute("aria-label", t.assignee || owners[t.owner]);
          if (t.jiraId) el(bottom, "small", "", t.assignee);
          else
            button(
              bottom,
              "step",
              ["Démarrer →", "Terminer ✓", "↶ Rouvrir"][i],
              () => {
                move(t, [1, 2, 1][i]);
                close();
                board();
              },
            );
        });
      });
    }
    draw();
  }
  function editor(t = null, source = null) {
    panel(
      t?.key ? "Jira · " + t.key : t ? "Mission" : "Nouvelle mission",
      "edit",
    );
    const f = el(tray, "form"),
      title = field(f, "Titre", t?.title || source?.title || "");
    title.required = true;
    title.maxLength = 110;
    const row = el(f, "div", "row"),
      p = field(
        row,
        "Projet",
        t?.project === -1
          ? projects.length
          : (t?.project ??
              source?.project ??
              (view === "jira" && jiraProject >= 0 ? jiraProject : project)),
        "select",
        [...projects, ...(t?.key ? ["Sans projet"] : [])],
      ),
      s = field(row, "Statut", t?.status || 0, "select", stages);
    let row2 = el(f, "div", "row"),
      pr = field(row2, "Priorité", t?.priority ?? 1, "select", priorities),
      ow = field(row2, "Responsable", t?.owner ?? 0, "select", owners),
      due = field(
        row2,
        "Échéance",
        dateOf(t?.due ?? today)
          .toISOString()
          .slice(0, 10),
      );
    due.type = "date";
    due.required = true;
    if (t?.jiraId) {
      for (const input of [title, s, pr, ow, due]) input.disabled = true;
      if (t.due === null) due.value = "";
      ow.replaceChildren(new Option(t.assignee, "0"));
      el(
        f,
        "small",
        "",
        "Jira · Seuls le projet, les notes, les images et le créneau sont locaux.",
      );
    }
    let note = field(
      f,
      "Description",
      t?.note ?? source?.body ?? "",
      "textarea",
    );
    note.rows = 3;
    const plan = field(f, "Créneau de travail", 0, "select", ["Non planifié"]);
    const free = available(t);
    free.forEach((z, i) => plan.add(new Option(stamp(z), String(i + 1))));
    const old = slots.find((a) => a.task === t);
    if (old) plan.value = String(1 + free.findIndex((z) => same(z, old)));
    const imgs = files(f, t?.images || source?.images, say);
    if (t) {
      let links = el(tray, "div", "row space");
      notes
        .filter((n) => !n.archived && (n.ticket === t || n === t.source))
        .forEach((n) =>
          button(links, "pad", "✎ " + n.title, () => openNote(n)),
        );
      if (t.project >= 0)
        button(links, "pad", "＋ Note liée", () => noteEdit(null, null, t));
    }
    f.onsubmit = (e) => {
      e.preventDefault();
      if (!title.value.trim()) return;
      const obj = planner.saveMission(t, {
        source,

        time: free[+plan.value - 1],
        fields: {
          title: title.value.trim(),
          project: +p.value === projects.length ? -1 : +p.value,
          note: note.value,
          images: imgs,
          priority: +pr.value,
          owner: +ow.value,
          due: t?.jiraId ? t.due : due.valueAsNumber / 86400000,
        },
      });
      if (obj.project >= 0 && view === "projects" && tab === 0)
        project = obj.project;
      resetFilters();
      close();
      say("Enregistré · " + obj.title);
      move(obj, +s.value);
      board();
    };
  }
  function projectEdit() {
    panel("Modifier le projet", "project");
    const f = el(tray, "form"),
      name = field(f, "Nom", projects[project]),
      goal = field(f, "Objectif", goals[project] || "");
    name.required = true;
    name.maxLength = 45;
    goal.maxLength = 90;
    el(f, "button", "primary", "Enregistrer").type = "submit";
    f.onsubmit = (e) => {
      e.preventDefault();
      if (!name.value.trim()) return;
      projects[project] = name.value.trim();
      goals[project] = goal.value.trim();
      close();
      board();
    };
  }
  function newProject() {
    panel("Créer un projet", "project");
    const f = el(tray, "form", "row"),
      name = field(f, "Nom du projet", "");
    name.maxLength = 40;
    name.required = true;
    el(f, "button", "primary", "Créer").type = "submit";
    f.onsubmit = (e) => {
      e.preventDefault();
      const n = name.value.trim();
      if (!n) return;
      if (projects.some((x) => x.toLowerCase() === n.toLowerCase())) {
        say("Ce projet existe déjà.");
        return;
      }
      projects.push(n);
      goals.push("");
      project = projects.length - 1;
      tab = 0;
      resetFilters();
      close();
      board();
      say("Projet créé. Ajoute une mission ou associe un ticket Jira.");
    };
  }
  function link() {
    panel("Associer à " + projects[project], "link");
    el(
      tray,
      "small",
      "",
      "Tickets Jira importés. Chaque ticket appartient à un seul projet dans cette version.",
    );
    const options = tasks.filter(
      (t) => !t.inactive && t.key && t.project !== project,
    );
    if (!options.length)
      el(tray, "p", "", "Tous les tickets sont déjà associés.");
    options
      .sort((a, b) => a.project - b.project)
      .forEach((t) => {
        let line = el(tray, "div", "split");
        line.style.marginTop = "12px";
        el(line, "b", "", t.key + " · " + t.title);
        button(
          line,
          "pad",
          t.project < 0 ? "Associer" : "Déplacer depuis " + projects[t.project],
          () => {
            t.project = project;
            resetFilters();
            close();
            say(t.key + " associé à " + projects[project]);
            board();
          },
        );
      });
  }
  function openNote(n) {
    project = n.project;
    current = notes.indexOf(n);
    archived = !!n.archived;
    go("notes");
  }
  function notebook() {
    const shelf = el(work, "div", "row space");
    ["Notes actives", "Archives"].forEach((label, i) =>
      toggle(shelf, label, !!i === archived, () => {
        archived = !!i;
        current = -1;
        board();
      }),
    );
    const list = notes
      .filter((n) => n.project === project && !!n.archived === archived)
      .sort((a, b) => Number(!!b.pin) - Number(!!a.pin));
    if (!list.length) {
      el(
        work,
        "div",
        "blank",
        archived
          ? "Aucune note archivée."
          : "Ajoute une première note à ce projet.",
      );
      return;
    }
    let n = list.includes(notes[current]) ? notes[current] : list[0];
    current = notes.indexOf(n);
    const book = el(work, "div", "notebook"),
      index = el(book, "div", "paperlist"),
      sheet = el(book, "div", "blank");
    list.forEach((item) => {
      const b = button(index, "", (item.pin ? "★ " : "") + item.title, () => {
        current = notes.indexOf(item);
        close();
        board();
      });
      b.setAttribute("aria-pressed", String(item === n));
      el(
        b,
        "small",
        "",
        item.event
          ? item.event.teamsId
            ? "Réunion Teams"
            : "Réunion locale"
          : item.ticket?.key || "Note de projet",
      );
    });
    let top = el(sheet, "div", "split");
    el(top, "h3", "", n.title);
    if (!archived) button(top, "primary", "Modifier", () => noteEdit(n));
    let links = el(sheet, "div", "row space");
    if (n.event)
      button(
        links,
        "pad",
        (n.event.teamsId ? "Teams · " : "Réunion · ") + n.event.title,
        () => meetingEdit(n.event),
      );
    if (n.ticket)
      button(links, "pad", n.ticket.key || n.ticket.title, () =>
        editor(n.ticket),
      );
    el(sheet, "div", "copy", n.body);
    n.images.forEach((src) => {
      let img = el(sheet, "img", "sheetpic");
      img.src = src;
      img.alt = n.title;
    });
    tasks
      .filter((t) => t.source === n)
      .forEach((t) =>
        button(
          el(sheet, "div", "row space"),
          "pad",
          (t.status === 2 ? "✓ " : "↗ ") + t.title + " · " + stages[t.status],
          () => editor(t),
        ),
      );
    let actions = el(sheet, "div", "row space");
    if (!archived) {
      button(actions, "primary pink", "＋ Créer une mission", () =>
        editor(null, n),
      );
      button(actions, "pad", n.pin ? "Désépingler" : "Épingler", () => {
        n.pin = !n.pin;
        board();
      });
    }
    button(actions, "pad", archived ? "Restaurer" : "Archiver", () => {
      n.archived = !archived;
      archived = false;
      board();
    });
  }
  function noteEdit(n = null, event = null, ticket = null) {
    let pid = n?.project ?? event?.project ?? ticket?.project ?? project;
    panel("Note · " + projects[pid], "edit");
    const f = el(tray, "form"),
      title = field(
        f,
        "Titre",
        n?.title ?? event?.title ?? ticket?.title ?? "",
      );
    title.required = true;
    title.maxLength = 110;
    let body = field(f, "Contenu", n?.body ?? event?.body ?? "", "textarea");
    body.rows = 6;
    body.placeholder = "Décisions, questions, liens, prochaines étapes…";
    let row = el(f, "div", "row"),
      events = meetings.filter((e) => e.project === pid || e === n?.event),
      tickets = tasks.filter((t) => t.project === pid || t === n?.ticket);
    let ev = field(
      row,
      "Réunion",
      events.indexOf(n?.event || event) + 1,
      "select",
      ["Aucune", ...events.map((e) => e.title)],
    );
    let tk = field(
      row,
      "Ticket ou mission",
      tickets.indexOf(n?.ticket || ticket) + 1,
      "select",
      ["Aucun", ...tickets.map((t) => (t.key ? t.key + " · " : "") + t.title)],
    );
    const images = files(f, n?.images, say);
    f.onsubmit = (e) => {
      e.preventDefault();
      if (!title.value.trim()) return;
      const obj = planner.saveNote(n, {
        project: pid,
        title: title.value.trim(),
        body: body.value,
        images,
        event: events[+ev.value - 1],
        ticket: tickets[+tk.value - 1],
      });
      openNote(obj);
      say("Note enregistrée dans " + projects[pid]);
    };
  }
  function stamp(a) {
    if (a.teamsId) {
      const fmt = (h, m) =>
        String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
      return (
        label(a.day) +
        " · " +
        fmt(a.hour, a.minute) +
        " – " +
        (a.endDay !== a.day ? label(a.endDay) + " " : "") +
        fmt(a.endHour, a.endMinute)
      );
    }
    return label(a.day) + " · " + a.hour + " h – " + (a.hour + 1) + " h";
  }
  const available = (task, event) =>
    availableSlots({ meetings, slots, week }, task, event);
  function meetingRow(m) {
    const line = el(work, "div", "split blank space");
    button(line, "details", stamp(m) + " · " + m.title, () => meetingEdit(m));
    button(line, "pad", "＋ Note", () => noteEdit(null, m));
  }
  function meetingEdit(m = null, when = null) {
    panel(
      m?.teamsId
        ? "Microsoft Teams"
        : m
          ? "Réunion locale"
          : "Nouvelle réunion locale",
      "edit",
    );
    if (m?.teamsId) {
      el(tray, "h3", "", m.title);
      el(
        tray,
        "p",
        "",
        stamp(m) + (m.inactive ? " · Retirée du calendrier" : ""),
      );
      const select = field(tray, "Projet local", m.project, "select", projects);
      select.onchange = () => {
        m.project = +select.value;
        board();
      };
      button(tray, "primary", "＋ Prendre des notes", () => noteEdit(null, m));
      notes
        .filter((n) => n.event === m && !n.archived)
        .forEach((n) => button(tray, "pad", "✎ " + n.title, () => openNote(n)));
      return;
    }
    const f = el(tray, "form"),
      title = field(f, "Objet", m?.title || "");
    title.required = true;
    title.maxLength = 80;
    const row = el(f, "div", "row"),
      p = field(row, "Projet", m?.project ?? project, "select", projects),
      free = available(null, m);
    if (!free.length) {
      el(f, "p", "", "Aucun créneau disponible cette semaine.");
      return;
    }
    const slot = field(
      row,
      "Créneau",
      Math.max(
        0,
        free.findIndex((s) => (m || when) && same(s, m || when)),
      ),
      "select",
      free.map(stamp),
    );
    const people = field(f, "Participants", m?.people || ""),
      body = field(f, "Ordre du jour", m?.body || "", "textarea");
    body.rows = 3;
    const controls = el(f, "div", "row");
    el(controls, "button", "primary", "Enregistrer").type = "submit";
    if (m) {
      button(controls, "pad", "＋ Prendre des notes", () => noteEdit(null, m));
      notes
        .filter((n) => n.event === m && !n.archived)
        .forEach((n) =>
          button(controls, "pad", "✎ " + n.title, () => openNote(n)),
        );
    }
    f.onsubmit = (e) => {
      e.preventDefault();
      if (!title.value.trim()) return;
      const obj = planner.saveMeeting(m, free[+slot.value], {
        title: title.value.trim(),
        project: +p.value,
        people: people.value,
        body: body.value,
      });
      day = obj.day;
      close();
      say("Réunion locale enregistrée · " + stamp(obj));
      board();
    };
  }
  function planAt(when, scoped) {
    panel(stamp(when), "edit");
    const list = tasks.filter(
      (t) =>
        !t.inactive &&
        t.status !== 2 &&
        t.project >= 0 &&
        (scoped
          ? t.project === project
          : jiraProject < 0 || t.project === jiraProject) &&
        !slots.some((s) => s.task === t),
    );
    let row = el(tray, "div", "row space");
    if (list.length) {
      const t = field(
        row,
        "Mission ou ticket",
        0,
        "select",
        list.map((t) => t.title),
      );
      button(row, "primary", "Planifier", () => {
        slots.push({ ...when, task: list[+t.value] });
        close();
        board();
      });
    } else el(row, "span", "", "Aucune mission disponible.");
    button(row, "pad", "＋ Réunion locale", () => meetingEdit(null, when));
  }
  function calendar(scoped) {
    const row = el(work, "div", "split space"),
      legend = el(row, "div", "row");
    el(legend, "span", "tag jira", "Réunions");
    el(legend, "span", "tag", "Travail planifié");
    if (scoped) el(row, "small", "", span() + " · " + projects[project]);
    else
      sel(
        row,
        "Filtrer par projet",
        [[-2, "Tous les projets"], ...opts(projects)],
        jiraProject,
        (i) => {
          jiraProject = i;
          board();
        },
      );
    const dates = Array.from({ length: 7 }, (_, i) => week + i);
    const arrows = el(row, "div", "row");
    for (const [name, n] of [
      ["←", -7],
      ["Cette semaine", 0],
      ["→", 7],
    ])
      button(arrows, "pad", name, () => {
        week = n ? week + n : monday;
        day = n ? week : today;
        close();
        board();
      });
    if (compact)
      sel(
        row,
        "Jour",
        dates.map((d) => [d, label(d)]),
        day,
        (i) => {
          day = i;
          board();
        },
      );
    const remote = meetings.filter(
      (m) =>
        m.teamsId &&
        !m.inactive &&
        dates.includes(m.day) &&
        (scoped
          ? m.project === project
          : jiraProject === -2 || jiraProject === m.project),
    );
    if (remote.length) {
      el(work, "h3", "space", "Microsoft Teams · " + remote.length);
      remote
        .sort((a, b) => a.day - b.day || a.hour - b.hour || a.minute - b.minute)
        .forEach(meetingRow);
    }
    const grid = el(work, "div", "calendar"),
      cols = compact ? [day] : dates,
      filterId = scoped ? project : jiraProject;
    el(grid, "div");
    cols.forEach((d) =>
      el(grid, "strong", "day", label(d, { weekday: "short", day: "numeric" })),
    );
    for (let h = 9; h < 18; h++) {
      el(grid, "time", "", h + " h");
      cols.forEach((d) => {
        let when = { day: d, hour: h },
          m = meetings.find((m) => !m.teamsId && same(m, when)),
          slot = slots.find((s) => same(s, when)),
          b;
        if (m || slot) {
          if (filterId !== -2 && (m || slot.task).project !== filterId) {
            b = button(grid, "free", "Occupé", () => {});
            b.disabled = true;
            b.style.fontSize = "11px";
          } else if (m) {
            b = button(grid, "teams", m.title, () => meetingEdit(m));
            const num = notes.filter(
              (n) => n.event === m && !n.archived,
            ).length;
            el(
              b,
              "small",
              "",
              num ? "✎ " + num + " note" + (num > 1 ? "s" : "") : "Réunion",
            );
          } else {
            b = button(
              grid,
              "focus",
              (slot.task.status === 2 ? "✓ " : "") + slot.task.title,
              () => editor(slot.task),
            );
            el(b, "small", "", slot.task.key || "Mission");
            b.draggable = true;
            b.ondragstart = (e) => {
              drag = slot;
              e.dataTransfer.setData("text/plain", "Créneau");
            };
            b.ondragend = () => {
              drag = null;
            };
          }
        } else {
          const call = meetings.find((m) => m.teamsId && occupied(m, when));
          if (call) {
            const visible = filterId === -2 || call.project === filterId;
            b = button(grid, "teams", visible ? call.title : "Occupé", () =>
              meetingEdit(call),
            );
            b.disabled = !visible;
            if (visible) el(b, "small", "", stamp(call));
            return;
          }
          b = button(grid, "free", "＋", () => planAt(when, scoped));
          b.setAttribute("aria-label", "Planifier · " + stamp(when));
          b.ondragover = (e) => {
            if (slots.includes(drag)) e.preventDefault();
          };
          b.ondrop = (e) => {
            e.preventDefault();
            if (slots.includes(drag)) {
              Object.assign(drag, when);
              drag = null;
              close();
              board();
            }
          };
        }
      });
    }
    el(
      work,
      "small",
      "",
      "Clique sur une réunion pour prendre des notes ou sur un créneau libre pour y placer une mission.",
    );
  }
  if (globalThis.ResizeObserver)
    new ResizeObserver(() => {
      const on = R.clientWidth <= 720;
      if (compact !== on) {
        compact = on;
        if (view === "calendar" || (view === "projects" && tab === 2)) board();
      }
    }).observe(R);
  function pause() {
    q("#pause").textContent = paused ? "▷ Animer" : "Ⅱ Pause";
  }
  q("#pause").onclick = () => {
    paused = !paused;
    pause();
  };

  const pull = await sync(
    R,
    () => ({
      projects,
      goals,
      tasks,
      meetings,
      notes,
      slots,
      state: { ...state, layouts: rooms.map(layout) },
      objects: rooms[0].slice(0, 10),
      favorite,
      project,
      paused,
    }),
    (saved) => {
      for (const [key, list] of Object.entries({
        projects,
        goals,
        tasks,
        meetings,
        notes,
        slots,
      }))
        list.splice(0, list.length, ...saved[key]);
      state = saved.state;
      rooms = createRooms(saved.objects, state.layouts, true);
      objects = rooms[theme];
      project = saved.project;
      favorite = saved.favorite;
      paused = saved.paused;
    },
  );
  previewsWorld();
  updateTools();
  pause();
  go("projects");
  choose(favorite < 0 ? 0 : favorite);
  let last = 0;
  function animate(now) {
    if (!R.isConnected) return;
    if (!paused && now - last > 54) {
      tick++;
      if (party > 0) party--;
      last = now;
      if (view === "home") stepPet();
      frame();
    }
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
})();
