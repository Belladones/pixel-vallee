import { importWorkspace } from "./src/server/application/import.js";
import { providers } from "./src/server/adapters/integrations/providers.js";
import { pathToFileURL } from "node:url";
import { config, keys } from "./src/server/config.js";
import { createApi } from "./src/server/adapters/http/api.js";
import { sqlite } from "./src/server/adapters/persistence/sqlite.js";
import { postgres } from "./src/server/adapters/persistence/postgres.js";
import { validate, sections } from "./src/server/adapters/validation.js";
import { workspaces } from "./src/server/application/workspaces.js";

export async function api(c = config, load = providers(process.env)) {
  const entries = keys(c);
  const repository = await (c.DATABASE_URL ? postgres : sqlite)(c);
  const maxBytes = c.MAX_BYTES;
  const service = workspaces({ repository, validate, maxBytes });
  const server = createApi({
    pull: importWorkspace(service, load),
    entries,
    service,
    sections,
    maxBytes,
    ready: repository.ready,
  });
  server.on("close", repository.close);
  return server;
}
if (import.meta.url === pathToFileURL(process.argv[1]).href)
  (await api()).listen(config.API_PORT, config.API_HOST);
