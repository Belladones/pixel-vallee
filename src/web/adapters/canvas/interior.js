// Palette du bois, du plâtre, du sol et des lumières de chaque univers.
const palettes = [
  {
    sky: "#dcd1c3",
    rim: "#492c2a",
    beam: ["#a15a38", "#793c2c", "#592e25"],
    walls: ["#edce9f", "#fce2be"],
    boards: ["#ac704d", "#b47a54", "#a46a4c", "#c2895a"],
    leaf: ["#294b36", "#4c793c", "#94ad46", "#cbcf69"],
    shine: "#ffbd52",
    ink: "#422d33",
  },
  {
    sky: "#292236",
    rim: "#211b32",
    beam: ["#916078", "#613651", "#39263e"],
    walls: ["#41304d", "#302943"],
    boards: ["#ae7771", "#c18d7e", "#a06b6c", "#d4a08b"],
    leaf: ["#4c334f", "#924968", "#d47383", "#f7a58d"],
    shine: "#ff9856",
    ink: "#291c32",
  },
  {
    sky: "#16152c",
    rim: "#12132a",
    beam: ["#565479", "#333259", "#262441"],
    walls: ["#35365b", "#282a50"],
    boards: ["#554061", "#584565", "#513c59", "#654666"],
    leaf: ["#153952", "#126175", "#2db5ad", "#8cedda"],
    shine: "#56edff",
    ink: "#171730",
  },
];
export function interior({
  r,
  box,
  oval,
  P,
  cube,
  wall,
  glow,
  star,
  plant,
  books,
  bottle,
  random,
  poly,
  getTheme,
}) {
  function shell() {
    const t = getTheme(),
      p = palettes[t];
    r(0, -40, 352, 300, p.sky);
    glow(176, 82, 211, ["#fff3db", "#955372", "#443376"][t]);
    for (let i = 0; i < 10; i++)
      oval(176, 154, 159 - i * 2, 83 - i, "#120e2008");
    cube(0, 0, -13, 144, 144, 13, [p.rim, p.beam[2], p.rim]);
    for (let i = 0; i < 144; i += 9) {
      cube(i, 144, -11, 8, 1, 10, [p.rim, p.beam[1], p.rim]);
      cube(144, i, -11, 1, 8, 10, [p.rim, p.rim, p.beam[2]]);
    }
    const size = [9, 24, 12][t];
    for (let y = 0; y < 144; y += size) {
      for (let x = 0; x < 144;) {
        const w = t ? size : Math.min(144 - x, x ? 42 : 16 + random(29));
        const color = p.boards[random(4)];
        cube(x, y, 0, w - 1, size - 1, 0, [color]);
        cube(x, y, 0, w - 1, 1, 0, ["#ffdfaa38"]);
        for (let j = 0; j < w / 4; j++) {
          const line = t ? 1 : 1 + random(7);
          cube(
            x + random(Math.max(1, w - line)),
            y + random(size - 1),
            0,
            line,
            0.7,
            0,
            [random(2) ? "#ffdfa52e" : "#36152832"],
          );
        }
        if (t === 2 && random(6) === 0) cube(x, y, 0, 5, 1, 0, ["#f48b9688"]);
        x += w;
      }
    }
    for (const side of [-1, 1]) {
      const base = p.walls[side === 1 ? 1 : 0];
      wall(side, 0, 0, 146, 94, p.rim);
      wall(side, 1, 2, 142, 88, base);
      for (let i = 0; i < 144; i++) {
        const u = 176 + side * i,
          v = 68 + i / 2;
        r(
          u,
          v - 90,
          1,
          90,
          "#24112f" +
            Math.floor(10 + 30 * (1 - i / 144) ** 4)
              .toString(16)
              .padStart(2, "0"),
        );
        for (let j = 0; j < 4; j++)
          r(u, v - random(86), 1, 1, random(2) ? "#ffefe121" : "#48153219");
      }
      if (t === 1) {
        for (let i = 0; i < 105; i++) {
          const d = random(141);
          oval(
            176 + side * d,
            68 + d / 2 - random(84),
            1,
            1,
            random(3) ? "#e2b2c055" : "#ffe6ad",
          );
        }
      } else {
        for (let i = 1; i < 144; i += t ? 24 : 8) {
          wall(side, i, 1, 1, t ? 89 : 17, p.rim + "50");
          wall(side, i + 1, 1, 1, t ? 89 : 17, "#ffffed1a");
        }
      }
      wall(side, 0, 0, 144, 5, p.beam[2]);
      wall(side, 0, 5, 144, 2, p.beam[0]);
      wall(side, 0, 86, 145, 5, p.beam[1]);
      wall(
        side,
        0,
        84,
        144,
        2,
        t === 2 ? (side === 1 ? "#ff719e" : "#56ecff") : p.beam[2],
      );
      wall(side, 0, 81, 144, 3, "#2c16302b");
      for (let i = 0; i < 9; i++) {
        const c = i < 5 ? p.beam[0] : p.beam[1];
        wall(side, 0, 91 + i, 145, 1, c);
      }
    }
    for (const [x, y] of [
      [-4, -4],
      [-4, 140],
      [140, -4],
    ])
      cube(x, y, -1, 8, 8, 95, p.beam);
    cube(-5, -5, 92, 9, 154, 6, p.beam);
    cube(-5, -5, 92, 154, 9, 6, p.beam);
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 75; i++) {
        const d = random(137);
        cube(
          j ? d : -4 + random(6),
          j ? -4 + random(6) : d,
          98,
          j ? 7 : 1,
          j ? 1 : 7,
          0,
          [i % 2 ? "#351d3533" : "#ffdfbc24"],
        );
      }
    if (t === 1) {
      for (const side of [-1, 1])
        for (let i = 0; i < 48; i++) {
          const d = random(145);
          foliage(
            176 + side * d,
            -26 + d / 2 + random(10),
            5 + random(8),
            p.leaf,
          );
        }
    }
    glow(181, 129, 98, t === 0 ? "#ffce87" : t === 1 ? "#ffad6e" : "#ff6855");
  }
  function foliage(x, y, n, colors) {
    oval(x, y, n, Math.ceil(n * 0.68), colors[0]);
    for (let j = 0; j < 42; j++) {
      const dx = random(n * 2) - n,
        dy = random(n) - n * 0.55;
      if (dx * dx + dy * dy * 2 > n * n) continue;
      const tone = dy > n * 0.2 ? 1 : dy < 0 ? 2 : 1;
      oval(x + dx, y + dy, 2 + random(3), 2 + random(2), colors[tone]);
      if (random(3) === 0) r(x + dx, y + dy - 2, 3, 1, colors[tone + 1]);
    }
  }
  function wallItem(o) {
    const t = getTheme(),
      p = palettes[t],
      s = o.side,
      a = o.x - o.w / 2,
      z = o.y,
      w = o.w,
      h = o.h;
    const band = (dx, dz, b, height, c) =>
      wall(s, a + dx, z + dz, b, height, c);
    const [x, y] = [176 + s * o.x, 68 + o.x / 2 - z];
    const edge = p.ink;
    if (o.i === 26 || o.i === 29) {
      band(-1, -1, w + 2, h + 2, p.ink);
      band(0, 0, w, h, t === 2 ? "#1b2144" : "#ffe6b4");
      if (t === 0 && o.i === 26) {
        band(0, h - 6, w, 6, "#b95140");
        for (let j = 0; j < 4; j++)
          for (let k = 0; k < 6; k++)
            band(2 + k * 3.5, 2 + j * 4, 2, 2, k === 5 ? "#c76244" : "#89634b");
      } else if (t === 2) {
        const cyan = "#65ffff",
          pink = "#ff679c";
        for (let j = 1; j < w - 2; j += 3) band(j, 3, 1, random(5) + 2, cyan);
        for (let j = 3; j < w - 2; j++)
          band(j, 14 + Math.round(3 * Math.sin(j / 3)), 1, 3, pink);
        band(1, h - 2, w - 2, 1, cyan);
        glow(x, y - 11, 19, pink);
      } else {
        band(1, 1, w - 2, h - 2, t ? "#422d5b" : "#da9569");
        oval(x, y - 14, 5, 5, "#ffcf74");
        oval(x + 2, y - 16, 4, 4, t ? "#422d5b" : "#da9569");
        for (let j = 0; j < 9; j++)
          band(2 + random(w - 4), 2 + random(7), 1, 1, "#fff9ce");
      }
      return;
    }
    if (o.i === 28) {
      oval(x, y - 6, 7, 7, p.ink);
      oval(x, y - 7, 6, 6, p.beam[0]);
      oval(x, y - 7, 5, 5, "#f8ddac");
      r(x, y - 11, 1, 5, edge);
      r(x, y - 7, 3, 1, edge);
      return;
    }
    if (o.i === 27) {
      for (let j = -4; j <= 4; j += 4) {
        const n = 19 + random(14);
        for (let k = 0; k < n; k++) {
          const dx = x + j + Math.round(1.7 * Math.sin(k * 0.45));
          r(dx, y - 30 + k, 1, 2, "#285342");
          if (k % 3 === 0) {
            oval(dx + (k % 2 ? 1 : -1), y - 30 + k, 2, 2, "#345640");
            r(dx, y - 31 + k, 2, 2, p.leaf[1 + random(3)]);
          }
        }
      }
      return;
    }
    if (o.i === 31) {
      band(1, 1, 8, 15, edge);
      band(2, 2, 6, 13, p.shine);
      band(4, 3, 2, 11, "#fff4bf");
      glow(x, y - 8, 20, p.shine);
      return;
    }
    if (o.i === 10) {
      for (let k = 0; k < w; k++) {
        const dx = k - w / 2,
          u = x + s * dx,
          v = y + dx / 2 - 9 + 5 * Math.sin((Math.PI * k) / w);
        r(u, v, 1, 2, edge);
        if (k % 10 === 1) {
          r(u, v, 1, 4, edge);
          oval(u, v + 4, 2, 2, "#fff4bf");
          glow(u, v + 4, 10, p.shine);
        }
      }
      return;
    }
    if (o.i === 14 || o.i === 15) {
      const pot = o.i === 14;
      r(x, y - h, 1, h - 8, p.ink);
      box(x - 3, y - h, 7, 3, p.beam[0], edge);
      if (pot) {
        oval(x, y - 12, 7, 5, p.beam[1]);
        foliage(x, y - 16, 9, p.leaf);
        for (let j = -7; j <= 7; j += 4) {
          const len = 6 + random(13);
          for (let n = 0; n < len; n++) {
            const u = x + j + Math.round(Math.sin(n / 3));
            r(u, y - 12 + n, 1, 2, p.leaf[0]);
            if (n % 3 === 0)
              oval(
                u + (n % 2 ? 1 : -1),
                y - 12 + n,
                2,
                1,
                p.leaf[1 + random(3)],
              );
          }
        }
      } else {
        glow(x, y - 5, 33, p.shine);
        oval(x, y - 4, 5, 5, "#fffbe3");
        for (let n = 0; n <= 9; n++)
          r(
            x - 2 - n,
            y - 15 + n,
            5 + n * 2,
            1,
            n === 9 ? edge : t === 2 ? "#ff657d" : "#994839",
          );
        r(x - 9, y - 7, 18, 1, "#ffca73");
        glow(x, y, 13, p.shine);
      }
      return;
    }
    if (o.i === 12) {
      band(0, -4, w, 6, "#29172745");
      band(-1, 0, w + 2, 4, edge);
      band(0, 1, w, 3, p.beam[0]);
      for (let k = 2; k < w - 2; k += 5) {
        const height = 7 + random(8);
        band(k, 4, 4, height, edge);
        band(
          k,
          4,
          3,
          height - 1,
          ["#a54d44", "#678267", "#e9ab64", "#3c6476"][Math.floor(k / 5) % 4],
        );
        band(k, 6, 3, 1, "#ffe7b0");
      }
      return;
    }
    band(-2, -3, w + 4, h + 5, "#24162d46");
    band(-1, -1, w + 2, h + 2, edge);
    band(0, 0, w, h, p.beam[0]);
    band(2, 2, w - 4, h - 4, p.beam[2]);
    if (o.i === 13) {
      band(3, 3, w - 6, h - 6, "#fff0c4");
      band(4, 4, w - 8, h - 8, ["#81ada3", "#69528d", "#4f457d"][t]);
      for (let k = 4; k < w - 4; k++)
        band(k, 4, 1, 2 + Math.round(4 * Math.abs(Math.sin(k / 4))), p.leaf[1]);
      oval(x + 3, y - 12, 2, 2, "#ffd989");
      return;
    }
    const sky = [
      ["#98c2dc", "#ffd7b1", "#ffe8c7"],
      ["#312755", "#915583", "#ff9983"],
      ["#292550", "#7c4182", "#ff8178"],
    ][t];
    for (let j = 3; j < h - 3; j++)
      band(3, j, w - 6, 1, sky[j > 22 ? 0 : j > 14 ? 1 : 2]);
    oval(x + 10 * s, y - 25, 7, 7, t ? "#fbe8ca" : "#fff7dd");
    glow(x + 10 * s, y - 25, 15, t ? "#ffbaa5" : "#fff5cd");
    for (let k = 4; k < w - 4; k++) {
      const n =
        7 +
        Math.round(5 * Math.sin(k * 0.17) + 4 * Math.abs(Math.cos(k * 0.26)));
      band(k, 3, 1, n, t === 0 ? "#96aea6" : "#574375");
      if (t && random(5) === 0) band(k, 25 + random(13), 1, 1, "#ffe5cf");
    }
    for (let k = 4; k < w - 7; k += 5) {
      const n = 6 + random(16);
      if (t === 2) {
        band(k, 3, 5, n, "#282444");
        for (let j = 5; j < n; j += 3)
          band(k + 1, j, random(3) + 1, 1, random(2) ? "#f76cb1" : "#65eaff");
      } else
        for (let j = 0; j < n; j++)
          band(
            k + 2 - j * 0.11,
            3 + n - j,
            1 + j * 0.24,
            1,
            t ? "#37294d" : "#4e7771",
          );
    }
    for (const k of [w / 3, (2 * w) / 3])
      band(k, 2, 2, h - 4, t ? p.beam[2] : "#ffedcc");
    band(2, 27, w - 4, 2, t ? p.beam[2] : "#ffedcc");
    band(-2, 0, w + 4, 3, t === 2 ? "#60e7fa" : "#ffe3bd");
    glow(x, y - 12, 41, t === 2 ? "#4a7cff" : t ? "#e187be" : "#fff5cd");
  }
  function accent(o) {
    if (o.side) return wallItem(o);
    const t = getTheme(),
      p = palettes[t],
      { i, x, y } = o,
      [u, v] = P(x, y);
    const block = (w, d, z, h, c = p.beam) =>
      cube(x - w / 2, y - d / 2, z, w, d, h, c);
    const light = t === 2 ? "#59f9ff" : "#ffba53";
    if (i === 30) {
      oval(u, v - 5, 5, 6, "#60304b");
      oval(u, v - 6, 4, 5, "#899e9b");
      for (let j = -5; j <= 5; j += 2) {
        const h = 12 + random(8);
        r(u + j, v - h, 1, h - 9, "#49653d");
        oval(u + j, v - h, 2, 2, ["#fd6170", "#ffce51", "#ffe6db"][random(3)]);
        r(u + j, v - h - 1, 1, 1, "#fff");
      }
      return;
    }
    if ((i === 16 || i === 17) && t === 2) {
      const vending = i === 16;
      const h = vending ? 48 : 38;
      block(o.w, o.d, 0, h, ["#747398", "#33335d", "#232343"]);
      block(o.w + 1, o.d + 1, h, 2, ["#8b85a8", "#ef5b9c", "#67487e"]);
      const face = (dx, z, w, b, c) =>
        cube(x + o.w / 2, y - o.d / 2 + dx, z, 1, w, b, [c, c, c]);
      const side = (dx, z, w, b, c) =>
        cube(x - o.w / 2 + dx, y + o.d / 2, z, w, 1, b, [c, c, c]);
      side(1, 1, o.w - 2, h - 2, "#1c2040");
      side(2, 4, 1, h - 7, "#ff4e97");
      for (let j = 0; j < 4; j++) side(5, j * 2 + 5, 9, 1, "#55547b");
      side(5, h - 16, 3, 12, "#736bd6");
      side(8, h - 12, 7, 3, "#736bd6");
      face(1, 2, o.d - 2, h - 4, p.ink);
      if (vending) {
        face(2, 15, 20, 30, "#319bc7");
        for (let j = 0; j < 3; j++) {
          face(2, 15 + j * 10, 20, 2, "#9cffff");
          for (let k = 0; k < 5; k++) {
            face(
              3 + k * 4,
              17 + j * 10,
              3,
              6,
              ["#ff8589", "#49eede", "#7867cb", "#c5fffa"][(j + k) % 4],
            );
            face(4 + k * 4, 21 + j * 10, 1, 3, "#defafa");
          }
        }
        face(7, 5, 12, 4, "#3d4162");
        face(2, 8, 2, 4, "#ff5276");
        glow(u + 9, v - 23, 24, light);
      } else {
        face(2, 18, 15, 15, "#4f2672");
        face(3, 34, 13, 2, "#ff7ac4");
        for (let k = 0; k < 12; k++)
          face(4 + k, 21 + Math.floor(4 * Math.sin(k * 0.5)), 1, 2, "#64ffea");
        cube(x + 10, y - 9, 13, 5, 18, 2, p.beam);
        face(2, 18, 15, 15, "#4f2672");
        face(3, 19, 13, 13, "#171c45");
        for (let k = 0; k < 11; k++)
          face(5 + k, 24 + Math.floor(3 * Math.cos(k * 0.7)), 1, 2, "#67eafb");
        r(u + 16, v - 10, 2, 5, "#16162c");
        oval(u + 16, v - 11, 2, 2, "#ff607d");
        glow(u + 13, v - 14, 17, "#ff46b3");
      }
      return;
    }
    if (i === 16) {
      block(16, 16, 0, 10);
      block(19, 19, 8, 3);
      for (let j = 0; j < 34; j++) {
        const dx = Math.round(4 * Math.sin(j / 6));
        r(u + dx - 4, v - 10 - j, 7, 1, p.ink);
        r(u + dx - 2, v - 10 - j, 3, 1, "#965344");
      }
      for (let [a, b, n] of [
        [-11, 34, 12],
        [12, 37, 11],
        [0, 47, 16],
        [-6, 40, 9],
      ])
        foliage(u + a, v - b, n, p.leaf);
      return;
    }
    if (i === 17) {
      if (t === 0) {
        block(17, 17, 0, 4);
        block(13, 13, 4, 22, ["#69565c", "#493943", "#392b3b"]);
        block(17, 17, 25, 3);
        block(5, 5, 28, 21, ["#8f7271", "#51404a", "#392b3a"]);
        box(u - 7, v - 17, 15, 14, "#60253b", p.ink);
      } else {
        oval(u, v, 17, 8, p.ink);
        for (let j = 0; j < 12; j++) {
          const a = (j * Math.PI) / 6;
          oval(u + Math.cos(a) * 13, v + Math.sin(a) * 6, 4, 3, "#84534d");
          oval(u + Math.cos(a) * 13, v + Math.sin(a) * 6 - 2, 3, 2, "#c4896d");
        }
      }
      for (let j = 0; j < 5; j++) {
        const dx = j * 3 - 6,
          h = 5 + random(9);
        oval(u + dx, v - 6, 3, h, "#ff7237");
        oval(u + dx, v - 5, 2, 6, "#ffda58");
      }
      glow(u, v - 8, 43, "#ff9145");
      glow(u, v - 5, 14, "#ffe768");
      return;
    }
    if (i === 18) {
      block(30, 15, 0, 7);
      block(32, 17, 6, 2);
      block(29, 14, 8, 1, [p.ink]);
      for (let j = 0; j < 7; j++) {
        const a = j * 4 - 12,
          b = v - 10 + a * 0.5;
        foliage(u + a, b, 4, ["#244452", "#476559", "#84a456", "#dfd369"]);
        const c = [light, "#ff8395", "#fff6ca"][j % 3];
        r(u + a, b - 7, 1, 5, "#38523e");
        oval(u + a, b - 8, 2, 2, c);
        r(u + a, b - 8, 1, 1, p.ink);
      }
      return;
    }
    if (i === 19 || i === 22) {
      plant(u, v);
      if (i === 19)
        foliage(u, v - 13, 8, ["#203e39", "#528337", "#7ea544", "#c7d66b"]);
    }
    if (i === 20) {
      if (t === 2) {
        block(10, 16, 0, 1);
        cube(x - 5, y - 8, 0, 2, 16, 13, ["#676087", p.ink, p.ink]);
        for (let j = 0; j < 4; j++)
          cube(x - 3, y - 6, 2 + j * 3, 1, 5 + random(7), 1, [
            light,
            light,
            light,
          ]);
        glow(u, v - 7, 13, light);
      } else {
        block(13, 16, 0, 2);
        for (let n of [-4, 4])
          cube(x - 6, y + n - 3.5, 2, 12, 7, 1, [
            "#fff3cc",
            "#cb956f",
            "#ffe1a3",
          ]);
        for (let n of [-6, 2])
          for (let j = 0; j < 4; j++)
            cube(x - 4 + j * 2, y + n, 3, 1, 4, 0, ["#bd9171"]);
      }
    }
    if (i === 21) {
      if (t === 0) {
        r(u - 2, v - 13, 4, 12, p.ink);
        for (let j = 0; j < 9; j++)
          r(
            u - 5 - j / 2,
            v - 17 + j,
            10 + j,
            1,
            j === 8 ? "#8b5034" : "#ffb545",
          );
        oval(u, v - 9, 6, 2, "#fff4af");
      } else {
        oval(u, v - 7, 8, 8, p.ink);
        oval(u, v - 8, 7, 7, t === 1 ? "#c392fc" : light);
        star(u - 2, v - 10, "#fff");
      }
      glow(u, v - 9, 27, t === 1 ? "#d986ff" : light);
    }
    if (i === 23) {
      if (t === 1) {
        bottle(u, v, "#76ffdb");
        return;
      }
      box(u - 4, v - 14, 9, 15, light, p.ink);
      r(u - 2, v - 12, 3, 10, "#fff6b8");
      r(u - 5, v - 15, 11, 2, p.ink);
      glow(u, v - 7, 16, light);
    }
    if (i === 24) books(u - 5, v, 3);
    if (i === 25) {
      block(17, 17, 0, 5);
      block(18, 18, 4, 4, ["#ebaa59", "#bd6740", "#87474b"]);
      for (let j = -6; j <= 6; j += 6) {
        cube(x + j, y - 9, 8, 2, 18, 0, ["#ffe5a9"]);
        cube(x - 9, y + j, 8, 18, 2, 0, ["#ffe5a9"]);
      }
    }
  }
  return { shell, accent };
}
