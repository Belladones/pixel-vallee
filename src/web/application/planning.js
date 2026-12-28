// Les liens en mémoire reposent sur l'identité des objets. Une modification
// conserve donc l'objet initial, même quand son créneau change.
export function planning({ tasks, meetings, notes, slots }) {
  return {
    saveNote(note, fields) {
      const saved = Object.assign(note ?? { archived: false }, fields);
      if (!note) notes.unshift(saved);
      return saved;
    },
    saveMeeting(meeting, time, fields) {
      const saved = Object.assign(meeting ?? {}, time, fields);
      if (!meeting) meetings.push(saved);
      return saved;
    },
    saveMission(task, { source, isJira, time, fields }) {
      const saved = task ?? {
        key: isJira ? "DEMO-" + (tasks.length + 1) : "",
        status: 0,
        paid: false,
        source,
      };
      Object.assign(saved, fields);
      if (!task) tasks.push(saved);
      const old = slots.findIndex((slot) => slot.task === saved);
      if (old !== -1) slots.splice(old, 1);
      if (time) slots.push({ ...time, task: saved });
      return saved;
    },
  };
}
