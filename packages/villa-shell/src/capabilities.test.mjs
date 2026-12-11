import test from "node:test";
import assert from "node:assert/strict";
import { defaultCapabilities, visibleTabs } from "./capabilities.ts";
import { clearPluginRegistry, registerPlugin, setActivePlugin, listPlugins } from "./registry.ts";
import { productTabsHtml } from "./chrome.ts";

test("核心标签始终含场地与户型；日照随 capabilities", () => {
  const base = defaultCapabilities();
  assert.deepEqual(visibleTabs(base), ["model", "floor", "originals"]);
  const withSun = { ...base, sun: true, realScene: true, review: true, sources: true };
  assert.deepEqual(visibleTabs(withSun), [
    "model", "floor", "sun", "real", "review", "sources", "originals",
  ]);
});

test("注册表可切换活动插件", () => {
  clearPluginRegistry();
  registerPlugin({
    meta: { id: "a", title: "A", shortTitle: "A", entryPath: "/a/" },
    capabilities: defaultCapabilities(),
    createDocumentPort: () => { throw new Error("n/a"); },
    buildSite: () => ({ root: null }),
  });
  registerPlugin({
    meta: { id: "b", title: "B", shortTitle: "B", entryPath: "/b/" },
    capabilities: { ...defaultCapabilities(), sun: true },
    createDocumentPort: () => { throw new Error("n/a"); },
    buildSite: () => ({ root: null }),
  });
  assert.equal(listPlugins().length, 2);
  assert.equal(setActivePlugin("b").meta.id, "b");
  clearPluginRegistry();
});

test("productTabsHtml 含 active 与日照按钮", () => {
  const html = productTabsHtml({ ...defaultCapabilities(), sun: true }, "sun");
  assert.match(html, /data-product-tab="sun"/);
  assert.match(html, /aria-pressed="true"/);
});

test("BasicViewerShellHost 接受 BuiltScene", async () => {
  const { BasicViewerShellHost } = await import("./viewer-shell-host.ts");
  let seen = null;
  const host = new BasicViewerShellHost(state => { seen = state.model; });
  host.accept({ root: { id: "site" } });
  assert.deepEqual(seen, { id: "site" });
  host.setExploded(true);
  host.clearModel();
  assert.equal(seen, null);
});
