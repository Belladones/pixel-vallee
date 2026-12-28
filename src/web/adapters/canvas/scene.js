import { interior } from "./interior.js";
import { dims } from "../../domain/navigation.js";
import { createCompanion } from "./companion.js";
export function createScene({ ctx, bg, getTheme, clean, animation }) {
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
  const pick = (a, b, c) => [a, b, c][getTheme()];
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
  function bottle(x, y, f) {
    box(x - 4, y - 8, 9, 9, "#cdb1ff");
    box(x - 2, y - 12, 5, 6, "#efd2b9");
    r(x - 3, y - 5, 7, 4, f);
    r(x - 2, y - 7, 1, 4, cream);
    r(x - 1, y - 12, 3, 2, wood);
  }
  const { shell, accent } = interior({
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
  });
  function backdrop() {
    C = bg.getContext("2d");
    C.setTransform(1, 0, 0, 1, 0, 40);
    seed = 1829;
    oak = pick(
      ["#ffe1ab", "#c18250", "#9a573b"],
      ["#cd8064", "#915252", "#643749"],
      ["#726d9a", "#54527b", "#312f54"],
    );
    lilac = pick(
      ["#fff0c8", "#dba076", "#996354"],
      ["#a975a9", "#864c76", "#663752"],
      ["#cb628a", "#9c436c", "#622b55"],
    );
    shell();
    C = ctx;
    clean();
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
      for (let j = 2; j < 66; j += 3)
        for (const edge of [-2, 57]) part(j, edge, 1, 1, 2, 0, [cream]);
      for (let j = 0; j < 120; j++)
        part(8 + random(48), 8 + random(40), 1, 2, 1, 0, [
          random(2) ? "#7a344619" : "#ffffff39",
        ]);
      for (let n = 0; n < 5; n++)
        for (const d of [4, 51]) part(10 + 11 * n, d, 1, 3, 2, 0, [wood]);
      if (getTheme() === 1) {
        for (const rad of [21, 18, 12, 11, 6])
          oval(u, v, rad, Math.floor(rad / 2), rad % 2 ? "#ecc67d" : "#614672");
        star(u, v, cream);
      } else if (getTheme() === 2) {
        for (let j = 0; j < 5; j++)
          part(15 + j * 8, 12, 1, 3, 33, 0, ["#ed87a2"]);
      }
      return;
    }
    if (i === 32) {
      part(0, 0, 0, 12, 26, 3, white);
      part(1, 1, 3, 10, 24, 1, white);
      return;
    }
    if (i >= 10) {
      accent(o);
      return;
    }
    if (i === 0) {
      for (const dx of [1, 18])
        for (const dy of [1, 47]) part(dx, dy, 0, 4, 4, 17);
      part(1, 1, 2, 20, 13, 15);
      part(1, 38, 2, 20, 13, 15);
      for (const d of [2, 39])
        for (const h of [3, 9]) {
          part(21, d, h, 1, 11, 5, white);
          part(22, d + 4, h + 2, 1, 3, 1, [wood, wood, dark]);
        }
      part(0, 0, 16, 23, 52, 4);
      part(0, 0, 20, 23, 1, 0, [cream]);
    }
    if (i === 1) {
      part(0, 0, 0, 60, 36, 8);
      part(55, 0, 7, 5, 36, 20);
      part(1, 1, 8, 54, 34, 6, white);

      part(0, 0, 11, 36, 36, 6, lilac);
      part(32, 0, 16, 5, 36, 2, white);
      for (let j = 1; j < 34; j += 7) {
        part(j, 0, 17, 3, 36, 0, ["#de906b79"]);
        part(0, j, 17, 32, 3, 0, ["#be60495c"]);
        part(j, 35, 11, 3, 1, 6, ["#9b5147", "#9b5147", "#b66255"]);
      }
    }
    if (i === 2) {
      part(0, 0, 0, 18, 42, 33, [light, shade, dark]);
      for (let j = 0; j < 2; j++) {
        part(0, 0, 2 + j * 15, 19, 42, 2);
        for (let k = 0; k < 9; k++) {
          const f = ["#ae544a", "#508373", "#835279", "#d0a054"][k % 4];
          part(15, 2 + k * 4, 4 + j * 15, 4, 3, 7 + ((j + k) % 5), [
            cream,
            f,
            f,
          ]);
          part(19, 2 + k * 4, 6 + j * 15, 1, 2, 1, [cream, cream, cream]);
        }
      }
      for (const k of [0, 20, 40]) part(17, k, 1, 3, 2, 31);
      part(0, 0, 32, 19, 43, 3);
    }
    if (i === 3) {
      plant(u, v);
      oval(u - 5, v - 18, 5, 4, "#429865");
      oval(u + 4, v - 19, 4, 6, "#80c972");
      if (getTheme() === 1) star(u, v - 24);
    }
    if (i === 4) {
      part(2, 1, 1, 11, 13, 9, white);
      part(12, 1, 2, 3, 13, 17);
      part(12, 1, 17, 3, 13, 3, white);

      part(0, 0, 9, 12, 15, 4, lilac);
    }
    if (i === 6) {
      part(0, 0, 0, 19, 19, 15);
      part(0, 0, 15, 19, 19, 2, white);
      part(19, 2, 8, 1, 15, 5, white);
      part(20, 8, 10, 1, 3, 1, [wood, wood, dark]);
    }
    if (i >= 7) ornament(i - 6, u, v);
  }
  const pet = createCompanion({
    r,
    oval,
    star,
    poly,
    dark,
    cream,
    shade,
    animation,
  });
  return {
    get context() {
      return C;
    },
    set context(value) {
      C = value;
    },
    set seed(value) {
      seed = value;
    },
    r,
    box,
    oval,
    star,
    random,
    ornament,
    wood,
    cream,
    P,
    poly,
    cube,
    pick,
    glow,
    tree,
    bush,
    city,
    backdrop,
    furniture,
    pet,
  };
}
