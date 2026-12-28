import { mergeRemote } from "../domain/import.js";
export function importWorkspace(service, load) {
  return async (id, kind, command) => {
    const { week, version } = command ?? {};
    if (
      !Number.isInteger(version) ||
      !Number.isInteger(week) ||
      Math.abs(week) > 999990
    )
      return { error: "format" };
    const current = await service.read(id);
    if (!current.data || version !== current.version)
      return { error: "conflict" };
    let items;
    try {
      items = await load(kind, id, week);
    } catch (e) {
      return { error: e.reason || "upstream" };
    }
    const changes = mergeRemote(current.data, kind, items, week);
    const result = await service.update(id, { version, changes });
    if (result.error) return result;
    return {
      ...result,
      count: items.length,
      data: { ...current.data, ...changes },
    };
  };
}
