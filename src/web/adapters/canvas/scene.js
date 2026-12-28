import { dims } from "../../domain/navigation.js";
import { createCompanion } from "./companion.js";
export function createScene({ ctx, bg, getTheme, getState, clean, animation }) {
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
    if (getTheme() === 1) {
      oval(53, 5, 21, 21, "#43306d");
      for (let i = 0; i < 6; i++) star(46 + random(20), random(25) - 5);
    }
    if (getTheme() === 2)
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
    if (getTheme() === 0) {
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
    } else if (getTheme() === 1) {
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
        if (getTheme() === 0)
          wall(s, i * 12, 0, 11, 66, s === 1 ? "#eb9e68" : "#be725a");
        if (getTheme() === 1)
          for (let j = 0; j < 8; j++)
            wall(
              s,
              i * 12 + (j % 2) * 4,
              8 * j + 1,
              11,
              7,
              j % 2 ? "#704275" : "#613969",
            );
        if (getTheme() === 2)
          wall(s, i * 12, 0, 11, 67, s === 1 ? "#423878" : "#362a64");
      }
      wall(s, 0, 0, 144, 7, dark);
      wall(s, 0, 5, 144, 2, getTheme() === 2 ? "#53e4ff" : oak[1]);
      wall(s, 0, 63, 144, 7, dark);
      wall(s, 0, 67, 144, 2, getTheme() === 2 ? "#f75cbd" : oak[0]);
      wall(s, 140, 0, 5, 68, dark);
      wall(s, 141, 1, 2, 65, getTheme() === 2 ? "#6cdeff" : oak[1]);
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
    oval(249, 67, 8, 8, getTheme() === 2 ? "#ffcd68" : cream);
    for (let i = 36; i < 107; i++) {
      let h =
        getTheme() === 2
          ? 5 + Math.floor(4 * Math.sin(Math.floor(i / 6) * 3)) + 6
          : 6 + Math.round(3 * Math.sin(i / 5)) + random(4);
      wall(1, i, 17, 1, h, pick("#488266", "#53397c", "#212557"));
      if (getTheme() === 2 && i % 3 === 0) wall(1, i, 19, 1, 2, "#51fbff");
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
        star(x, y + 4, getTheme() === 2 ? "#71fff7" : cream);
      }
    }
    if (getTheme() === 0) {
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
    } else if (getTheme() === 1) {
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
    if (getState().on[0]) ornament(0, 246, 46);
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
      if (getTheme() === 2) {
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
        if (!getTheme()) plant(u + 14, v - 26);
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
      if (getTheme() === 0) {
        plant(u - 10, v - 30);
        books(u + 2, v - 37, 3);
      }
      if (getTheme() === 1) {
        for (let j = -1; j < 2; j++)
          bottle(
            u + 11 * j,
            v - 35 - 5 * j,
            ["#ff82b4", "#5bffab", "#f9d445"][j + 1],
          );
      }
      if (getTheme() === 2) {
        box(u - 12, v - 49, 25, 15, "#201e48", "#64e9fb");
        r(u - 8, v - 42, 16, 2, "#ff6fd0");
        star(u, v - 42, "#fff495");
      }
    }
    if (i === 3) {
      plant(u, v);
      oval(u - 5, v - 18, 5, 4, "#429865");
      oval(u + 4, v - 19, 4, 6, "#80c972");
      if (getTheme() === 1) star(u, v - 24);
    }
    if (i === 4) {
      part(2, 2, 0, 11, 11, 10);
      part(0, 0, 9, 15, 15, 5, lilac);
    }
    if (i === 6) {
      part(0, 0, 0, 19, 19, 15);
      part(0, 0, 15, 19, 19, 2, white);
      if (getTheme() === 0) ornament(2, u, v - 16);
      else {
        oval(u, v - 18, 8, 2, dark);
        oval(u, v - 25, 8, 8, getTheme() === 1 ? "#ba80fa" : "#69ebff");
        oval(u - 3, v - 28, 2, 2, cream);
        star(u + 5, v - 24);
        glow(u, v - 25, 19, getTheme() === 1 ? "#bf68fd" : "#36ffee");
      }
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
