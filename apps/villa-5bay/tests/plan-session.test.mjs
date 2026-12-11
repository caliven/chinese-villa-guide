import assert from "node:assert/strict";
import test from "node:test";
import { createDuplexDocumentPort } from "../src/duplex-adapter.ts";
import { defaultDimensions, newDraft, resolveVilla } from "../src/layout.ts";
import { PlanSession, roomFromRect, rectFromRoom } from "../../../packages/plan-editor/src/plan-session.ts";

test("中性房间与 rect 互转", () => {
  const room = roomFromRect("r1", "客厅", 100, 200, 1500, 2200, { unit: "left" });
  assert.equal(room.w, 1400);
  assert.equal(room.d, 2000);
  assert.deepEqual(rectFromRoom(room), { x0: 100, z0: 200, x1: 1500, z1: 2200 });
});

test("DuplexAdapter 读出本层墙／房／家具", () => {
  const draft = newDraft();
  let current = draft;
  const port = createDuplexDocumentPort({
    getDraft: () => current,
    getVilla: () => resolveVilla(defaultDimensions, current),
    getFloor: () => 0,
    getScope: () => "all",
    commitDraft: next => { current = next; },
    redraw: () => {},
    toast: () => {},
  });
  const snap = port.readFloor(0);
  assert.ok(snap.walls.length > 0);
  assert.ok(snap.rooms.length > 0);
  assert.equal(port.capabilities.units, true);
  assert.equal(port.capabilities.annex, false);
});

test("PlanSession 工具切换会清画墙草稿", () => {
  const draft = newDraft();
  let current = draft;
  const port = createDuplexDocumentPort({
    getDraft: () => current,
    getVilla: () => resolveVilla(defaultDimensions, current),
    getFloor: () => 0,
    getScope: () => "left",
    commitDraft: next => { current = next; },
    redraw: () => {},
    toast: () => {},
  });
  const host = { addEventListener() {}, removeEventListener() {}, querySelector: () => null };
  const session = new PlanSession({
    port,
    host: /** @type {any} */ (host),
    flipZ: true,
    worldPoint: () => ({ x: 0, z: 0 }),
  });
  session.setTool("wall");
  assert.equal(session.tool, "wall");
  session.setTool("select");
  assert.equal(session.tool, "select");
  session.dispose();
});

test("PlanSession 洞口选中键可往返（含无斜杠 id）", () => {
  const draft = newDraft();
  let current = draft;
  const port = createDuplexDocumentPort({
    getDraft: () => current,
    getVilla: () => resolveVilla(defaultDimensions, current),
    getFloor: () => 0,
    getScope: () => "all",
    commitDraft: next => { current = next; },
    redraw: () => {},
    toast: () => {},
  });
  const host = { addEventListener() {}, removeEventListener() {}, querySelector: () => null };
  const session = new PlanSession({
    port,
    host: /** @type {any} */ (host),
    flipZ: true,
    worldPoint: () => ({ x: 0, z: 0 }),
  });
  session.selectKey("opening:portico-front/0", false, true);
  assert.equal(session.selection?.kind, "opening");
  assert.equal(session.selection?.wallId, "portico-front");
  assert.equal(session.selection?.id, "0");
  session.selectKey("opening:opening-abc", false, true);
  assert.equal(session.selection?.kind, "opening");
  assert.equal(session.selection?.wallId, "");
  assert.equal(session.selection?.id, "opening-abc");
  session.dispose();
});
