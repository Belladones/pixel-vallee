export function createCompanion({
  r,
  oval,
  star,
  poly,
  dark,
  cream,
  shade,
  animation,
}) {
  const tones = [
    ["#b193fa", "#7753b5"],
    ["#80e3bf", "#389b92"],
    ["#ffac61", "#c4564d"],
    ["#ff9fc6", "#c2548a"],
    ["#98b7e5", "#4a5488"],
  ];
  function pet(x, y, k, col, custom = true) {
    const { state, sleeping, walking, tick, party } = animation();
    k ??= state.kind;
    col ??= state.color;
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
  return pet;
}
