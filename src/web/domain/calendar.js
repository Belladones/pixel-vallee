export function same(a, b) {
  return a.day === b.day && a.hour === b.hour;
}
export function availableSlots(
  { meetings, slots, week },
  task = null,
  event = null,
) {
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
