import assert from "node:assert/strict";
import test from "node:test";
import * as layout from "../src/layout.ts";
import { bearingFromOldHouseOffset } from "../src/orientation.ts";

test("首版为 22000×11800 的三层联建住宅", () => {
  const villa = layout.resolveVilla(layout.defaultDimensions, layout.newDraft());
  assert.deepEqual(villa.dimensions.bays, [4200, 4200, 5200, 4200, 4200]);
  assert.equal(villa.width, 22000);
  assert.equal(villa.dimensions.depth, 11800);
  assert.deepEqual(villa.floors.map(floor => floor.base), [450, 4050, 7350]);
  const ground = villa.floors[0];
  const openings = ground.walls.flatMap(wall => wall.openings);
  const doors = openings.filter(opening => opening.kind === "entry").map(door => door.label).sort();
  assert.deepEqual(doors, ["右户正门", "左户正门", "堂屋正门"].sort());
  assert.ok(openings.filter(o => o.kind === "window").length >= 10, "南北立面应有多扇窗");
  assert.equal(openings.filter(opening => opening.kind === "hall-door").length, 2);
  assert.equal(openings.filter(opening => opening.kind === "stair-door").length, 0);
  assert.equal(ground.rooms.filter(room => room.unit === "shared").length, 1);
  assert.ok(villa.floors.slice(1).every(floor => floor.walls.some(wall => wall.id === "party" && !wall.openings.length)));
  for (const unit of ["left", "right"]) {
    assert.equal(villa.floors.flatMap(floor => floor.rooms).filter(room => room.unit === unit && room.bedroom).length, 4);
    const groundStair = ground.stairs.find(stair => stair.unit === unit);
    for (const floor of villa.floors.slice(1)) {
      const opening = floor.stairVoids.find(hole => hole.unit === unit);
      assert.deepEqual(opening.rect, groundStair.rect);
    }
  }
});

test("尺寸切换按开间定位隔墙，非法尺寸与旧占位稿被拒绝", () => {
  const draft = layout.newDraft();
  draft.floors[0].partitions.push({ a: { x: -11000, z: 3500 }, b: { x: -6800, z: 3500 } });
  const dimensions = { ...layout.defaultDimensions, bays: [4500, 4500, 5200, 4500, 4500] };
  const villa = layout.resolveVilla(dimensions, draft);
  const wall = villa.floors[0].walls.find(wall => wall.id === "added-0");
  assert.deepEqual([wall.a.x, wall.b.x], [-11600, -7100]);
  assert.throws(() => layout.resolveVilla({ ...dimensions, depth: 7800 }, draft), /楼梯|进深/);
  assert.throws(() => layout.parseLayout({ project: "duplex-villa", schema: 1, partitions: {} }), /占位/);
});

test("旧尺寸版本补齐测绘默认值，不合法的场地尺寸给出明确提示", () => {
  const { site, ...oldVersion } = layout.defaultDimensions;
  assert.deepEqual(layout.parseDimensions(oldVersion).site, site);
  const { houseBearingOffset, ...legacySite } = site;
  assert.equal(houseBearingOffset, 25);
  assert.deepEqual(layout.parseDimensions({ ...oldVersion, site: { ...legacySite, westGap: 2500 } }).site,
    { ...site, westGap: 2500 });
  for (const [houseBearing, offset] of [[0, -165], [165, 0], [180, 15], [190, 25], [200, 35], [345, -180], [359, -166]]) {
    const parsed = layout.parseDimensions({ ...oldVersion, site: { houseBearing } });
    assert.equal(parsed.site.houseBearingOffset, offset);
    assert.equal(bearingFromOldHouseOffset(offset), houseBearing);
    assert.equal(Object.hasOwn(parsed.site, "houseBearing"), false);
  }
  for (const houseBearing of [-1, 200.5, 360]) {
    assert.throws(() => layout.parseDimensions({ ...oldVersion, site: { houseBearing } }), /旧版新宅罗盘朝向.*0–359°/);
  }
  for (const [houseSouthOffset, offset] of [[-180, -165], [-15, 0], [0, 15], [10, 25], [179, -166], [180, -165]]) {
    const parsed = layout.parseDimensions({ ...oldVersion, site: { houseBearing: 200, houseSouthOffset } });
    assert.equal(parsed.site.houseBearingOffset, offset);
    assert.equal(Object.hasOwn(parsed.site, "houseSouthOffset"), false);
    assert.deepEqual(layout.parseDimensions(JSON.parse(JSON.stringify(parsed))), parsed);
  }
  for (const offset of [-180, -15, 0, 25, 180]) {
    const parsed = layout.parseDimensions({ ...oldVersion, site: { houseBearing: 200, houseSouthOffset: 10, houseBearingOffset: offset } });
    assert.equal(parsed.site.houseBearingOffset, offset);
  }
  for (const offset of [-181, 181, 5.5]) {
    assert.throws(() => layout.parseDimensions({ ...oldVersion, site: { houseSouthOffset: offset } }), /新宅朝向偏移.*-180–180°/);
    assert.throws(() => layout.parseDimensions({ ...oldVersion, site: { houseBearingOffset: offset } }), /新宅朝向偏移.*-180–180°/);
  }
  assert.throws(() => layout.parseDimensions({ ...oldVersion, site: { plotWidth: 10000 } }), /后边宽/);
  const customPlot = { plotRearWidth: 27500, plotWestDepth: 18430, plotEastDepth: 29055 };
  const restored = layout.parseDimensions(JSON.parse(JSON.stringify({ ...oldVersion, site: customPlot })));
  for (const key of Object.keys(customPlot)) assert.equal(restored.site[key], customPlot[key]);
  assert.throws(() => layout.parseDimensions({ ...oldVersion, site: { westGap: -1 } }), /西侧邻房最小间距/);
});

test("二、三层楼梯前留出本户到公卫和后卧的横向通道", () => {
  const villa = layout.resolveVilla(layout.defaultDimensions, layout.newDraft());
  for (const unit of ["left", "right"]) {
    const second = villa.floors[1].walls;
    const third = villa.floors[2].walls;
    const secondBedroom = second.find(w => w.id === unit + "-master-depth");
    const thirdStudy = third.find(w => w.id === unit + "-study");
    for (const [walls, before] of [[second, secondBedroom.a.z], [third, thirdStudy.b.z]]) {
      const bath = walls.find(w => w.id === unit + "-bath-front");
      const stair = walls.find(w => w.id === unit + "-stair-outer");
      assert.ok(Math.min(bath.a.z, stair.a.z) - before - layout.partitionThickness >= 850, unit + "通道净宽不足");
    }
  }
});

test("隔墙编辑保护楼梯落地通道，并允许在删掉的默认墙线上重画", () => {
  const blocked = layout.newDraft();
  blocked.floors[1].partitions.push({ a: { x: -2500, z: 7800 }, b: { x: -400, z: 7800 } });
  assert.throws(() => layout.resolveVilla(layout.defaultDimensions, blocked), /楼梯冲突/);

  const replaced = layout.newDraft();
  replaced.floors[2].removedWalls = ["left-study"];
  replaced.floors[2].partitions.push({ a: { x: -6800, z: 2300 }, b: { x: -6800, z: 2850 } });
  const villa = layout.resolveVilla(layout.defaultDimensions, replaced);
  assert.ok(!villa.floors[2].walls.some(wall => wall.id === "left-study"));
  assert.ok(villa.floors[2].walls.some(wall => wall.id === "added-0"));
});
