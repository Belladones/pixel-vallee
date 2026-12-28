export function dailyPlan({ tasks, meetings, slots }, today) {
  const planned = new Map(
    slots.filter((s) => s.day === today).map((s) => [s.task, s]),
  );
  const missions = tasks
    .filter(
      (t) =>
        !t.inactive &&
        t.project >= 0 &&
        (planned.has(t) ||
          t.due === today ||
          (t.status !== 2 && t.due != null && t.due < today)),
    )
    .sort(
      (a, b) =>
        Number(a.status === 2) - Number(b.status === 2) ||
        a.priority - b.priority ||
        (a.due ?? Infinity) - (b.due ?? Infinity),
    );
  const events = [
    ...meetings.filter((m) => !m.inactive && m.day === today),
    ...missions.filter((t) => planned.has(t)).map((t) => planned.get(t)),
  ].sort((a, b) => a.hour - b.hour || (a.minute ?? 0) - (b.minute ?? 0));
  return {
    missions,
    events,
    done: missions.filter((t) => t.status === 2).length,
  };
}
