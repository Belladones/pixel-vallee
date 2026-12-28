import { depth, elevation } from "../../domain/rooms.js";
import { dims } from "../../domain/navigation.js";

// Le masque des pixels opaques sert à la fois au contour et à la sélection.
// Les halos lumineux ne capturent jamais les clics.
export function roomLayers(scene, ctx) {
  const cache = new WeakMap();
  function sprite(room, o, theme) {
    const z = elevation(room, o);
    const key = [theme, o.x, o.y, o.side, o.rot, z].join("/");
    const old = cache.get(o);
    if (old?.key === key) return old;
    const canvas = document.createElement("canvas");
    const [u, v] = o.side
      ? [176 + o.side * o.x, 68 + o.x / 2 - o.y]
      : scene.P(o.x, o.y, z);
    const left = Math.floor(u) - 76,
      top = Math.floor(v) - 101;
    canvas.width = 152;
    canvas.height = 156;
    const c = canvas.getContext("2d", { willReadFrequently: true });
    c.translate(-left, -top - z);
    scene.context = c;
    scene.seed = 357 + o.i * 37;
    scene.furniture(o);
    scene.context = ctx;
    const image = c.getImageData(0, 0, 152, 156);
    const data = image.data;
    const solid = (i) => data[4 * i + 3] > 185;
    for (let i = 152; i < 152 * 155; i++) {
      if (
        solid(i) ||
        !(solid(i + 1) || solid(i - 1) || solid(i + 152) || solid(i - 152))
      )
        continue;
      data[4 * i] = 39;
      data[4 * i + 1] = 24;
      data[4 * i + 2] = 43;
      data[4 * i + 3] = 155;
    }
    c.putImageData(image, 0, 0);
    const layer = {
      key,
      canvas,
      left,
      top,
      contains(u, v) {
        const x = Math.floor(u - left),
          y = Math.floor(v - top);
        return x >= 0 && x < 152 && y >= 0 && y < 156 && solid(x + 152 * y);
      },
    };
    cache.set(o, layer);
    return layer;
  }
  function sorted(room, list) {
    return list.sort((a, b) => depth(room, a) - depth(room, b));
  }
  function hit(room, list, theme, u, v) {
    return sorted(room, list)
      .reverse()
      .find((o) => sprite(room, o, theme).contains(u, v));
  }
  function draw(room, o, theme, selected) {
    const layer = sprite(room, o, theme);
    const [x, y] = o.side
      ? [176 + o.side * o.x, 68 + o.x / 2 - o.y]
      : scene.P(o.x, o.y, elevation(room, o));
    if (!o.side && o.i !== 5) {
      const [w, d] = dims(o);
      scene.oval(
        x,
        y + 2,
        Math.round((w + d) * 0.47),
        Math.round((w + d) * 0.18),
        "#29142b44",
      );
    }
    if (selected) {
      ctx.save();
      ctx.shadowColor = "#ffdc49";
      ctx.shadowBlur = 6;
      for (let j = 0; j < 3; j++)
        ctx.drawImage(layer.canvas, layer.left, layer.top);
      ctx.restore();
      scene.star(x, y - o.h - 5, "#ffdf53");
    } else ctx.drawImage(layer.canvas, layer.left, layer.top);
  }
  return { sorted, hit, draw };
}
