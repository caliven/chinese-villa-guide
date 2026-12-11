import test from "node:test";
import assert from "node:assert/strict";
import { roomSelectionChrome, furnitureSelectionChrome } from "./selection-chrome.ts";

test("矩形主选中：虚线框类名 + 四角 data-handle", () => {
  const html = roomSelectionChrome({ x0: 0, z0: 0, x1: 4000, z1: 3500 }, { flipZ: true, primary: true });
  assert.match(html, /edit-selection-room/);
  assert.match(html, /data-handle="corner:nw"/);
  assert.match(html, /data-handle="corner:ne"/);
  assert.match(html, /data-handle="corner:sw"/);
  assert.match(html, /data-handle="corner:se"/);
});

test("次要选中只画框不画手柄", () => {
  const html = roomSelectionChrome({ x0: 0, z0: 0, x1: 1000, z1: 1000 }, { primary: false });
  assert.match(html, /edit-selection-room/);
  assert.doesNotMatch(html, /edit-handle/);
});

test("家具选中含旋转柄", () => {
  const html = furnitureSelectionChrome(1200, 800, true, true);
  assert.match(html, /edit-selection/);
  assert.match(html, /data-handle="rotate"/);
  assert.equal([...html.matchAll(/edit-handle/g)].length, 4);
});
