import assert from "node:assert/strict";
import test from "node:test";
import { blankDraft, centerBayPortico, defaultDimensions, newDraft, resolveVilla } from "../src/layout.ts";
import { floorPlan } from "../src/plan.ts";

test("门窗跟随宿主墙，家具位置跟随开间，尺寸保持毫米", () => {
  const draft = newDraft();
  draft.floors[0].openings = [{ wallId: "front-left", items: [
    { id: "test-window", fraction: 0.10, kind: "window", width: 1200, bottom: 850, height: 1400, label: "左户窗" },
  ] }];
  draft.floors[0].furniture = [{ id: "test-bed", kind: "bed", x: -8900, z: 2600, w: 1600, d: 2000 }];
  const dimensions = { ...defaultDimensions, bays: [4600, 4600, 5200, 4600, 4600] };
  const floor = resolveVilla(dimensions, JSON.parse(JSON.stringify(draft))).floors[0];
  const window = floor.walls.find(wall => wall.id === "front-left").openings[0];
  // 左翼前墙长 4600+4600＝9200
  assert.equal(window.at, 920);
  assert.equal(window.width, 1200);
  assert.equal(floor.furniture[0].x, -9500);
  assert.equal(floor.furniture[0].w, 1600);
});

test("空白底图南北五开间各有窗，一至三层中开间外凸，无房间楼梯", () => {
  const villa = resolveVilla(defaultDimensions, blankDraft());
  for (const [index, floor] of villa.floors.entries()) {
    assert.equal(floor.stairs.length, 0);
    assert.equal(floor.stairVoids.length, 0);
    assert.equal(floor.rooms.length, 0);
    assert.equal(floor.furniture.length, 0);
    assert.ok(floor.walls.every(wall => wall.exterior));
    const north = floor.walls
      .filter(w => ["front", "front-left", "front-right", "portico-front"].includes(w.id))
      .flatMap(w => w.openings);
    const southWins = floor.walls.find(w => w.id === "rear").openings.filter(o => o.kind === "window");
    assert.equal(southWins.length, 5, `第 ${index + 1} 层南墙应有五开间窗`);
    if (index === 0) {
      const entries = north.filter(o => o.kind === "entry").map(o => o.label).sort();
      assert.deepEqual(entries, ["右户正门", "左户正门", "堂屋正门"].sort(), "一层北面：左右户入户门＋堂屋正门");
      assert.equal(north.find(o => o.label === "堂屋正门")?.width, 2800);
    } else {
      assert.ok(north.some(o => o.kind === "window" && o.width >= 2000), `第 ${index + 1} 层中开间应有高大窗`);
      assert.ok(north.filter(o => o.kind === "terrace-door").length >= 2, `第 ${index + 1} 层两翼应有阳台门`);
    }
    assert.deepEqual(floor.walls.map(w => w.id).sort(), [
      "front-left", "front-right", "left-side", "portico-front", "portico-left", "portico-right", "rear", "right-side",
    ]);
    const porch = floor.walls.find(w => w.id === "portico-front");
    assert.equal(porch.a.z, -2000, `第 ${index + 1} 层凸段前墙`);
    assert.equal(porch.b.z, -2000);
    assert.equal(porch.a.x, -2600);
    assert.equal(porch.b.x, 2600);
    assert.equal((porch.a.x + porch.b.x) / 2, 0, "凸段前墙应对准别墅正中");
  }
  assert.ok(villa.dimensions.depth === 11800, "主体进深仍为 11800，外凸另计");
});

test("二／三层户型图含中开间外凸尺寸", () => {
  const villa = resolveVilla(defaultDimensions, blankDraft());
  for (const index of [1, 2]) {
    const svg = floorPlan(villa, index, "all", {
      selected: null, start: null, editing: false, wallWidths: false, dims: true,
      labels: false, furniture: false, grid: false, chairClearance: false, useClearance: false,
    });
    assert.match(svg, /aria-label="四周尺寸"/);
    assert.match(svg, />2000<\/text>/, `第 ${index + 1} 层应标外凸进深`);
    assert.match(svg, />13800<\/text>/, `第 ${index + 1} 层应标含凸总进深`);
  }
});

