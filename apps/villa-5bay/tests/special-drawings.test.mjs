import assert from "node:assert/strict";
import test from "node:test";
import { Box3 } from "three";
import { defaultDimensions, newDraft, resolveVilla } from "../src/layout.ts";
import { buildProjectionModel } from "../src/model.ts";
import { east, north } from "../src/orientation.ts";
import { floorPlan } from "../src/plan.ts";
import { buildSurroundings, courtyardPlanGeometry } from "../src/site-model.ts";
import { courtyardDimensionOffset, renderSpecialDrawing, specialDrawingSvg } from "../src/special-drawings.ts";

const makeVilla = (dimensions = defaultDimensions, draft = newDraft()) => resolveVilla(dimensions, draft);
const variant = {
  ...defaultDimensions, bays: [4600, 4500, 5400, 4500, 4600], depth: 12200,
  eave: 800, crownRise: 980, entryRise: 510, heights: [3650, 3400, 3450],
};
const map = ({ x, z }) => `${Math.round(x * east.x + z * east.z)},${Math.round(-x * north.x - z * north.z)}`;
const graphic = svg => svg.replace(/<defs>[\s\S]*?<\/defs>/, "");

test("院坪图沿用三维院坪网格、宅基地轮廓及实际落位", () => {
  const villa = makeVilla({ ...variant, depth: 11800, eave: 650,
    site: { ...variant.site, houseBearingOffset: 33, plotRearWidth: 31000 } });
  const { house, court, plot } = courtyardPlanGeometry(villa);
  const surface = buildSurroundings(villa, "proposed").getObjectByName("自家前坪").children[0];
  const meshPoints = surface.geometry.getAttribute("position");
  assert.equal(meshPoints.count, court.length * 2);
  for (const [i, { near, far }] of court.entries()) {
    for (const [side, point] of [near, far].entries()) {
      assert.ok(Math.abs(meshPoints.getX(2 * i + side) - point.x) < 0.005);
      assert.ok(Math.abs(meshPoints.getZ(2 * i + side) - point.z) < 0.005);
    }
  }
  const { svg } = specialDrawingSvg(villa, "courtyard");
  const outline = [...court.map(row => row.near), ...court.map(row => row.far).reverse()];
  assert.ok(svg.includes(`points="${house.map(map).join(" ")}" data-site-shape="house"`));
  assert.ok(svg.includes(`points="${plot.map(map).join(" ")}" data-site-shape="plot"`));
  assert.ok(svg.includes(`points="${outline.map(map).join(" ")}" data-site-shape="courtyard"`));
  assert.match(svg, />23600<\/text>/);
  assert.match(svg, />11800<\/text>/);
  assert.match(svg, />北 N<\/text>/);
  assert.match(svg, /<path class="site-rear-angle"[^>]+>\s*<text[^>]+>90\.0°<\/text>/);
  assert.match(svg, /data-courtyard-dim="plot-3"[^>]*data-value="18430"/);
  assert.match(svg, /约 198°/);
  assert.doesNotMatch(floorPlan(villa, 0, "all", { selected: null, start: null, editing: false, dims: true }), /正立面 · 较老宅|↓/);
});

test("越界方案的图纸只显示四边形和未落位原因", () => {
  const villa = makeVilla({ ...defaultDimensions, site: { ...defaultDimensions.site, plotRearWidth: 22000, plotEastDepth: 26930 } });
  const yard = buildSurroundings(villa,"proposed").getObjectByName("自家前坪");
  assert.equal(yard.children.length,0);
  const { svg } = specialDrawingSvg(villa,"courtyard");
  assert.match(svg,/新宅未落位 · 按当前朝向/);
  assert.match(svg, /data-courtyard-dim="plot-0"[^>]*data-value="\d+"/);
  assert.doesNotMatch(svg, /data-site-shape="house"/);
  assert.doesNotMatch(svg,/data-site-shape="courtyard"/);
});

test("屋顶两种视图取当前模型的坡面、脊瓦与顶板标高", () => {
  const villa = makeVilla(variant);
  const model = buildProjectionModel(villa);
  const { svg: roof, filename } = specialDrawingSvg(villa, "roof", "roof");
  const { svg: slab } = specialDrawingSvg(villa, "roof", "slab");
  const peak = id => Math.round(new Box3().setFromObject(model.getObjectByName(id).getObjectByName("roof-ridge")).max.y);
  assert.equal(filename, "双户联建别墅-瓦屋顶平面.svg");
  assert.ok(roof.includes(`主屋脊 +${peak("roof-main")}`));
  assert.ok(roof.includes(`官帽脊 +${peak("roof-crown")}`));
  assert.match(graphic(roof), /class="roof-face"/);
  assert.match(graphic(roof), /class="crown-face"/);
  assert.match(graphic(roof), /class="roof-ridge"/);
  for (const id of ["main", "left", "right"]) {
    const block = new Box3().setFromObject(model.getObjectByName(`roof-slab-${id}`));
    assert.ok(slab.includes(`板顶 +${Math.round(block.max.y)}`));
  }
  assert.equal((slab.match(/<polygon class="roof-plaster"/g) ?? []).length, 3);
  assert.equal((slab.match(/<polygon class="roof-terrace"/g) ?? []).length, 2);
  assert.doesNotMatch(graphic(slab), /class="roof-face"/);
});

