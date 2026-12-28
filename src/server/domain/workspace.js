export function consistent(d) {
  const ref = (v, list) => v === -1 || (v >= 0 && v < list.length);
  const calendar = [...d.meetings.filter((m) => !m.teamsId), ...d.slots];
  return (
    d.project < d.projects.length &&
    [...d.tasks, ...d.notes, ...d.meetings].every((x) =>
      ref(x.project, d.projects),
    ) &&
    d.tasks.every((t) => ref(t.source, d.notes)) &&
    d.notes.every((n) => ref(n.ticket, d.tasks) && ref(n.event, d.meetings)) &&
    d.slots.every((s) => ref(s.task, d.tasks)) &&
    new Set(calendar.map((x) => x.day + "-" + x.hour)).size ===
      calendar.length &&
    d.objects.every((o, i) => o.i === i)
  );
}
