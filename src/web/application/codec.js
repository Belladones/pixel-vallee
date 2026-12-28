// Restore object references after JSON transport without duplicating linked records.
export function encode(d) {
  return {
    ...d,
    tasks: d.tasks.map((t) => ({ ...t, source: d.notes.indexOf(t.source) })),
    notes: d.notes.map((n) => ({
      ...n,
      event: d.meetings.indexOf(n.event),
      ticket: d.tasks.indexOf(n.ticket),
    })),
    slots: d.slots.map((s) => ({ ...s, task: d.tasks.indexOf(s.task) })),
  };
}
export function decode(d) {
  for (const t of d.tasks) t.source = d.notes[t.source] ?? null;
  for (const n of d.notes) {
    n.event = d.meetings[n.event];
    n.ticket = d.tasks[n.ticket];
  }
  for (const s of d.slots) s.task = d.tasks[s.task];
  return d;
}