test("四向立面按实际屋顶和当前层高出图，并随外部门窗修改更新", () => {
  const villa = makeVilla({ ...variant, site: { ...variant.site, houseBearingOffset: -160 } });
  const model = buildProjectionModel(villa);
  const peak = Math.round(new Box3().setFromObject(model).max.y);
  for (const [view, title, bearing] of [
    ["front", "正立面", 5], ["rear", "背立面", 185], ["left", "左侧立面", 275], ["right", "右侧立面", 95],
  ]) {
    const { svg, filename } = specialDrawingSvg(villa, "elevation", "roof", view);
    assert.equal(filename, `双户联建别墅-${title}.svg`);
    assert.ok(svg.includes(`约 ${bearing}°`));
    assert.ok(svg.includes(`+${peak}  全屋最高点`));
    for (const floor of villa.floors) assert.ok(svg.includes(`+${floor.base}  `));
    assert.match(graphic(svg), /<polygon class="elevation-glass"/);
    assert.ok(svg.length < 250_000);
  }
  const changes = newDraft();
  changes.floors[0].openings = [
    { wallId: "front-left", items: [] },
    { wallId: "front-right", items: [] },
    { wallId: "portico-front", items: [] },
  ];
  const countGroundGlass = svg => [...graphic(svg).matchAll(/<polygon class="elevation-glass" points="([^"]+)"/g)]
    .filter(([, coords]) => coords.split(" ").every(point => Number(point.split(",")[1]) > -villa.floors[1].base)).length;
  const before = specialDrawingSvg(villa, "elevation").svg;
  const after = specialDrawingSvg(makeVilla(variant, changes), "elevation").svg;
  assert.ok(countGroundGlass(before) > 0);
  assert.equal(countGroundGlass(after), 0);
});

test("图纸入口标注当前视图并保留 SVG 下载和高度明细", () => {
  const villa = makeVilla();
  assert.match(renderSpecialDrawing(villa, "roof", "slab"), /data-roof-drawing-view="slab" aria-pressed="true"/);
  const elevation = renderSpecialDrawing(villa, "elevation", "roof", "rear");
  assert.match(elevation, /data-elevation-view="rear" aria-pressed="true"/);
  assert.match(elevation, /data-download-special-drawing="elevation"/);
  assert.match(elevation, /<caption>高度明细 · mm<\/caption>/);
  assert.match(elevation, /<tr><th scope="row">二层楼面<\/th><td>\+4050<\/td>\s*<td>3600<\/td>/);
});

test("院坪标注垂直于原尺寸线移动，并分别读取各线的保存位置", () => {
  const a = { x: 0, y: 0 }, b = { x: 300, y: 400 };
  assert.equal(courtyardDimensionOffset(1000, a, b, { x: 300, y: 400 }), 1000);
  assert.equal(courtyardDimensionOffset(1000, a, b, { x: -400, y: 300 }), 1500);
  assert.equal(courtyardDimensionOffset(0, a, b, { x: -8000, y: 6000 }), 4500);

  const descriptor = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true, value: { getItem: key => {
      assert.equal(key, "duplex-villa:plan:yard-dimensions:v1");
      return JSON.stringify({ width: 1234, depth: -600, "front-1": 250 });
    } },
  });
  try {
    const { svg } = specialDrawingSvg(makeVilla(), "courtyard");
    assert.match(svg, /data-courtyard-dim="width" data-offset="-850" data-shift="1234"/);
    assert.match(svg, /data-courtyard-dim="depth" data-offset="790" data-shift="-600"/);
    assert.match(svg, /data-courtyard-dim="front-1" data-offset="0" data-shift="250"/);
    assert.match(svg, /data-courtyard-dim="front-0" data-offset="0" data-shift="0"/);
    assert.doesNotMatch(svg, /role="slider"/);
    assert.match(renderSpecialDrawing(makeVilla(), "courtyard"), /role="slider" aria-label="新宅面宽尺寸线"/);
  } finally {
    if (descriptor) Object.defineProperty(globalThis, "localStorage", descriptor);
    else delete globalThis.localStorage;
  }
});
