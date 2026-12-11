import assert from "node:assert/strict";
import test from "node:test";
import { blankDraft, defaultDimensions, resolveVilla } from "../src/layout.ts";
import { buildProjectionModel } from "../src/model.ts";
import { AssemblyExplosion } from "../src/assembly-explosion.ts";
import {
  centerFrontZ,
  sideFrontZ,
} from "../src/facade-appearance.ts";
import {
  ENTRANCE_TREAD,
  MID_BAY_EAVE_NAME,
  MID_BAY_EAVE_TILES_NAME,
  PORTICO_APPROACH_NAME,
  PORTICO_BEAM_NAME,
  PORTICO_COLUMN_NAMES,
  PORTICO_STEPS_NAME,
  ROOF_FASCIA_NAME,
} from "../src/facade-massing.ts";

const FORWARD_PARTS = [
  ...PORTICO_COLUMN_NAMES,
  PORTICO_BEAM_NAME,
  MID_BAY_EAVE_NAME,
  ROOF_FASCIA_NAME,
];

test("门厅台阶铺满中三开间×门厅外伸，南东西三面有阶", () => {
  const villa = resolveVilla(defaultDimensions, blankDraft());
  const house = buildProjectionModel(villa, true, false);
  const approach = house.getObjectByName(PORTICO_APPROACH_NAME);
  const steps = house.getObjectByName(PORTICO_STEPS_NAME);
  assert.ok(approach, "应有门厅台阶");
  assert.ok(steps, "应有三面阶梯");
  assert.equal(approach.parent, house.getObjectByName("地基"));
  assert.equal(villa.dimensions.entryRise, 450);
  assert.equal(villa.dimensions.facade.columnProjection, 2000);
  assert.equal(ENTRANCE_TREAD, 300);
  const boxes = [];
  steps.traverse(obj => { if (obj.isMesh) boxes.push(obj); });
  // 南面 2 级踏步 + 东西各 2 级（＋台面＝三步）
  assert.ok(boxes.length >= 6, `三面阶梯实体至少 6，实际 ${boxes.length}`);
});

test("边柱相对中开间内退 500，四柱通高；飘檐无小瓦顶", () => {
  const villa = resolveVilla(defaultDimensions, blankDraft());
  const facade = villa.dimensions.facade;
  assert.equal(facade.recessSide, 500);
  assert.equal(facade.midEave, 800);
  assert.equal(centerFrontZ(facade), -2000);
  assert.equal(sideFrontZ(facade), -1500);

  const house = buildProjectionModel(villa, true, false);
  const data = house.userData.assembly;
  assert.ok(data?.portico, "门厅柱廊挂在装配根上");

  const first = villa.floors[0].base;
  const third = villa.floors[2].base;
  const fullH = third - first;
  for (const name of PORTICO_COLUMN_NAMES) {
    const col = house.getObjectByName(name);
    assert.ok(col, name);
    assert.equal(col.userData.assemblyPart, true);
    assert.equal(col.parent, data.portico);
    col.updateWorldMatrix(true, true);
    let minY = Infinity, maxY = -Infinity;
    col.traverse(obj => {
      if (!obj.isMesh) return;
      obj.geometry?.computeBoundingBox?.();
      const b = obj.geometry?.boundingBox;
      if (!b) return;
      const wy0 = obj.localToWorld(b.min.clone()).y;
      const wy1 = obj.localToWorld(b.max.clone()).y;
      minY = Math.min(minY, wy0, wy1);
      maxY = Math.max(maxY, wy0, wy1);
    });
    const h = maxY - minY;
    assert.ok(h > fullH * 0.85, `${name} 应接近通高 ${fullH}，实际 ${h}`);
  }

  assert.ok(house.getObjectByName(MID_BAY_EAVE_NAME), "中三开间飘檐");
  assert.ok(house.getObjectByName(MID_BAY_EAVE_NAME).getObjectByName("三眼皮檐口"), "含三眼皮");
  assert.equal(house.getObjectByName(MID_BAY_EAVE_TILES_NAME), undefined, "五开间飘檐无小瓦顶");

  const explosion = new AssemblyExplosion(data, ["一层", "二层", "三层"], false);
  const names = explosion.parts.map(p => p.name);
  for (const name of FORWARD_PARTS) {
    assert.ok(names.includes(name), `拆分列表含 ${name}`);
  }
  assert.ok(!names.includes(MID_BAY_EAVE_TILES_NAME), "拆分不含飘檐瓦面");
  for (const name of [...PORTICO_COLUMN_NAMES, PORTICO_BEAM_NAME]) {
    assert.equal(explosion.parts.find(p => p.name === name)?.offset.z, -7000);
  }
  assert.equal(explosion.parts.find(p => p.name === MID_BAY_EAVE_NAME)?.offset.z, -5000);
  assert.equal(explosion.parts.find(p => p.name === ROOF_FASCIA_NAME)?.offset.z, -5000);

  const homes = Object.fromEntries(PORTICO_COLUMN_NAMES.map(name => {
    const col = house.getObjectByName(name);
    return [name, col.position.z];
  }));
  // 左外／右外边柱应比中柱更靠后（内退）
  assert.ok(homes[PORTICO_COLUMN_NAMES[0]] > homes[PORTICO_COLUMN_NAMES[1]], "左外边柱应内退于左中柱");
  assert.ok(homes[PORTICO_COLUMN_NAMES[3]] > homes[PORTICO_COLUMN_NAMES[2]], "右外边柱应内退于右中柱");

  explosion.apply(1);
  for (const name of PORTICO_COLUMN_NAMES) {
    const col = house.getObjectByName(name);
    assert.ok(col.position.z < homes[name] - 6000, `${name} 展开后应明显前移`);
  }
  const eave = house.getObjectByName(MID_BAY_EAVE_NAME);
  assert.ok(eave.position.z < -4000, "二层飘檐展开后前移");
  const beam = house.getObjectByName(PORTICO_BEAM_NAME);
  assert.ok(beam.position.z < -6000, "门厅横梁展开后前移");
  explosion.dispose();
});
