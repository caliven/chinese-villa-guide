import assert from "node:assert/strict";
import test from "node:test";
import { BasicViewerShellHost } from "./viewer-shell-host.ts";

test("BasicViewerShellHost accept BuiltScene", () => {
  const events = [];
  const host = new BasicViewerShellHost(state => events.push(state));
  host.accept({ root: { name: "site" }, frame: { position: [1, 2, 3], target: [0, 0, 0] } });
  assert.equal(events.at(-1)?.model?.name, "site");
  host.setExploded(true);
  assert.equal(events.at(-1)?.exploded, true);
  host.setToggles({ roof: false });
  assert.equal(events.at(-1)?.toggles.roof, false);
});
