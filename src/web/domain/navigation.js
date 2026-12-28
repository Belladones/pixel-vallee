export function dims(o) {
  return o.rot ? [o.d, o.w] : [o.w, o.d];
}
export function findPath(critter, dest, objects) {
  const grid = 36,
    id = (x, y) =>
      Math.min(35, Math.max(0, Math.round(x / 4))) +
      grid * Math.min(35, Math.max(0, Math.round(y / 4)));
  let start = id(critter.x, critter.y),
    end = id(dest.x, dest.y),
    queue = [start],
    came = new Map([[start, -1]]),
    solid = objects.filter((o) => ![4, 5, 9].includes(o.i));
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
          return Math.abs(x - o.x) < w / 2 + 3 && Math.abs(y - o.y) < d / 2 + 3;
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
