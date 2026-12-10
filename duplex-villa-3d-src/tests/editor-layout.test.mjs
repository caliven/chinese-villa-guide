import assert from "node:assert/strict";
import test from "node:test";
import { blankDraft, defaultDimensions, newDraft, resolveVilla } from "../src/layout.ts";

test("门窗跟随宿主墙，家具位置跟随开间，尺寸保持毫米", () => {
  const draft = newDraft();
  draft.floors[0].openings = [{ wallId: "front", items: [
    { id: "test-window", fraction: 0.10, kind: "window", width: 1200, bottom: 850, height: 1400, label: "左户窗" },
  ] }];
  draft.floors[0].furniture = [{ id: "test-bed", kind: "bed", x: -8900, z: 2600, w: 1600, d: 2000 }];
  const dimensions = { ...defaultDimensions, bays: [4600, 4600, 5200, 4600, 4600] };
  const floor = resolveVilla(dimensions, JSON.parse(JSON.stringify(draft))).floors[0];
  const window = floor.walls.find(wall => wall.id === "front").openings[0];
  assert.equal(window.at, 2360);
  assert.equal(window.width, 1200);
  assert.equal(floor.furniture[0].x, -9500);
  assert.equal(floor.furniture[0].w, 1600);
});

test("新户型保留外墙、两户楼梯和上层分户墙", () => {
  const villa = resolveVilla(defaultDimensions, blankDraft());
  assert.equal(villa.floors[0].stairs.length, 2);
  assert.equal(villa.floors[1].stairVoids.length, 2);
  assert.ok(villa.floors[1].walls.some(wall => wall.id === "party"));
  assert.ok(villa.floors[0].walls.some(wall => wall.id === "front"));
  assert.ok(!villa.floors[0].walls.some(wall => wall.id === "left-kitchen"));
});

test("同一面墙批量删除门窗，保留其他洞口且可以同时回读", async () => {
  const { LayoutChange, findEntity } = await import("../src/layout-edit.ts");
  const draft = newDraft(), villa = resolveVilla(defaultDimensions, draft);
  const change = new LayoutChange(draft, villa, 0, "all");
  change.remove(findEntity(villa, 0, "opening:front/0"));
  change.remove(findEntity(villa, 0, "opening:front/4"));
  const front = resolveVilla(defaultDimensions, JSON.parse(JSON.stringify(change.draft))).floors[0].walls.find(w => w.id === "front");
  assert.deepEqual(front.openings.map(o => o.kind), ["entry","entry","entry"]);
});

test("自动成房按实体墙皮和虚拟分界确定区域", async () => {
  const { enclosedRooms } = await import("../src/editor-geometry.ts");
  const boundary = { x0:0, x1:5000, z0:0, z1:4000 };
  const walls = [
    { id:"cross", a:{x:2500,z:0}, b:{x:2500,z:4000}, role:"partition", exterior:false, openings:[] },
    { id:"split", a:{x:0,z:2000}, b:{x:2500,z:2000}, role:"virtual", exterior:false, openings:[] },
  ];
  const rooms = enclosedRooms({ walls, stairs:[], stairVoids:[] }, boundary);
  assert.equal(rooms.length,3);
  assert.deepEqual(rooms.map(({ rect })=>[rect.x0,rect.x1,rect.z0,rect.z1]).sort((a,b)=>a[0]-b[0]||a[2]-b[2]),
    [[0,2440,0,2000],[0,2440,2000,4000],[2560,5000,0,4000]]);
});

test("按两户三层存储桌子、房间意见与挑空栏杆，并使用实际楼板扣洞", async () => {
  const { buildFloorModel } = await import("../src/model.ts");
  const { Raycaster, Vector3 } = await import("three");
  const draft = newDraft();
  draft.floors[1].rooms = [{ id:"north-void", label:"挑空", unit:"right", kind:"void",
    rect:{x0:2000,x1:3400,z0:1000,z1:2400}, railing:"steel" }];
  draft.floors[1].furniture = [{ id:"right-chair", kind:"fp-chair", x:7500,z:1400,w:450,d:480 }];
  draft.floors[1].notes = [{ id:"note-1",text:"确认窗台和家具分区" }];
  const villa = resolveVilla(defaultDimensions,JSON.parse(JSON.stringify(draft)));
  const view = buildFloorModel(villa,"all",1,{editor:true,cut:true});
  const ray = new Raycaster(new Vector3(-2700,600,1700),new Vector3(0,-1,0));
  view.updateMatrixWorld(true);
  assert.equal(ray.intersectObject(view.getObjectByName("floor-slab"),true).length,0);
  const objects = [];
  view.traverse(object => { if (object.userData.editId) objects.push(object.userData.editId); });
  assert.ok(objects.includes("furniture:right-chair"));
  assert.ok(objects.includes("room:north-void"));
});
