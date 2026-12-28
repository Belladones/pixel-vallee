import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { registerHooks } from "node:module";

for (const side of ["server", "web"]) {
  test(`Dépendances du cœur ${side} limitées au domaine et à l’application`, async (t) => {
    const root = new URL("../src/" + side + "/", import.meta.url);
    const domain = new URL("domain/", root).href;
    const application = new URL("application/", root).href;
    const hooks = registerHooks({
      resolve(specifier, context, next) {
        const result = next(specifier, context);
        const parent = context.parentURL ?? "";
        if (parent.startsWith(domain) || parent.startsWith(application)) {
          assert.ok(
            result.url.startsWith(domain) ||
              (parent.startsWith(application) &&
                result.url.startsWith(application)),
            `${parent} ne doit pas importer ${specifier}`,
          );
        }
        return result;
      },
    });
    t.after(() => hooks.deregister());
    for (const folder of [domain, application]) {
      for (const name of readdirSync(new URL(folder), { recursive: true })) {
        if (name.endsWith(".js")) await import(new URL(name, folder));
      }
    }
  });
}
