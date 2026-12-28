import { consistent } from "../domain/workspace.js";

/**
 * Port de persistance. Une écriture doit comparer la version et enregistrer
 * atomiquement, y compris pour la création à la version zéro.
 * @typedef {object} WorkspaceRepository
 * @property {(id:string) => Promise<{version:number,data:object|null}>} read
 * @property {(id:string, expected:number, data:object) => Promise<number|undefined>} write
 */

/**
 * @param {object} ports
 * @param {WorkspaceRepository} ports.repository
 * @param {(data:object) => {data:object}|{path:Array}} ports.validate
 * @param {number} ports.maxBytes
 */
export function workspaces({ repository, validate, maxBytes }) {
  return {
    async read(id, section) {
      const { version, data } = await repository.read(id);
      return { version, data: section ? (data?.[section] ?? null) : data };
    },
    async update(id, command) {
      if (
        !Number.isInteger(command?.version) ||
        !command.changes ||
        typeof command.changes !== "object" ||
        Array.isArray(command.changes)
      )
        return { error: "format" };
      const current = await repository.read(id);
      if (command.version !== current.version) return { error: "conflict" };
      const result = validate({ ...current.data, ...command.changes });
      if (!result.data || !consistent(result.data))
        return { error: "invalid_workspace", path: result.path ?? [] };
      if (
        new TextEncoder().encode(JSON.stringify(result.data)).length > maxBytes
      )
        return { error: "too_large" };
      const version = await repository.write(id, current.version, result.data);
      return version ? { version } : { error: "conflict" };
    },
  };
}
