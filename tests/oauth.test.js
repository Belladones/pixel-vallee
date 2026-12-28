import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, stat, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  access,
  exchange,
  settings,
} from "../src/server/adapters/integrations/oauth.js";

for (const kind of ["jira", "teams"]) {
  test(
    kind + " · échange, renouvellement et séparation des espaces",
    async (t) => {
      const folder = await mkdtemp(join(tmpdir(), "pixel-test-"));
      t.after(() => rm(folder, { recursive: true, force: true }));
      const c = settings(kind, {
        JIRA_CLIENT_ID: "test",
        JIRA_CLIENT_SECRET: "test",
        MS_CLIENT_ID: "test",
        MS_CLIENT_SECRET: "test",
        SYNC_TOKEN_DIR: folder,
      });
      const requests = [];
      t.mock.method(globalThis, "fetch", async (url, options) => {
        assert.equal(url, c.token);
        const params =
          kind === "jira"
            ? JSON.parse(options.body)
            : Object.fromEntries(options.body);
        requests.push(params);
        return Response.json({
          access_token: "test" + requests.length,
          refresh_token: "refresh" + requests.length,
          expires_in: requests.length === 1 ? 10 : 3600,
        });
      });
      await exchange(c, { grant_type: "authorization_code", code: "test" });
      assert.equal((await stat(c.file)).mode & 0o777, 0o600);
      assert.equal(await access(c), "test2");
      assert.equal(await access(c), "test2");
      assert.equal(requests.length, 2);
      assert.equal(requests[1].refresh_token, "refresh1");
      assert.equal(
        JSON.parse(await readFile(c.file, "utf8")).refresh,
        "refresh2",
      );
      await assert.rejects(
        access({ ...c, workspace: "autre" }),
        /configuration/,
      );
    },
  );
}
