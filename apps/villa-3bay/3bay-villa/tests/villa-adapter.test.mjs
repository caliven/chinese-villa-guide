import { test } from "node:test";
import assert from "node:assert/strict";
import { applyEditorFloorSnapshot, partitionDoorEditorId, wallEditorId } from "../src/villa-adapter.ts";
import { clonePublishedLayout } from "../src/layout-draft.ts";

test("wallEditorId 与内墙门 id 约定", () => {
  assert.equal(wallEditorId({ a: [0, 0], b: [1, 0] }, 2, false), "main-wall-2");
  assert.equal(partitionDoorEditorId(2, false), "door-m-2");
  assert.equal(partitionDoorEditorId(1, true), "door-a-1");
});

test("applyEditorFloorSnapshot 写回房间与门洞中心", () => {
  const draft = clonePublishedLayout();
  const floor = draft.floors[0];
  const room = floor.rooms[0];
  const wall = floor.partitions[0];
  if (!room || !wall) return;
  const origX = room.x;
  applyEditorFloorSnapshot(draft, {
    level: 0,
    walls: [{
      id: wallEditorId(wall, 0, false),
      a: { x: wall.a[0], z: wall.a[1] },
      b: { x: wall.b[0], z: wall.b[1] },
      openings: [{
        id: partitionDoorEditorId(0, false),
        at: 1500,
        width: 900,
        kind: "door",
        hinge: "start",
        side: "out",
      }],
    }],
    rooms: [{ ...room, x: room.x + 100, z: room.z, w: room.w, d: room.d, unit: "main" }],
    furniture: [],
  });
  assert.equal(room.x, origX + 100);
  assert.ok(wall.door);
  assert.equal(wall.door.offset, 1500 - 450);
});