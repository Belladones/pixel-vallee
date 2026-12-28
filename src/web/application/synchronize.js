import { encode, decode } from "./codec.js";
// snapshot et restore exposent le modèle. write enregistre une révision.
export async function synchronize({
  initial,
  snapshot,
  restore,
  write,
  notify,
}) {
  let version = initial.version,
    last = {},
    busy = false,
    dirty = false,
    blocked = false;
  if (initial.data) {
    restore(decode(initial.data));
    last = structuredClone(encode(snapshot()));
  }
  function save() {
    dirty = true;
    if (!busy && !blocked) queueMicrotask(flush);
  }
  async function flush() {
    if (busy || blocked) return;
    busy = true;
    try {
      while (dirty) {
        dirty = false;
        const next = structuredClone(encode(snapshot()));
        const changes = Object.fromEntries(
          Object.entries(next).filter(
            ([k, v]) => JSON.stringify(last[k]) !== JSON.stringify(v),
          ),
        );
        if (!Object.keys(changes).length) continue;
        notify("saving");
        const result = await write({ version, changes });
        version = result.version;
        last = next;
        notify("saved");
      }
    } catch (e) {
      dirty = true;
      blocked = e.reason === "conflict";
      notify(e.reason || "unavailable");
    } finally {
      busy = false;
    }
  }
  if (!initial.data) {
    dirty = true;
    await flush();
  }
  return { save, pending: () => dirty || busy };
}
