import { sync } from "./client.js";

(async () => {
  const R = document.getElementById("pixelProjets"),
    q = (s) => R.querySelector(s),
    ctx = q("#iso").getContext("2d");
  let C = ctx;
  const dark = "#39284d",
    wood = "#955061",
    light = "#ed9969",
    cream = "#ffedb5",
    shade = "#603960";
  function r(x, y, w, h, f) {
    C.fillStyle = f;
    C.fillRect(Math.floor(x), Math.floor(y), w, h);
  }
  function box(x, y, w, h, f, edge = dark) {
    r(x, y, w, h, edge);
    r(x + 1, y + 1, w - 2, h - 2, f);
  }
  function oval(x, y, w, h, f) {
    for (let j = -h; j <= h; j++) {
      let v = Math.round(w * Math.sqrt(1 - (j * j) / (h * h)));
      r(x - v, y + j, 2 * v + 1, 1, f);
    }
  }
  function star(x, y, f = cream) {
    r(x - 2, y, 5, 1, f);
    r(x, y - 2, 1, 5, f);
  }
  let seed = 5;
  function random(max) {
    seed = (seed * 16807) % 2147483647;
    return seed % max;
  }
  function plant(x, y) {
    box(x - 5, y - 7, 11, 8, "#da7258");
    r(x - 6, y - 7, 13, 2, "#ffb573");
    for (let i = -1; i <= 1; i++) {
      r(x + i * 2, y - 14, 1, 7, "#336361");
      oval(x + i * 4, y - 15 + Math.abs(i) * 3, 3, 4, "#2d6360");
      oval(x + i * 4, y - 16 + Math.abs(i) * 3, 2, 3, "#5fbc76");
      r(x + i * 4 - 1, y - 17 + Math.abs(i) * 3, 1, 3, "#c2e474");
    }
  }
  function books(x, y, n) {
    for (let i = 0; i < n; i++) {
      let h = 9 + ((i * 7) % 6);
      box(
        x + 4 * i,
        y - h,
        5,
        h,
        ["#9a82e0", "#61b6af", "#ee796e", "#ffbd5b"][i % 4],
      );
      r(x + 4 * i + 1, y - h + 2, 3, 1, cream);
    }
  }
  function ornament(i, x, y) {
    if (i === 0) {
      for (let j = 0; j < 7; j++) {
        let xx = x - 30 + j * 10,
          yy = y - 6 + Math.round(5 * Math.sin((j * Math.PI) / 6));
        if (j < 6) r(xx, yy, 10, 1, shade);
        r(xx, yy, 1, 3, dark);
        oval(xx, yy + 4, 3, 3, "#ffb75a");
        star(xx, yy + 4, "#fff8b6");
      }
    }
    if (i === 1) {
      box(x - 13, y - 17, 27, 18, "#70dbce");
      r(x - 12, y - 11, 25, 9, "#5796cd");
      r(x - 12, y - 3, 25, 2, "#eabb77");
      r(x - 9, y - 7, 2, 5, "#488c61");
      r(x + 6, y - 9, 2, 7, "#437e67");
      oval(x, y - 9, 3, 2, "#ff9b55");
      r(x - 4, y - 10, 2, 3, "#ffb355");
      r(x + 2, y - 10, 1, 1, dark);
      r(x - 13, y - 17, 27, 2, dark);
      r(x - 10, y - 14, 1, 5, "#c2fff5");
    }
    if (i === 2) {
      oval(x, y - 2, 8, 2, dark);
      box(x - 4, y - 13, 9, 12, "#ffdfa1");
      oval(x, y - 13, 10, 7, dark);
      oval(x, y - 13, 9, 6, "#ed5f6b");
      for (let dx of [-5, 0, 5])
        oval(x + dx, y - 15 + Math.abs(dx) / 2, 1, 1, cream);
    }
    if (i === 3) {
      for (let j = 0; j < 3; j++) {
        oval(x + j * 8 - 8, y + Math.abs(j - 1) * 2, 9, 5, "#ca92d7");
        oval(x + j * 8 - 8, y + Math.abs(j - 1) * 2 - 1, 8, 4, "#fff0dd");
      }
      r(x - 6, y, 2, 2, dark);
      r(x + 5, y, 2, 2, dark);
      r(x - 1, y + 2, 3, 1, wood);
    }
  }
  const colors = [
    ["#b28aef", "#825bbc"],
    ["#80e2cb", "#40a49b"],
    ["#ffae79", "#c66560"],
    ["#fba3cc", "#bb679b"],
  ];
  const projects = ["Refonte web", "Application mobile", "Maison"],
    stages = ["À faire", "En cours", "Terminé"],
    products = [
      "Guirlande solaire",
      "Aquarium",
      "Lampe champignon",
      "Coussin nuage",
    ],
    prices = [60, 100, 80, 40];
  let state = {
    name: "Pip",
    color: 0,
    hat: 1,
    scarf: true,
    on: [false, false, false, false],
    owned: [false, false, false, false],
    money: 100,
    joy: 60,
  };
  let tasks = [
    [
      "WEB-42",
      "Corriger le menu mobile",
      0,
      0,
      "Tester la navigation sur petit écran.",
    ],
    [
      "",
      "Préparer la démo client",
      0,
      0,
      "Prévoir les captures avant et après.",
    ],
    [
      "WEB-38",
      "Intégrer la page d’accueil",
      0,
      1,
      "Vérifier le rendu des cartes.",
    ],
    ["", "Choisir les illustrations", 0, 1, ""],
    ["WEB-31", "Revoir les contrastes", 0, 2, ""],
    ["", "Valider la palette", 0, 2, ""],
    ["APP-12", "Tester les notifications", 1, 0, ""],
    ["", "Esquisser le profil", 1, 1, ""],
    ["", "Ranger le bureau", 2, 0, ""],
    ["", "Choisir une plante", 2, 1, ""],
    ["WEB-49", "Optimiser les images", -1, 0, ""],
    ["APP-21", "Revoir le formulaire", -1, 1, ""],
  ].map(([key, title, project, status, note]) => ({
    key,
    title,
    project,
    status,
    note,
    images: [],
    paid: status === 2,
  }));
  let project = 0,
    filter = 0,
    page = "home",
    drag = null;
  const happy = () => state.joy;
  const tray = q(".tray");
  function el(parent, tag, cls = "", str = "") {
    const e = document.createElement(tag);
    e.className = cls;
    e.textContent = str;
    parent.append(e);
    return e;
  }
  function button(parent, cls, str, fn) {
    const b = el(parent, "button", cls, str);
    b.type = "button";
    b.onclick = fn;
    return b;
  }
  function toggle(parent, text, active, fn) {
    const b = button(parent, "toggle", text, fn);
    b.setAttribute("aria-pressed", String(active));
    return b;
  }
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
  const tones = [
    ["#b193fa", "#7753b5"],
    ["#80e3bf", "#389b92"],
    ["#ffac61", "#c4564d"],
    ["#ff9fc6", "#c2548a"],
    ["#98b7e5", "#4a5488"],
  ];
  Object.assign(state, { kind: 0, color: 1, hat: 0, scarf: true });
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
  const P = (x, y, z = 0) => [176 + x - y, 68 + (x + y) / 2 - z];
  function poly(pts, color) {
    const ys = pts.map((p) => p[1]);
    for (let j = Math.ceil(Math.min(...ys)); j < Math.max(...ys); j++) {
      let l = Infinity,
        h = -Infinity;
      for (let k = 0; k < pts.length; k++) {
        let a = pts[k],
          b = pts[(k + 1) % pts.length];
        if (a[1] <= j != b[1] <= j) {
          let x = a[0] + ((b[0] - a[0]) * (j - a[1])) / (b[1] - a[1]);
          l = Math.min(l, x);
          h = Math.max(h, x);
        }
      }
      if (h >= l)
        r(Math.floor(l), j, Math.ceil(h) - Math.floor(l) + 1, 1, color);
    }
  }
  let oak = ["#ffc07f", "#bf6959", "#864461"],
    lilac = ["#b39aea", "#8570cd", "#5e4796"],
    white = ["#fff2cd", "#f4be99", "#cf8490"];
  function cube(x, y, z, w, d, h, p = oak) {
    const a = P(x, y, z + h),
      b = P(x + w, y, z + h),
      c = P(x + w, y + d, z + h),
      e = P(x, y + d, z + h);
    if (h) poly([e, c, P(x + w, y + d, z), P(x, y + d, z)], p[1]);
    if (h) poly([b, c, P(x + w, y + d, z), P(x + w, y, z)], p[2]);
    poly([a, b, c, e], p[0]);
  }
  function wall(dir, x, z, w, h, color) {
    let u = 176 + dir * x,
      v = 68 + x / 2 - z;
    poly(
      [
        [u, v],
        [u + w * dir, v + w / 2],
        [u + w * dir, v + w / 2 - h],
        [u, v - h],
      ],
      color,
    );
  }
  const worlds = ["Chalet enchanté", "Atelier de sorcier", "Loft cyberpunk"];
  let theme = 0,
    favorite = -1,
    editing = false;
  const pick = (a, b, c) => [a, b, c][theme];
  function glow(x, y, size, color) {
    const g = C.createRadialGradient(x, y, 0, x, y, size);
    g.addColorStop(0, color + "96");
    g.addColorStop(0.4, color + "45");
    g.addColorStop(1, color + "00");
    r(x - size, y - size, size * 2, size * 2, g);
  }
  function tree(x, y, h) {
    r(x - 2, y - h, 4, h, "#4e3643");
    for (let i = 0; i < 6; i++) {
      const w = ((6 - i) * h) / 22,
        top = y - h * 0.52 - i * h * 0.098;
      for (let j = 0; j < w * 1.6; j++) {
        const a = Math.floor(j * 0.65) + random(3);
        r(x - a, top + j, 2 * a + 1, 1, j < w * 1.25 ? "#29575a" : "#173e48");
        r(x - a, top + j, a, 1, j < w * 1.1 ? "#63945a" : "#367560");
      }
    }
  }
  function bush(x, y, w, c) {
    const sets = [
      ["#143b47", "#22585a", "#337962", "#70ac57", "#b7cf65"],
      ["#642f57", "#b84b72", "#ee7986", "#ffaca2", "#ffe0bd"],
      ["#241d4d", "#453273", "#594595", "#9169c2", "#eaa0ce"],
    ];
    const pal = sets[c];
    for (let i = 0; i < 16; i++) {
      let a = x + random(w * 2) - w,
        b = y + random(w) - w / 2,
        s = 3 + random(7);
      oval(a, b, s, s, pal[0]);
      oval(a, b - 2, s, s - 2, pal[1]);
      oval(a - 1, b - 4, s - 2, s - 3, pal[2]);
      for (let j = 0; j < 7; j++)
        r(
          a + random(s * 2) - s,
          b - 4 - random(5),
          1 + random(4),
          1 + random(2),
          pal[3 + random(2)],
        );
    }
  }
  function city(x, y, w, h, t) {
    r(x, y, w, h, t ? "#302557" : "#553770");
    r(x, y, w, 2, t ? "#f162bc" : "#9772e1");
    r(x + w - 4, y - 8, 1, 8, "#251d53");
    r(x + w - 4, y - 9, 1, 2, "#ffb6ec");
    for (let j = 4; j < h; j += 5)
      for (let k = 2; k < w - 2; k += 4)
        if (random(4))
          r(
            x + k,
            y + j,
            2,
            2,
            ["#61e4f6", "#ef63b5", "#a681ff", "#fe9e8d", "#1b163d"][random(5)],
          );
    if (t && w > 15) {
      r(x + 1, y + 3, 1, h, "#eb57d0");
      r(x + w - 3, y + 3, 1, h, "#8778ff");
    }
  }
  function worldSky() {
    const sky = C.createLinearGradient(0, -40, 0, 180);
    sky.addColorStop(0, pick("#5e9d9c", "#191541", "#27154d"));
    sky.addColorStop(0.48, pick("#ffce93", "#8651bc", "#de4c95"));
    sky.addColorStop(1, pick("#216059", "#ed91a7", "#443386"));
    r(0, -40, 352, 300, sky);
    for (let i = 0; i < 130; i++) {
      const x = random(352),
        y = random(139) - 40;
      if (i % 9) r(x, y, 1, 1, "#ffefd6");
      else star(x, y);
    }
    let sun = pick("#fff7ab", "#fff8d4", "#ff83b6");
    glow(44, 13, 64, sun);
    oval(44, 13, 24, 24, sun);
    if (theme === 1) {
      oval(53, 5, 21, 21, "#43306d");
      for (let i = 0; i < 6; i++) star(46 + random(20), random(25) - 5);
    }
    if (theme === 2)
      for (let j = 0; j < 6; j++)
        r(18, 10 + 5 * j, 53, 1 + Math.floor(j / 3), "#8f377c");
    for (let i = 0; i < 25; i++) {
      const x = random(340),
        y = random(70) - 20;
      r(x, y, 10 + random(60), 2, "#ffddc548");
      r(x + 4, y - 2, random(27), 2, "#fff6dc40");
    }
    for (let i = 0; i < 352; i++) {
      const h =
        45 +
        Math.floor(10 * Math.sin(i / 15) + 12 * Math.cos(i / 27)) +
        random(4);
      r(i, h, 1, 242 - h, pick("#58877b", "#583879", "#894088"));
    }
    if (theme === 0) {
      for (let i = 0; i < 42; i++)
        tree(random(366), 110 + random(70), 50 + random(73));
      r(0, 148, 352, 120, "#388082");
      for (let i = 0; i < 340; i++)
        r(
          random(352),
          148 + random(102),
          random(14) + 1,
          1,
          ["#96d4ab", "#215764", "#4fa594"][random(3)],
        );
      for (let i = 0; i < 2; i++) {
        let x = i ? 343 : 6;
        r(x - 6, 5, 13, 200, "#402a3f");
        r(x - 4, 9, 5, 192, "#784043");
        for (let j = 0; j < 15; j++)
          bush(x + random(61) - 30, random(72) - 38, 16, j % 3 ? 0 : 1);
      }
      for (let i = 0; i < 65; i++) {
        const x = random(352),
          y = 209 - Math.abs(x - 176) * 0.45 + random(83);
        bush(x, y, 13, random(6) === 0 ? 1 : 0);
      }
    } else if (theme === 1) {
      for (let i = 0; i < 19; i++) {
        const x = random(352),
          y = 55 + random(95),
          w = 6 + random(12);
        r(x, y, w, 170, "#342959");
        poly(
          [
            [x - 3, y],
            [x + w / 2, y - w * 2],
            [x + w + 3, y],
          ],
          "#241f48",
        );
        for (let j = 0; j < 10; j++) r(x + 3, y + j * 10 + 5, 2, 4, "#ffbf81");
      }
      for (let i = 0; i < 80; i++) {
        let x = random(352),
          y = random(130) + 133;
        oval(x, y, 23, 9, "#342456");
        oval(x, y - 5, 18, 8, "#684491");
      }
      for (let i = 0; i < 23; i++) {
        let x = random(352),
          y = 253 - Math.abs(x - 176) * 0.52 + random(33);
        bush(x, y, 17, 2);
      }
    } else {
      for (let i = 0; i < 32; i++)
        city(i * 12, 18 + random(72), 14, 191, false);
      for (let i = 0; i < 15; i++) city(i * 25, 58 + random(80), 26, 230, true);
      for (let j = 0; j < 2; j++) {
        let x = j ? 324 : 6;
        box(x, 62, 20, 55, "#1c1a47", "#52eaff");
        for (let i = 0; i < 3; i++) {
          star(x + 10, 73 + 16 * i, "#ff6cdb");
          r(x + 5, 77 + 16 * i, 11, 1, "#ff7ede");
          r(x + 7, 80 + 16 * i, 7, 1, "#ff7ede");
        }
        glow(x + 9, 83, 27, "#ed24dc");
      }
      for (let i = 0; i < 15; i++)
        city(i * 25, 245 - Math.abs(175 - i * 25) * 0.46, 27, 105, true);
    }
  }
  function vines(x, y, n) {
    r(x, y, 1, n, "#21453d");
    for (let i = 0; i < n; i += 3) {
      let s = random(2) ? 1 : -1;
      oval(x + 2 * s, y + i, 2, 2, "#306346");
      r(x + 2 * s, y + i - 1, 2, 2, random(2) ? "#95bc50" : "#5ca65b");
      if (random(8) === 1) star(x + s * 4, y + i, cream);
    }
  }
  function bottle(x, y, f) {
    box(x - 4, y - 8, 9, 9, "#cdb1ff");
    box(x - 2, y - 12, 5, 6, "#efd2b9");
    r(x - 3, y - 5, 7, 4, f);
    r(x - 2, y - 7, 1, 4, cream);
    r(x - 1, y - 12, 3, 2, wood);
  }
  function backdrop() {
    C = bg.getContext("2d");
    C.setTransform(1, 0, 0, 1, 0, 40);
    seed = 1829;
    oak = pick(
      ["#ffc682", "#b66a55", "#7d3b38"],
      ["#cc8067", "#974264", "#5e3053"],
      ["#8070c2", "#4e4386", "#372854"],
    );
    lilac = pick(
      ["#76bd88", "#477969", "#285158"],
      ["#b278dc", "#8751b8", "#4b387e"],
      ["#ff72c6", "#b1409b", "#732f81"],
    );
    worldSky();
    oval(176, 178, 142, 54, "#18112d66");
    cube(0, 0, -12, 144, 144, 12, [wood, "#643858", "#432d54"]);
    cube(0, 0, -6, 144, 144, 5, [wood, oak[1], oak[2]]);
    cube(0, 0, -2, 144, 144, 2, [oak[2], oak[2], dark]);
    const floorP = pick(
      ["#efab72", "#f7ba7b", "#db9365", "#e7a166"],
      ["#b96965", "#c97873", "#aa646c", "#d78075"],
      ["#6557a0", "#7362af", "#524a88", "#66549a"],
    );
    for (let i = 0; i < 16; i++)
      for (let j = -1; j < 5; j++) {
        let x = j * 36 + (i % 3) * 12,
          w = Math.min(144, x + 36) - Math.max(0, x);
        if (w > 0) {
          x = Math.max(0, x);
          cube(x, i * 9, 0, w - 1, 8, 0, [floorP[random(4)]]);
          for (let k = 0; k < 4; k++) {
            let a = random(w);
            cube(
              x + a,
              i * 9 + random(7),
              0,
              Math.min(w - a, random(12)),
              1,
              0,
              [k % 2 ? "#ffffff1a" : "#30133418"],
            );
          }
        }
      }
    for (let s of [-1, 1]) {
      wall(s, 0, 0, 144, 69, pick("#95564e", "#52315d", "#261e50"));
      for (let i = 0; i < 12; i++) {
        if (theme === 0)
          wall(s, i * 12, 0, 11, 66, s === 1 ? "#eb9e68" : "#be725a");
        if (theme === 1)
          for (let j = 0; j < 8; j++)
            wall(
              s,
              i * 12 + (j % 2) * 4,
              8 * j + 1,
              11,
              7,
              j % 2 ? "#704275" : "#613969",
            );
        if (theme === 2)
          wall(s, i * 12, 0, 11, 67, s === 1 ? "#423878" : "#362a64");
      }
      wall(s, 0, 0, 144, 7, dark);
      wall(s, 0, 5, 144, 2, theme === 2 ? "#53e4ff" : oak[1]);
      wall(s, 0, 63, 144, 7, dark);
      wall(s, 0, 67, 144, 2, theme === 2 ? "#f75cbd" : oak[0]);
      wall(s, 140, 0, 5, 68, dark);
      wall(s, 141, 1, 2, 65, theme === 2 ? "#6cdeff" : oak[1]);
    }
    r(174, 1, 5, 68, dark);
    r(176, 3, 2, 63, oak[1]);
    wall(1, 31, 13, 81, 48, dark);
    wall(1, 34, 15, 75, 44, oak[0]);
    for (let i = 0; i < 8; i++)
      wall(
        1,
        36,
        17 + i * 5,
        71,
        5,
        pick(
          [
            "#417663",
            "#698f62",
            "#c6bd70",
            "#f8c56d",
            "#ffdb93",
            "#f9b37c",
            "#ef8b79",
            "#d17780",
          ],
          [
            "#59449b",
            "#8556ba",
            "#ac6abd",
            "#9765c8",
            "#644ead",
            "#524199",
            "#413883",
            "#332d72",
          ],
          [
            "#202552",
            "#423068",
            "#974377",
            "#ff729a",
            "#ed629d",
            "#af4a93",
            "#713781",
            "#452678",
          ],
        )[i],
      );
    oval(249, 67, 8, 8, theme === 2 ? "#ffcd68" : cream);
    for (let i = 36; i < 107; i++) {
      let h =
        theme === 2
          ? 5 + Math.floor(4 * Math.sin(Math.floor(i / 6) * 3)) + 6
          : 6 + Math.round(3 * Math.sin(i / 5)) + random(4);
      wall(1, i, 17, 1, h, pick("#488266", "#53397c", "#212557"));
      if (theme === 2 && i % 3 === 0) wall(1, i, 19, 1, 2, "#51fbff");
    }
    for (let i of [59, 82]) wall(1, i, 16, 3, 42, dark);
    wall(1, 36, 39, 71, 2, dark);
    cube(31, 0, 13, 82, 6, 3, oak);
    for (let x of [206, 285]) {
      let y = 68 + (x - 176) / 2 - 59;
      box(x - 5, y, 11, 47, lilac[2]);
      r(x - 3, y + 2, 4, 43, lilac[0]);
      r(x - 5, y + 29, 11, 3, cream);
    }
    for (let i = 0; i < 3; i++) {
      const x = 17 + i * 17;
      wall(-1, x, 42, 15, 16, dark);
      wall(-1, x + 1, 43, 13, 14, oak[0]);
      wall(-1, x + 2, 44, 11, 12, lilac[2]);
      star(169 - x, 22 + x / 2, cream);
    }
    wall(-1, 84, 21, 35, 34, dark);
    wall(-1, 86, 23, 31, 30, oak[0]);
    wall(-1, 88, 25, 27, 26, lilac[2]);
    oval(75, 78, 6, 6, pick("#ffa373", "#ffec93", "#ff64df"));
    star(67, 86);
    for (let i = 0; i < 139; i++) {
      let x = 176 - i,
        y = 68 + i / 2 - 62 + Math.sin((i / 139) * Math.PI) * 9;
      r(x, y, 2, 1, dark);
      if (i % 14 === 6) {
        r(x, y, 1, 3, dark);
        oval(x, y + 4, 2, 2, "#ffb559");
        star(x, y + 4, theme === 2 ? "#71fff7" : cream);
      }
    }
    if (theme === 0) {
      for (let s of [-1, 1])
        for (let i = 0; i < 145; i += 4) {
          if (i > 51 && i < 109) continue;
          let x = 176 + s * i,
            y = i / 2;
          oval(x, y, 5, 4, "#275139");
          oval(x, y - 2, 4, 3, "#629746");
          r(x - 2, y - 5, 4, 2, "#b3d661");
          if (random(4) === 1) vines(x, y + 2, random(18) + 7);
        }
      for (let j = 0; j < 18; j++) {
        let x = 34 + j * 5,
          y = 143 + j * 2.5;
        oval(x, y, 6, 4, "#275041");
        if (j === 3 || j === 12) ornament(2, x, y + 5);
        else if (j % 3 === 0) star(x, y - 4, "#ffe79d");
      }
    } else if (theme === 1) {
      for (let i = 0; i < 5; i++) {
        let x = 62 + i * 24,
          y = 77 - i * 12;
        r(x, y - 17, 1, 22, "#cd9458");
        star(x, y + 5, "#ffdb68");
        glow(x, y + 5, 10, "#ffc056");
      }
      for (let j = 0; j < 8; j++) {
        let x = 28 + j * 6,
          y = 144 + j * 3;
        let h = 10 + random(21);
        poly(
          [
            [x - 5, y],
            [x, y - h],
            [x + 5, y],
          ],
          "#7746a8",
        );
        poly(
          [
            [x - 4, y],
            [x, y - h],
            [x, y],
          ],
          "#e585ff",
        );
        star(x, y - h, "#ffd7fa");
      }
    } else {
      for (let i of [0, 1, 2]) wall(-1, 69, 34 + i * 6, 10, 2, "#66ffff");
      for (let i = 0; i < 6; i++)
        wall(1, 121, 22 + i * 5, 12, 2, i % 2 ? "#ff4dc4" : "#63ffff");
      for (let s of [-1, 1])
        wall(s, 0, 61, 140, 1, s === 1 ? "#ff68c8" : "#36e8ff");
    }
    if (state.on[0]) ornament(0, 246, 46);
    C = ctx;
    dirty = false;
  }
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
  function active() {
    return objects.filter((o) => o.i < 7 || state.on[o.i - 6]);
  }
  function dims(o) {
    return o.rot ? [o.d, o.w] : [o.w, o.d];
  }
  function furniture(o) {
    let { x, y, i, rot } = o,
      [w, d] = dims(o),
      [u, v] = P(x, y);
    const X = x - w / 2,
      Y = y - d / 2;
    function part(dx, dy, z, a, b, h, p) {
      if (rot) cube(X + dy, Y + dx, z, b, a, h, p);
      else cube(X + dx, Y + dy, z, a, b, h, p);
    }
    if (i === 5) {
      for (let [n, color] of [
        [0, lilac[2]],
        [2, "#f9d99f"],
        [5, lilac[1]],
        [8, lilac[0]],
      ])
        part(n, n, 1, 66 - 2 * n, 57 - 2 * n, 0, [color]);
      for (let a of [-1, 1]) star(u + a * 34, v, cream);
      return;
    }
    oval(
      u,
      v + 2,
      Math.round((w + d) * 0.47),
      Math.round((w + d) * 0.2),
      "#83465966",
    );
    if (i === 0) {
      for (let dx of [1, 18]) for (let dy of [1, 47]) part(dx, dy, 0, 4, 4, 17);
      part(0, 0, 16, 23, 52, 4);
      if (theme === 2) {
        part(6, 23, 20, 5, 6, 5, lilac);
        part(5, 12, 24, 3, 28, 18, [dark, dark, dark]);
        for (let j = 0; j < 6; j++)
          part(
            8,
            14,
            26 + j * 2,
            1,
            10 + (j % 3) * 5,
            1,
            Array(3).fill(j % 2 ? "#91edd9" : "#e596c0"),
          );
        part(13, 17, 20, 6, 19, 1, white);
        glow(u, v - 27, 19, "#46eeff");
      } else {
        part(5, 14, 20, 14, 21, 2, [wood, wood, dark]);
        part(5, 15, 22, 13, 9, 1, white);
        part(5, 25, 22, 13, 9, 1, white);
        for (let j = 0; j < 3; j++)
          part(7 + 3 * j, 16, 23, 1, 6, 1, [wood, wood, wood]);
        if (!theme) plant(u + 14, v - 26);
        else {
          bottle(u + 16, v - 26, "#ff77e0");
          bottle(u + 9, v - 23, "#62f9ed");
        }
      }
      plant(...P(X + (rot ? 46 : 10), Y + (rot ? 10 : 46), 21));
    }
    if (i === 1) {
      part(0, 0, 0, 60, 36, 8);
      part(55, 0, 7, 5, 36, 20);
      part(1, 1, 8, 54, 34, 6, white);
      part(40, 5, 14, 12, 26, 4, white);
      part(0, 0, 11, 36, 36, 6, lilac);
      part(32, 0, 16, 5, 36, 2, white);
      for (let j = 0; j < 3; j++)
        for (let k = 0; k < 3; k++)
          star(...P(X + 7 + j * 9, Y + 7 + k * 9, 18), cream);
    }
    if (i === 2) {
      part(0, 0, 0, 18, 42, 33, [light, wood, shade]);
      for (let j = 0; j < 2; j++) {
        part(0, 0, 2 + j * 15, 19, 42, 2);
        for (let k = 0; k < 9; k++) {
          const f = ["#e69079", "#7dd5bb", "#ae8fe3", "#fdd47c"][k % 4];
          part(16, 2 + k * 4, 4 + j * 15, 3, 3, 8 + ((j + k) % 4), [
            cream,
            f,
            f,
          ]);
        }
      }
      part(0, 0, 32, 19, 43, 3);
      if (theme === 0) {
        plant(u - 10, v - 30);
        books(u + 2, v - 37, 3);
      }
      if (theme === 1) {
        for (let j = -1; j < 2; j++)
          bottle(
            u + 11 * j,
            v - 35 - 5 * j,
            ["#ff82b4", "#5bffab", "#f9d445"][j + 1],
          );
      }
      if (theme === 2) {
        box(u - 12, v - 49, 25, 15, "#201e48", "#64e9fb");
        r(u - 8, v - 42, 16, 2, "#ff6fd0");
        star(u, v - 42, "#fff495");
      }
    }
    if (i === 3) {
      plant(u, v);
      oval(u - 5, v - 18, 5, 4, "#429865");
      oval(u + 4, v - 19, 4, 6, "#80c972");
      if (theme === 1) star(u, v - 24);
    }
    if (i === 4) {
      part(2, 2, 0, 11, 11, 10);
      part(0, 0, 9, 15, 15, 5, lilac);
    }
    if (i === 6) {
      part(0, 0, 0, 19, 19, 15);
      part(0, 0, 15, 19, 19, 2, white);
      if (theme === 0) ornament(2, u, v - 16);
      else {
        oval(u, v - 18, 8, 2, dark);
        oval(u, v - 25, 8, 8, theme === 1 ? "#ba80fa" : "#69ebff");
        oval(u - 3, v - 28, 2, 2, cream);
        star(u + 5, v - 24);
        glow(u, v - 25, 19, theme === 1 ? "#bf68fd" : "#36ffee");
      }
    }
    if (i >= 7) ornament(i - 6, u, v);
  }
  let sleeping = false,
    walking = false;
  function pet(x, y, k = state.kind, col = state.color, custom = true) {
    const [a, b] = tones[col],
      skin = k === 6 ? "#f6e5f5" : "#ffd5ac",
      human = [2, 3, 4, 6].includes(k),
      fur = k === 6 ? "#44305f" : a;
    const blink = sleeping || tick % 44 < 2,
      wave = Math.round(2 * Math.sin(tick * 0.52)),
      bob = Math.round(Math.sin(tick * 0.29)),
      flight = k === 4 ? 4 + wave : 0;
    x = Math.round(x);
    y = Math.round(y);
    oval(x, y, 13, 3, "#3b204957");
    y -=
      flight + Math.round(party > 0 ? Math.abs(Math.sin(tick * 0.6)) * 6 : 0);
    function blob(dx, dy, w, h, f) {
      oval(x + dx, y + dy, w, h, dark);
      oval(x + dx, y + dy, w - 1, h - 1, f);
    }
    function shape(arr, f) {
      poly(
        arr.map(([i, j]) => [x + i, y + j]),
        f,
      );
    }
    for (const s of [-1, 1]) {
      if (k === 0 || k === 4 || k === 6) {
        let f = k === 4 ? "#bffaff" : k === 6 ? "#ab365c" : b;
        if (k === 4) {
          blob(s * 12, -14 + wave, 6, 8, f);
          blob(s * 11, -7 - wave, 5, 4, "#fff5b7");
        } else {
          shape(
            [
              [s * 5, -6],
              [s * 14, -18 + wave],
              [s * 20, -17 + wave],
              [s * 17, -6],
              [s * 13, -8],
              [s * 9, -4],
            ],
            dark,
          );
          shape(
            [
              [s * 6, -7],
              [s * 14, -16 + wave],
              [s * 18, -16 + wave],
              [s * 16, -9],
              [s * 12, -10],
              [s * 10, -6],
            ],
            f,
          );
        }
      }
      if (!human && s === 1) {
        blob(11, -5 + wave, 6, 4, b);
        blob(16, -8 + wave, 4, 5, k === 0 ? a : cream);
      }
      blob(
        s * 4,
        -2 + (walking && tick % 6 < 3 === (s === 1) ? 1 : 0),
        3,
        2,
        human ? shade : b,
      );
    }
    blob(0, -7, 8, 7, k === 6 ? "#913753" : b);
    oval(x, y - 7, 4, 5, human ? a : cream);
    for (let s of [-1, 1]) blob(7 * s, -7 + bob, 2, 3, human ? skin : a);
    y += bob;
    if (!human)
      for (let s of [-1, 1]) {
        shape(
          [
            [s * 10, -16],
            [s * 11, -30],
            [s * 2, -22],
          ],
          dark,
        );
        shape(
          [
            [s * 9, -18],
            [s * 10, -27],
            [s * 4, -22],
          ],
          k === 0 ? cream : "#ff98a0",
        );
        if (k === 0) {
          blob(s * 5, -24, 2, 4, "#ffd678");
        }
        if (k === 5)
          shape(
            [
              [s * 8, -18],
              [s * 15, -14],
              [s * 8, -9],
            ],
            b,
          );
      }
    if (human) {
      blob(0, -17, 12, 11, fur);
      for (let s of [-1, 1]) {
        blob(s * 9, -13, 3, 7, fur);
        if (k === 2 || k === 4) {
          shape(
            [
              [s * 7, -13],
              [s * 17, -19],
              [s * 10, -10],
            ],
            dark,
          );
          shape(
            [
              [s * 8, -13],
              [s * 15, -17],
              [s * 10, -11],
            ],
            skin,
          );
        }
      }
    }
    blob(0, -16, 11, 9, human ? skin : a);
    if (human) {
      oval(x - 3, y - 22, 7, 3, fur);
      oval(x + 5, y - 21, 4, 3, fur);
      r(x - 7, y - 23, 4, 1, cream);
    } else {
      oval(x, y - 12, 8, 4, cream);
      if (k === 0) {
        star(x, y - 21, "#fff7a4");
        r(x - 2, y - 13, 1, 1, dark);
        r(x + 2, y - 13, 1, 1, dark);
      } else r(x - 1, y - 14, 3, 2, dark);
    }
    for (let s of [-1, 1]) {
      r(x + s * 5 - 1, y - 16, 3, blink ? 1 : 4, dark);
      if (sleeping) r(x + s * 5 - 2, y - 15, 4, 1, dark);
      if (!blink)
        r(x + s * 5 - 1, y - 16, 1, 1, k === 6 ? "#ff3657" : "#ffffff");
      r(x + s * 7 - 1, y - 12, 3, 1, "#ed818c");
    }
    r(x - 1, y - 11, 3, 1, dark);
    if (k === 6) {
      r(x - 2, y - 11, 1, 2, "white");
      r(x + 2, y - 11, 1, 2, "white");
    }
    if (custom && state.scarf) {
      r(x - 7, y - 8, 15, 2, "#ee4466");
      r(x + 5, y - 7, 3, 5, "#ff746d");
    }
    if (k === 3 || (custom && state.hat === 2)) {
      shape(
        [
          [-12, -23],
          [-5, -33],
          [5, -36],
          [3, -32],
          [11, -23],
        ],
        dark,
      );
      shape(
        [
          [-10, -23],
          [-4, -32],
          [3, -34],
          [1, -31],
          [9, -23],
        ],
        b,
      );
      oval(x, y - 23, 14, 2, dark);
      star(x - 3, y - 27, cream);
    }
    if (custom && state.hat === 1) {
      r(x, y - 30, 1, 6, "#275e51");
      oval(x + 2, y - 30, 3, 2, "#91df57");
      oval(x - 2, y - 28, 2, 1, "#5ea841");
    }
    if (custom && state.hat === 3) {
      blob(5, -23, 3, 2, "#fc5c80");
      blob(10, -23, 3, 2, "#fc5c80");
    }
    if (k === 4 || k === 2) star(x - 7, y - 22, "#ffdd56");
    if (party > 0) {
      for (let s of [-1, 1]) star(x + 17 * s, y - 27 + wave, cream);
      oval(x - 2, y - 36, 2, 2, "#ff5677");
      oval(x + 2, y - 36, 2, 2, "#ff5677");
      shape(
        [
          [-4, -36],
          [4, -36],
          [0, -31],
        ],
        "#ff5677",
      );
    }
  }
  const acts = ["Balade", "Bureau", "Lecture", "Jardin", "Sieste"];
  const routine = [0, 1, 2, 3, 0, 4],
    targets = [5, 0, 2, 3, 1];
  let critter = { x: 80, y: 83 },
    action = 0,
    cycle = 0,
    rest = 0,
    route = [],
    manual = false,
    previous = "",
    lastRefuge = -1;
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
  function path(dest) {
    const grid = 36,
      id = (x, y) =>
        Math.min(35, Math.max(0, Math.round(x / 4))) +
        grid * Math.min(35, Math.max(0, Math.round(y / 4)));
    let start = id(critter.x, critter.y),
      end = id(dest.x, dest.y),
      queue = [start],
      came = new Map([[start, -1]]),
      solid = active().filter((o) => ![4, 5, 9].includes(o.i));
    for (let i = 0; i < queue.length; i++) {
      let a = queue[i];
      if (a === end) break;
      for (let step of [
        1,
        -1,
        grid,
        -grid,
        grid + 1,
        grid - 1,
        -grid + 1,
        -grid - 1,
      ]) {
        let b = a + step,
          x = (b % grid) * 4,
          y = Math.floor(b / grid) * 4;
        if (
          x < 4 ||
          x > 140 ||
          y < 4 ||
          y > 140 ||
          Math.abs((a % grid) - (b % grid)) > 1 ||
          came.has(b)
        )
          continue;
        if (
          b !== end &&
          solid.some((o) => {
            let [w, d] = dims(o);
            return (
              Math.abs(x - o.x) < w / 2 + 3 && Math.abs(y - o.y) < d / 2 + 3
            );
          })
        )
          continue;
        came.set(b, a);
        queue.push(b);
      }
    }
    let result = [dest];
    if (came.has(end))
      for (let j = end; j !== start; j = came.get(j))
        result.unshift({ x: (j % grid) * 4, y: Math.floor(j / grid) * 4 });
    return result;
  }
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
      C.save();
      C.translate(x, y);
      C.scale(1, 0.77);
      pet(0, 0);
      C.restore();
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
      ? "Décoration"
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
    let [u, v] = P(objects[6].x, objects[6].y, 27);
    glow(
      u,
      v,
      25 + Math.sin(tick * 0.12) * 3,
      pick("#ffb338", "#ca72ff", "#4adfff"),
    );
    if (theme === 1) {
      for (let i = 0; i < 4; i++) {
        let t = (tick + i * 12) % 50;
        oval(u + Math.sin(t * 0.2) * 6, v - t / 2, 1, 1, "#ffe7fc");
      }
    }
    if (theme === 2)
      for (let i = 0; i < 4; i++)
        r(295, 94 + i * 4, 7 + Math.sin(i + tick * 0.22) * 3, 1, "#ff92ea");
  }
  function frame() {
    if (view === "home") {
      if (dirty) backdrop();
      C = ctx;
      C.setTransform(1, 0, 0, 1, 0, 0);
      C.drawImage(bg, 0, 0);
      C.translate(0, 40);
      const list = active().sort(
        (a, b) => (a.i === 5 ? -1 : a.x + a.y) - (b.i === 5 ? -1 : b.x + b.y),
      );
      let done = false;
      for (let o of list) {
        if (
          !done &&
          o.i !== 5 &&
          o.x + o.y > critter.x + critter.y + 14 &&
          !(action === 4 && !route.length)
        ) {
          drawAnimal();
          done = true;
        }
        if (editing && o.i === chosen) {
          let [w, d] = dims(o);
          cube(o.x - w / 2 - 2, o.y - d / 2 - 2, 0, w + 4, d + 4, 1, [
            "#fff782",
            cream,
            cream,
          ]);
        }
        furniture(o);
        if (editing && o.i === chosen) {
          const [x, y] = P(o.x, o.y, o.h + 7);
          poly(
            [
              [x - 4, y - 4],
              [x + 4, y - 4],
              [x, y],
            ],
            "#fffca4",
          );
        }
      }
      if (!done) drawAnimal();
      overlay();
    }
    C = (view === "home" ? mini : q("#short")).getContext("2d");
    C.clearRect(0, 0, 52, 44);
    pet(26, 40);
    if (view === "look")
      R.querySelectorAll(".pet canvas").forEach((cv, i) => {
        C = cv.getContext("2d");
        C.clearRect(0, 0, 52, 44);
        pet(
          26,
          40,
          i,
          i === state.kind ? state.color : defaults[i],
          i === state.kind,
        );
      });
    C = ctx;
  }
  const defaults = [1, 2, 1, 0, 3, 4, 0],
    picker = q("#furniture");
  function controls() {
    picker.replaceChildren(new Option("Déplacer un meuble", "-1"));
    active().forEach((o) => picker.add(new Option(o.name, String(o.i))));
    picker.value = String(chosen);
    q("#turn").disabled = chosen < 0 || [3, 4, 6, 7, 8, 9].includes(chosen);
    q("#undo").disabled = !history.length;
    frame();
  }
  function place(o, x, y) {
    let [w, d] = dims(o);
    o.x = Math.round(Math.max(w / 2, Math.min(144 - w / 2, x)));
    o.y = Math.round(Math.max(d / 2, Math.min(144 - d / 2, y)));
  }
  function remember(o) {
    history.push({ ...o });
    if (history.length > 50) history.shift();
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
    let hit = active()
      .filter((o) => o.i !== 5)
      .sort((a, b) => b.x + b.y - a.x - a.y)
      .find((o) => {
        const [a, b] = P(o.x, o.y),
          [w, d] = dims(o);
        return (
          Math.abs(u - a) < (w + d) / 2 &&
          v > b - o.h - (w + d) / 5 &&
          v < b + (w + d) / 5
        );
      });
    if (!hit && chosen < 0 && Math.abs(x - 80) < 33 && Math.abs(y - 84) < 29)
      hit = objects[5];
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
    if (hit) {
      chosen = hit.i;
      grab = { o: hit, x, y, dx: hit.x, dy: hit.y, moved: false };
      iso.setPointerCapture(e.pointerId);
    } else if (chosen >= 0 && x >= 0 && y >= 0 && x <= 144 && y <= 144) {
      let o = objects[chosen];
      remember(o);
      place(o, x, y);
    } else chosen = -1;
    controls();
  };
  iso.onpointermove = (e) => {
    if (!grab) return;
    const [x, y] = floor(...point(e));
    if (!grab.moved) {
      remember(grab.o);
      grab.moved = true;
    }
    place(grab.o, grab.dx + x - grab.x, grab.dy + y - grab.y);
    frame();
  };
  iso.onpointerup = iso.onpointercancel = () => {
    grab = null;
    controls();
  };
  picker.onchange = () => {
    chosen = +picker.value;
    controls();
    q("#undo").disabled
      ? q("#decor").focus({ preventScroll: true })
      : q("#undo").focus({ preventScroll: true });
  };
  q("#turn").onclick = () => {
    const o = objects[chosen];
    if (!o) return;
    remember(o);
    o.rot = !o.rot;
    place(o, o.x, o.y);
    controls();
  };
  q("#undo").onclick = () => {
    const o = history.pop();
    if (o) {
      Object.assign(objects[o.i], o);
      chosen = active().includes(objects[o.i]) ? o.i : -1;
      controls();
    }
  };
  R.addEventListener("keydown", (e) => {
    if (!editing || chosen < 0 || view !== "home" || e.target === picker)
      return;
    let d = {
      ArrowLeft: [-1, 1],
      ArrowRight: [1, -1],
      ArrowUp: [-1, -1],
      ArrowDown: [1, 1],
    }[e.key];
    if (d) {
      e.preventDefault();
      let o = objects[chosen];
      remember(o);
      place(o, o.x + d[0], o.y + d[1]);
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
    q("#arrange").classList.toggle("active", on);
    q("#arrange").textContent = on ? "✓ Terminer" : "✥ Aménager";
    q("#editMode").hidden = !on;
    iso.style.cursor = on ? "grab" : "pointer";
    if (!on) {
      chosen = -1;
      visit(0);
    }
    controls();
  }
  q("#arrange").onclick = () => arrange(!editing);
  function choose(n) {
    theme = n;
    dirty = true;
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
      theme = i;
      backdrop();
      C = ctx;
      C.setTransform(1, 0, 0, 1, 0, 0);
      C.drawImage(bg, 0, 0);
      C.translate(0, 40);
      active()
        .sort(
          (a, b) => (a.i === 5 ? -1 : a.x + a.y) - (b.i === 5 ? -1 : b.x + b.y),
        )
        .forEach(furniture);
      const small = b.querySelector("canvas").getContext("2d");
      small.imageSmoothingEnabled = false;
      small.drawImage(iso, 0, 42, 352, 176, 0, 0, 176, 88);
      b.onclick = () => choose(i);
    });
    theme = 0;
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
      C = cv.getContext("2d");
      ornament(i, 34, [12, 22, 23, 12][i]);
      C = ctx;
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
          if (!owned) {
            if (state.money < prices[i]) return;
            state.money -= prices[i];
            state.owned[i] = true;
          }
          state.on[i] = !state.on[i];
          chosen = i > 0 && state.on[i] ? i + 6 : -1;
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
    if (n === t.status) return;
    t.status = n;
    if (n === 2 && !t.paid) {
      party = 26;
      t.paid = true;
      state.money += 20;
      let old = state.joy;
      state.joy = Math.min(100, state.joy + 20);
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
  const goals = [
    "Mettre en ligne la nouvelle page d’accueil",
    "Préparer la bêta privée",
    "Organiser les travaux de janvier",
  ];
  tasks.forEach((t, i) =>
    Object.assign(t, {
      owner: [0, 0, 1, 2, 1, 0][i % 6],
      priority: [0, 1, 0, 2, 1][i % 5],
      due: [0, 0, 1, 2, 0][i % 5],
      source: null,
    }),
  );
  const meetings = [
    {
      title: "Point d’équipe",
      day: 0,
      hour: 9,
      project: 0,
      people: "Lina, Noé",
      body: "Faire le point sur le menu mobile.",
    },
    {
      title: "Revue design",
      day: 0,
      hour: 11,
      project: 0,
      people: "Lina",
      body: "Valider la page d’accueil et les illustrations.",
    },
    {
      title: "Démo client",
      day: 0,
      hour: 15,
      project: 0,
      people: "Lina, client",
      body: "Présenter la navigation mobile.",
    },
    {
      title: "Sprint mobile",
      day: 1,
      hour: 10,
      project: 1,
      people: "Noé",
      body: "Choisir les tests de la bêta.",
    },
    {
      title: "Recette web",
      day: 2,
      hour: 14,
      project: 0,
      people: "Lina, Noé",
      body: "Lister les anomalies restantes.",
    },
    {
      title: "Bilan",
      day: 3,
      hour: 11,
      project: 1,
      people: "Noé",
      body: "Bilan de la semaine.",
    },
  ];
  const notes = [
    {
      title: "Décisions de la revue design",
      body: `On garde le menu compact sur mobile. Le bouton de contact reste visible dès le premier écran.

À vérifier avant la démo
• Tester la navigation à 375 px de large.
• Vérifier le contraste du bouton sur fond rose.`,
      project: 0,
      pin: true,
      event: meetings[1],
      ticket: tasks[0],
    },
    {
      title: "Plan de la démo",
      body: "Commencer par le parcours mobile. Montrer ensuite la nouvelle page d’accueil sur ordinateur. Garder dix minutes pour les questions.",
      project: 0,
      event: meetings[2],
    },
    {
      title: "Pistes graphiques",
      body: "Retenir deux illustrations de la forêt et une version nocturne de la ville.",
      project: 0,
    },
    {
      title: "Bêta privée",
      body: "Inviter les premiers testeurs après la validation des notifications.",
      project: 1,
      ticket: tasks[6],
    },
    {
      title: "Bureau",
      body: "Mesurer la place disponible devant la fenêtre.",
      project: 2,
    },
  ];
  notes.forEach((n) => {
    n.images = [];
    n.archived = false;
  });
  const slots = [
    { day: 0, hour: 10, task: tasks[0] },
    { day: 1, hour: 14, task: tasks[2] },
    { day: 2, hour: 10, task: tasks[6] },
  ];
  meetings.forEach((e) => (e.day += monday));
  slots.forEach((e) => (e.day += monday));
  tasks.forEach((t) => (t.due += monday));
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
    seed = 52;
    C = cv.getContext("2d");
    let g = C.createLinearGradient(0, 0, 0, 85);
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
    C = ctx;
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
    const mine = tasks.filter((t) => t.project === project);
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
        "Données de démonstration",
        1,
        tasks.filter((t) => t.key),
      );
      kanban(tasks.filter((t) => t.key));
    } else if (view === "calendar") {
      const head = el(work, "div", "split space");
      el(head, "h3", "", span());
      button(head, "primary pink", "＋ Réunion", () => meetingEdit());
      calendar(false);
    } else {
      const open = tasks.filter(
        (t) =>
          t.status !== 2 &&
          t.project >= 0 &&
          (t.due <= today ||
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
        button(line, "pad", t.paid ? "Terminer" : "✓ +20 pts", () => {
          move(t, 2);
          board();
        });
      });
      const a = el(work, "div", "split space");
      el(a, "h3", "", "Réunions Teams · Démo");
      button(a, "pad", "Voir la semaine →", () => go("calendar"));
      meetings
        .filter((e) => e.day === today)
        .sort((a, b) => a.hour - b.hour)
        .forEach(meetingRow);
    }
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
    if (global)
      button(bar, "primary", "＋ Ticket de démo", () =>
        editor(null, null, true),
      );
    else el(bar, "small", "", "Jira · Démo");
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
          card.draggable = true;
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
            global ? projects[t.project] || "Sans projet" : label(t.due),
          );
          const linked = notes.filter((n) => n.ticket === t && !n.archived);
          if (linked.length)
            button(meta, "smallnote", "✎ " + linked.length, () =>
              openNote(linked[0]),
            );
          else if (t.images.length)
            el(meta, "small", "", t.images.length + " img");
          const bottom = el(card, "div", "split foot");
          const who = el(bottom, "span", "avatar", owners[t.owner].slice(0, 2));
          who.setAttribute("aria-label", owners[t.owner]);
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
  function files(form, existing) {
    let pending = 0;
    function attach(file) {
      if (
        !/^image\/(jpeg|png|gif|webp|avif)$/i.test(file.type) ||
        file.size > 4000000
      ) {
        say("Image incompatible ou supérieure à 4 Mo.");
        return;
      }
      const reader = new FileReader();
      pending++;
      form.querySelector("[type=submit]").disabled = true;
      reader.onload = () => {
        images.push(reader.result);
        previews();
      };
      reader.onerror = () => say("Impossible de lire cette image");
      reader.onloadend = () => {
        if (!--pending) form.querySelector("[type=submit]").disabled = false;
      };
      reader.readAsDataURL(file);
    }
    const images = [...(existing || [])],
      gallery = el(form, "div", "row");
    form.onpaste = (e) => {
      const pics = Array.from(e.clipboardData?.files || []).filter((f) =>
        f.type.startsWith("image/"),
      );
      if (pics.length) {
        e.preventDefault();
        pics.forEach((f) => attach(f));
        previews();
      }
    };
    function previews() {
      gallery.replaceChildren();
      images.forEach((url, i) => {
        const b = button(gallery, "", "", () => {
          images.splice(i, 1);
          previews();
        });
        const img = el(b, "img");
        img.src = url;
        img.alt = "Image " + (i + 1);
        el(b, "small", "", " Retirer ×");
      });
    }
    previews();
    const bar = el(form, "div", "split"),
      up = el(bar, "label", "file", "＋ Images"),
      file = el(up, "input");
    file.type = "file";
    file.accept = "image/*";
    file.multiple = true;
    file.onchange = () => {
      for (const f of file.files) if (f.type.startsWith("image/")) attach(f);
      previews();
      file.value = "";
    };
    el(bar, "button", "primary", "Enregistrer").type = "submit";
    return images;
  }
  function editor(t = null, source = null, isJira = false) {
    panel(
      t?.key
        ? "Jira · " + t.key
        : t
          ? "Mission"
          : isJira
            ? "Ticket Jira de démo"
            : "Nouvelle mission",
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
        [...projects, ...(t?.key || isJira ? ["Sans projet"] : [])],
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
    const imgs = files(f, t?.images || source?.images);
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
      const obj = t || {
        key: isJira ? "DEMO-" + (tasks.length + 1) : "",
        status: 0,
        paid: false,
        source,
      };
      Object.assign(obj, {
        title: title.value.trim(),
        project: +p.value === projects.length ? -1 : +p.value,
        note: note.value,
        images: imgs,
        priority: +pr.value,
        owner: +ow.value,
        due: due.valueAsNumber / 86400000,
      });
      if (!t) tasks.push(obj);
      if (old) slots.splice(slots.indexOf(old), 1);
      if (+plan.value) slots.push({ ...free[+plan.value - 1], task: obj });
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
      "Tickets Jira de démonstration. Chaque ticket appartient à un seul projet dans cette version.",
    );
    const options = tasks.filter((t) => t.key && t.project !== project);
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
        item.event ? "Réunion Teams" : item.ticket?.key || "Note de projet",
      );
    });
    let top = el(sheet, "div", "split");
    el(top, "h3", "", n.title);
    if (!archived) button(top, "primary", "Modifier", () => noteEdit(n));
    let links = el(sheet, "div", "row space");
    if (n.event)
      button(links, "pad", "Teams · " + n.event.title, () =>
        meetingEdit(n.event),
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
      "Réunion Teams",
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
    const images = files(f, n?.images);
    f.onsubmit = (e) => {
      e.preventDefault();
      if (!title.value.trim()) return;
      const obj = n || { project: pid, archived: false };
      Object.assign(obj, {
        title: title.value.trim(),
        body: body.value,
        images,
        event: events[+ev.value - 1],
        ticket: tickets[+tk.value - 1],
      });
      if (!n) notes.unshift(obj);
      openNote(obj);
      say("Note enregistrée dans " + projects[pid]);
    };
  }
  function stamp(a) {
    return label(a.day) + " · " + a.hour + " h – " + (a.hour + 1) + " h";
  }
  function same(a, b) {
    return a.day === b.day && a.hour === b.hour;
  }
  function available(task = null, event = null) {
    const free = [];
    for (let d = week; d < week + 7; d++)
      for (let hour = 9; hour < 18; hour++) {
        let a = { day: d, hour };
        if (
          !meetings.some((e) => e !== event && same(a, e)) &&
          !slots.some((s) => s.task !== task && same(a, s))
        )
          free.push(a);
      }
    const prior = event || slots.find((z) => z.task === task);
    if (prior && !free.some((z) => same(z, prior)))
      free.push({ day: prior.day, hour: prior.hour });
    return free;
  }
  function meetingRow(m) {
    const line = el(work, "div", "split blank space");
    button(line, "details", stamp(m) + " · " + m.title, () => meetingEdit(m));
    button(line, "pad", "＋ Note", () => noteEdit(null, m));
  }
  function meetingEdit(m = null, when = null) {
    panel(m ? "Réunion Teams · Démo" : "Nouvelle réunion · Démo", "edit");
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
      const obj = m || {};
      Object.assign(obj, free[+slot.value], {
        title: title.value.trim(),
        project: +p.value,
        people: people.value,
        body: body.value,
      });
      if (!m) meetings.push(obj);
      day = obj.day;
      close();
      say("Réunion de démo enregistrée · " + stamp(obj));
      board();
    };
  }
  function planAt(when, scoped) {
    panel(stamp(when), "edit");
    const list = tasks.filter(
      (t) =>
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
    button(row, "pad", "＋ Réunion Teams", () => meetingEdit(null, when));
  }
  function calendar(scoped) {
    const row = el(work, "div", "split space"),
      legend = el(row, "div", "row");
    el(legend, "span", "tag jira", "Teams · Démo");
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
          m = meetings.find((m) => same(m, when)),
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
              num ? "✎ " + num + " note" + (num > 1 ? "s" : "") : "Teams",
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

  await sync(
    R,
    () => ({
      projects,
      goals,
      tasks,
      meetings,
      notes,
      slots,
      state,
      objects,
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
        objects,
      }))
        list.splice(0, list.length, ...saved[key]);
      state = saved.state;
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
