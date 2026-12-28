// Paysage déterministe pour la bannière. Le texte occupe la rive gauche.
export function valley(canvas, night) {
  const ctx = canvas.getContext("2d");
  let seed = 71;
  const rand = (n) =>
    Math.floor(((seed = (seed * 16807) % 2147483647) / 2147483647) * n);
  function rect(x, y, w, h, c) {
    ctx.fillStyle = c;
    ctx.fillRect(Math.floor(x), Math.floor(y), w, h);
  }
  function disk(x, y, r, c) {
    for (let i = -r; i <= r; i++) {
      const w = Math.round(Math.sqrt(r * r - i * i));
      rect(x - w, y + i, 2 * w + 1, 1, c);
    }
  }
  const sky = night
    ? ["#382e64", "#534784", "#916997", "#dc979e"]
    : ["#b8b6ff", "#e1ccff", "#ffdbdb", "#ffe7b5"];
  sky.forEach((c, i) => rect(0, i * 13, 420, 14, c));
  disk(309, 28, 14, night ? "#ffffcc" : "#fff7c0");
  if (night) disk(304, 24, 12, sky[1]);
  for (let i = 0; i < 42; i++) {
    const x = rand(420),
      y = rand(34);
    rect(x, y, 1, 1, "#fffde5");
    if (i % 5 === 0) {
      rect(x - 1, y, 3, 1, "#fffde5");
      rect(x, y - 2, 1, 5, "#fffde5");
    }
  }
  for (const [x, y] of [
    [177, 30],
    [239, 12],
    [272, 32],
    [322, 19],
    [383, 9],
  ]) {
    for (let j = 0; j < 7; j++) {
      const h = rand(6) + 1;
      rect(x + j * 5, y - h, 11, h, night ? "#a995d6" : "#fff6dc");
    }
    rect(x - 6, y, 54, 1, "#ffe7e6");
  }
  for (let x = 0; x < 420; x++) {
    const d = Math.min(
      Math.abs(247 - x),
      Math.abs(359 - x),
      Math.abs(176 - x) + 13,
    );
    const y = Math.floor(23 + d * 0.56 + Math.sin(x * 0.32) * 1.5 + rand(2));
    rect(x, y, 1, 46, night ? "#665995" : "#ac90da");
    if (d < 13)
      rect(
        x,
        y,
        1,
        Math.max(1, 10 - d + rand(4)),
        night ? "#c3acdf" : "#ffedef",
      );
    rect(
      x,
      44 + Math.round(6 * Math.cos(x * 0.06)) + rand(3),
      1,
      30,
      night ? "#453a72" : "#816fbc",
    );
  }
  rect(0, 55, 420, 31, night ? "#8275ba" : "#89c7df");
  for (let i = 0; i < 110; i++)
    rect(200 + rand(219), 55 + rand(28), 1 + rand(8), 1, "#fff4ee66");
  for (let i = 0; i < 14; i++)
    rect(300 + rand(11), 55 + rand(24), 2 + rand(10), 1, "#ffe9b2");
  function pine(x, y, h, dark, light) {
    rect(x - 1, y - h, 2, h, "#503661");
    for (let i = 1; i < h - 2; i++) {
      const w = Math.floor(i * 0.24 + (i % 6) * 0.52);
      rect(x - w, y - h + i, 2 * w + 1, 1, dark);
      rect(x - w, y - h + i, w, 1, light);
    }
  }
  for (let x = 185; x < 420; x += 4) {
    const y = Math.round(67 + 7 * Math.sin(x * 0.047));
    if (x > 274 && x < 337) continue;
    rect(x, y, 5, 30, "#407684");
    rect(x, y, 5, 3, "#84c68e");
    if (x < 254 || x > 374) pine(x, y, 7 + rand(19), "#346373", "#528d87");
  }
  // Maison de la colline, colombages, tuiles et fenêtres éclairées
  rect(337, 44, 31, 19, "#733d59");
  rect(339, 45, 16, 15, "#ffcf94");
  rect(357, 44, 9, 16, "#bf665b");
  rect(359, 29, 5, 13, "#633e63");
  rect(358, 28, 7, 2, "#a45760");
  for (let i = 0; i < 16; i++) {
    rect(347 - i, 30 + i, 18 + 2 * i, 1, "#623955");
    rect(349 - i, 30 + i, 2 * i, 1, "#ffd694");
    rect(348 + i, 30 + i, 14, 1, i % 4 ? "#dd5451" : "#ff9361");
  }
  rect(343, 50, 7, 13, "#733d59");
  rect(345, 51, 3, 5, "#fff497");
  rect(359, 49, 5, 7, "#ffda65");
  rect(361, 49, 1, 7, "#9f4f51");
  disk(347, 41, 2, "#854662");
  rect(346, 40, 3, 3, "#fff38d");
  for (let i = 0; i < 4; i++)
    rect(361 + i * 3, 24 - i * 4, 4 + i, 2, "#fff6ebbb");
  for (const x of [215, 229, 246, 378, 393, 405, 418])
    pine(x, 78, 25 + rand(38), "#2b405e", "#366266");
  for (let x = 0; x < 420; x++) {
    let y = Math.round(79 + 5 * Math.cos(x * 0.053));
    rect(x, y, 1, 20, "#346060");
    rect(x, y, 1, rand(6) + 2, "#69ae75");
    if (rand(5) === 0)
      rect(x, y - rand(3), 2, 2, rand(2) ? "#ffacce" : "#ffe092");
  }
  if (night) rect(0, 0, 420, 90, "#16154638");
}
