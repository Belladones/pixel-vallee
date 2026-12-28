export function same(a, b) {
  return a.day === b.day && a.hour === b.hour;
}
export function occupied(meeting, slot) {
  if (meeting.inactive) return false;
  if (!meeting.teamsId) return same(meeting, slot);
  const start = slot.day * 1440 + slot.hour * 60;
  return (
    start + 60 > meeting.day * 1440 + meeting.hour * 60 + meeting.minute &&
    start < meeting.endDay * 1440 + meeting.endHour * 60 + meeting.endMinute
  );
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
        !meetings.some((e) => e !== event && occupied(e, a)) &&
        !slots.some((s) => s.task !== task && same(a, s))
      )
        free.push(a);
    }
  const prior = event || slots.find((z) => z.task === task);
  if (prior && !free.some((z) => same(z, prior)))
    free.push({ day: prior.day, hour: prior.hour });
  return free;
}