test("中开间外凸对准别墅正中，宽度取第 3 开间", () => {
  const porch = centerBayPortico(defaultDimensions);
  assert.equal(porch.width, 5200);
  assert.equal(porch.x0, -2600);
  assert.equal(porch.x1, 2600);
  assert.equal((porch.x0 + porch.x1) / 2, 0);
  assert.equal(porch.projection, 2000);
  const asymmetric = centerBayPortico({
    ...defaultDimensions,
    bays: [3000, 4000, 5200, 5000, 4800],
  });
  assert.equal(asymmetric.width, 5200);
  assert.equal((asymmetric.x0 + asymmetric.x1) / 2, 0, "非对称开间时凸段仍贴总宽中线");
});

test("一层户型图四周有尺寸链（南／北面宽与东／西进深）", () => {
  const villa = resolveVilla(defaultDimensions, blankDraft());
  const svg = floorPlan(villa, 0, "all", {
    selected: null, start: null, editing: false, wallWidths: false, dims: true,
    labels: false, furniture: false, grid: false, chairClearance: false, useClearance: false,
  });
  assert.match(svg, /aria-label="四周尺寸"/);
  assert.match(svg, />4200<\/text>/);
  assert.match(svg, />5200<\/text>/);
  assert.match(svg, />22000<\/text>/);
  assert.match(svg, />11800<\/text>/);
  assert.match(svg, />2000<\/text>/);
  assert.match(svg, />13800<\/text>/);
});

test("同一面墙批量删除门窗，保留其他洞口且可以同时回读", async () => {
  const { LayoutChange, findEntity } = await import("../src/layout-edit.ts");
  const draft = newDraft(), villa = resolveVilla(defaultDimensions, draft);
  const change = new LayoutChange(draft, villa, 0, "all");
  // 北翼前墙默认：尽端窗＋左右户入户门；删掉窗后应只剩入户门。
  for (const key of ["opening:front-left/0", "opening:front-right/1"]) {
    change.remove(findEntity(villa, 0, key));
  }
  const next = resolveVilla(defaultDimensions, JSON.parse(JSON.stringify(change.draft))).floors[0];
  assert.deepEqual(next.walls.find(w => w.id === "front-left").openings.map(o => o.kind), ["entry"]);
  assert.deepEqual(next.walls.find(w => w.id === "front-right").openings.map(o => o.kind), ["entry"]);
  assert.ok(next.walls.find(w => w.id === "portico-front").openings.some(o => o.kind === "entry"));
});

test("平面墙直角端头伸出半厚，且不再画开间轴灰块柱示意", async () => {
  const { wallJoinExtend, floorPlan } = await import("../src/plan.ts");
  const villa = resolveVilla(defaultDimensions, blankDraft());
  const walls = villa.floors[0].walls;
  const front = walls.find(w => w.id === "portico-front");
  const left = walls.find(w => w.id === "portico-left");
  const joinFront = wallJoinExtend(front, walls);
  const joinLeft = wallJoinExtend(left, walls);
  assert.ok(joinFront.start > 0 || joinFront.end > 0, "门厅前墙端头应伸入侧墙");
  assert.ok(joinLeft.start > 0 || joinLeft.end > 0, "门厅侧墙端头应伸入前墙／主墙");
  const svg = floorPlan(villa, 0, "all", {
    selected: null, start: null, editing: false, wallWidths: false, dims: false,
    labels: false, furniture: false, grid: false, chairClearance: false, useClearance: false,
  });
  assert.doesNotMatch(svg, /duplex-column/);
});

test("空白底图可在门厅凸段前墙放置门窗", async () => {
  const { LayoutChange, findEntity } = await import("../src/layout-edit.ts");
  const draft = blankDraft();
  const villa = resolveVilla(defaultDimensions, draft);
  const change = new LayoutChange(draft, villa, 0, "all");
  // 空白底图凸段前墙默认已有中开间窗；放置双开扇门应覆盖／写入该墙洞口稿。
  const id = change.addOpening({ x: 0, z: -2000 }, "doubleDoor");
  assert.match(id, /^opening:/);
  const nextVilla = resolveVilla(defaultDimensions, JSON.parse(JSON.stringify(change.draft)));
  const porch = nextVilla.floors[0].walls.find(w => w.id === "portico-front");
  assert.ok(porch.openings.some(o => o.kind === "doubleDoor"));
  const door = porch.openings.find(o => o.kind === "doubleDoor");
  assert.equal(door.at, 2600);
  assert.ok(findEntity(nextVilla, 0, id), "放置返回的选中键应能反查洞口");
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
