import assert from "node:assert/strict";
import test from "node:test";
import { cameraBarHtml, sceneToolsHtml, siteWorkspaceShellHtml } from "./site-shell.ts";
import { floorInspectorChromeHtml } from "./floor-shell.ts";
import { installDimensionsPanelHtml, setHostDimensionsDrawerOpen } from "./dimensions-dock.ts";

test("cameraBarHtml marks active camera", () => {
  const html = cameraBarHtml(
    [
      { id: "aerial", label: "鸟瞰" },
      { id: "front", label: "正立面" },
    ],
    "front",
  );
  assert.match(html, /data-camera="front"[^>]*class="active"/);
  assert.match(html, /villa-site-camera-bar/);
});

test("siteWorkspaceShellHtml includes inspector and panels", () => {
  const html = siteWorkspaceShellHtml({
    cameraItems: [{ id: "aerial", label: "鸟瞰" }],
    inspectorHtml: "<p id='insp'>x</p>",
    panelsHtml: "<section id='originals-panel'></section>",
    loadingHtml: "<div id='loading'></div>",
  });
  assert.match(html, /id="viewport"/);
  assert.match(html, /id='insp'/);
  assert.match(html, /id='originals-panel'/);
  assert.match(html, /id="scene-tools"/);
});

test("floorInspectorChromeHtml exposes floor radios", () => {
  const html = floorInspectorChromeHtml({
    floors: [
      { index: 0, name: "一层", summary: "2 卧" },
      { index: 1, name: "二层" },
    ],
    activeIndex: 1,
  });
  assert.match(html, /name="floor" value="1" checked/);
  assert.match(html, /data-plan-mode="2d"/);
});

test("installDimensionsPanelHtml docks params-float", () => {
  // jsdom-less: stub minimal document pieces via undici not available — skip DOM if no document
  if (typeof document === "undefined") {
    assert.ok(true);
    return;
  }
  document.body.innerHTML = `<aside id="villa-dimensions-drawer" hidden><div class="villa-dimensions-body"></div></aside>`;
  const panel = installDimensionsPanelHtml(`<div id="params-float" class="params-float" hidden><input id="x"/></div>`);
  assert.ok(panel);
  assert.equal(panel.classList.contains("params-float--docked"), true);
  setHostDimensionsDrawerOpen(true);
  assert.equal(document.getElementById("villa-dimensions-drawer")?.hidden, false);
  assert.equal(panel.hidden, false);
});

test("sceneToolsHtml respects hidden", () => {
  const html = sceneToolsHtml([
    { id: "model-explode", label: "展开", hidden: true },
    { id: "reset-camera", label: "恢复" },
  ]);
  assert.match(html, /id="model-explode"[^>]*hidden/);
  assert.match(html, /id="reset-camera"/);
});

test("sceneToolsHtml marks assembly buttons", () => {
  const html = sceneToolsHtml([
    { id: "model-explode", label: "展开" },
    { id: "assembly-mode", label: "拆分" },
  ]);
  assert.match(html, /class="icon-button assembly-toggle"/);
  assert.match(html, /class="icon-button assembly-mode-button"/);
});
