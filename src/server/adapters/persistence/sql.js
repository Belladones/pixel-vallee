// One atomic compare-and-swap per workspace, including on separate API replicas.
export async function sqlRepository(run, close) {
  await run(
    "CREATE TABLE IF NOT EXISTS workspaces (id TEXT PRIMARY KEY, version INTEGER NOT NULL, payload TEXT NOT NULL)",
  );
  return {
    close,
    ready: () => run("SELECT 1"),
    async read(id) {
      const row = await run(
        "SELECT version,payload FROM workspaces WHERE id=$1",
        [id],
      );
      return row
        ? { version: row.version, data: JSON.parse(row.payload) }
        : { version: 0, data: null };
    },
    async clear(id, version) {
      return run(
        "UPDATE workspaces SET version=version+1,payload='null' WHERE id=$1 AND version=$2 RETURNING id",
        [id, version],
      );
    },
    async write(id, version, data) {
      const json = JSON.stringify(data);
      const row =
        version === 0
          ? await run(
              "INSERT INTO workspaces(id,version,payload) VALUES ($1,1,$2) ON CONFLICT(id) DO NOTHING RETURNING version",
              [id, json],
            )
          : await run(
              "UPDATE workspaces SET payload=$1, version=version+1 WHERE id=$2 AND version=$3 RETURNING version",
              [json, id, version],
            );
      return row?.version;
    },
  };
}
