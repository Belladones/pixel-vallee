import { z } from "zod";
const int = z.int(),
  id = int.nonnegative(),
  title = z.string().trim().min(1).max(150),
  text = z.string().max(200000),
  flag = z.boolean();
const images = z
  .array(
    z
      .string()
      .regex(/^data:image\/(png|jpeg|webp|gif|avif);base64,[A-Za-z0-9+/]+=*$/i),
  )
  .max(50);
const time = { day: int.min(-1000000).max(1000000), hour: int.min(0).max(23) };
const choices = z.array(flag).length(4);
const fields = {
  projects: z.array(title).min(1).max(1000),
  goals: z.array(text),
  project: id,
  tasks: z
    .array(
      z.object({
        title,
        key: z.string().max(64),
        project: int.min(-1),
        status: id.max(2),
        priority: id.max(2),
        owner: id.max(2),
        note: text,
        due: int,
        images,
        paid: flag,
        source: int,
      }),
    )
    .max(10000),
  notes: z
    .array(
      z.object({
        title,
        body: text,
        project: id,
        images,
        pin: flag.optional(),
        archived: flag,
        event: int,
        ticket: int,
      }),
    )
    .max(10000),
  meetings: z.array(
    z.object({ ...time, title, body: text, people: text, project: id }),
  ),
  slots: z.array(z.object({ ...time, task: id })),
  state: z.object({
    name: title,
    kind: id.max(6),
    color: id.max(4),
    hat: id.max(3),
    money: id,
    joy: id.max(100),
    owned: choices,
    on: choices,
    scarf: flag,
  }),
  objects: z
    .array(
      z.object({
        i: id.max(9),
        name: title,
        x: id.max(144),
        y: id.max(144),
        w: id.max(144),
        d: id.max(144),
        h: id.max(144),
        rot: flag,
      }),
    )
    .length(10),
  favorite: int.min(-1).max(2),
  paused: flag,
};
export const sections = Object.keys(fields);
export const workspace = z.strictObject(fields).refine((d) => {
  const ref = (v, list) => v === -1 || (v >= 0 && v < list.length);
  const calendar = [...d.meetings, ...d.slots];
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
});
