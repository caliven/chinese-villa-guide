import assert from "node:assert/strict";
import test from "node:test";
import { Box3, Raycaster, Vector3 } from "three";
import { defaultDimensions, newDraft, openingPoint, resolveVilla } from "../src/layout.ts";
import { buildFloorModel, buildProjectionModel, roofLayouts } from "../src/model.ts";
import { buildSiteModel, buildSurroundings, courtyardPlanGeometry, homesteadOutline, plotEastDepthForFront, plotMetrics, proposedPlacement, roadsideLotElevation } from "../src/site-model.ts";
import { eastCoordinate, toSite } from "../src/orientation.ts";
import { surveyRuns } from "../src/site-settings.ts";

const villa = resolveVilla(defaultDimensions, newDraft());
const ray = (model, x, y, z, dx, dz, max) =>
  new Raycaster(new Vector3(-x, y, z), new Vector3(-dx, 0, dz), 0, max).intersectObject(model, true);

function roadEdge(site) {
  const points = site.getObjectByName("临河公路").geometry.getAttribute("position");
  const columns = points.count / 3;
  return (x, side) => {
    const start = side === -1 ? 0 : columns * 2;
    let i = start + 1;
    while (points.getX(i) < x) i++;
    const t = (x - points.getX(i - 1)) / (points.getX(i) - points.getX(i - 1));
    return points.getZ(i - 1) * (1 - t) + points.getZ(i) * t;
  };
}

test("场地切换后老宅与新宅正立面相对罗盘北分别为 165° 和 190°", () => {
  for (const [mode, houseName, expected] of [["existing", "现状老宅", 165], ["proposed", "新宅主体", 190]]) {
    const site = buildSiteModel(villa, mode, true, true);
    const house = site.getObjectByName(houseName);
    const normal = house.localToWorld(new Vector3(0, 0, -1)).sub(house.localToWorld(new Vector3()));
    const bearing = (Math.atan2(normal.x, -normal.z) * 180 / Math.PI + 360) % 360;
    assert.ok(Math.abs(bearing - expected) < 1e-8, String(bearing));
  }
});

test("新宅旋转后按整栋外墙校核西邻间距、岩坎净距及临路范围", () => {
  for (const [houseBearingOffset, bearing] of [[40, 205], [15, 180], [13, 178], [0, 165]]) {
    const site = { ...defaultDimensions.site, houseBearingOffset, westGap: 2500, houseRearGap: 1300 };
    const design = resolveVilla({ ...defaultDimensions, site }, newDraft());
    const placement = proposedPlacement(design);
    const model = buildSiteModel(design, "proposed", true, true);
    const home = model.getObjectByName("新宅主体");
    // 阶梯正立面／出檐计入外轮廓后，过大偏角可能放不进宅基地；有 issue 时不落位新宅。
    if (placement.issue) {
      assert.equal(home, undefined);
      continue;
    }
    assert.ok(home);
    const normal = home.localToWorld(new Vector3(0, 0, -1)).sub(home.localToWorld(new Vector3()));
    assert.ok(Math.abs((Math.atan2(normal.x, -normal.z) * 180 / Math.PI + 360) % 360 - bearing) < 1e-8);
    const { house, westGap, rearGap, neighborWalls, court } = courtyardPlanGeometry(design);
    assert.equal(placement.issue, null);
    assert.ok(westGap >= site.westGap - 0.01);
    const actualWestGap = Math.min(...house.map(eastCoordinate)) - Math.max(...neighborWalls.map(eastCoordinate));
    assert.ok(Math.abs(actualWestGap - westGap) < 0.01);
    assert.ok(rearGap >= site.houseRearGap && rearGap < site.houseRearGap + 100);
    const surroundings = model.getObjectByName("航拍场地关系示意");
    const edge = roadEdge(surroundings);
    const rock = positionsOf(surroundings, "屋后坡地");
    for (const point of house) assert.ok(point.z - edge(point.x, 1) >= 949);
    for (const { far } of court) assert.ok(far.z < slopeToe(rock, far.x));
  }
});

test("默认新宅正面与前坪留在临河公路里侧", () => {
  const site = buildSurroundings(villa, "proposed");
  const edgeZ = roadEdge(site);
  const { pose } = proposedPlacement(villa);
  for (const x of [-villa.width / 2, villa.width / 2]) {
    const front = toSite(pose, x, 0);
    assert.ok(front.z > edgeZ(front.x, 1) + 900);
  }
  const points = site.getObjectByName("自家前坪").children[0].geometry.getAttribute("position");
  for (let i = 0; i < points.count; i++) {
    assert.ok(points.getZ(i) >= edgeZ(points.getX(i), 1) + 225, `前坪顶点 ${i} 越过路肩`);
  }
});

test("临河路段的弯道连续，路肩、河岸和院坪图沿用同一条曲线", () => {
  const surroundings = buildSurroundings(villa, "proposed");
  const road = positionsOf(surroundings, "临河公路");
  const shoulder = positionsOf(surroundings, "靠山侧路肩高差");
  const count = road.count / 3;
  const { roadOutline } = courtyardPlanGeometry(villa);
  const edge = roadEdge(surroundings);
  for (const [i, point] of roadOutline.entries()) {
    assert.ok(Math.abs(point.z - edge(point.x, i < roadOutline.length / 2 ? -1 : 1)) < 0.01);
  }
  let previous;
  for (let i = 2 * count; i < road.count - 1; i++) {
    const x = road.getX(i);
    assert.equal(road.getZ(i), shoulder.getZ(i - 2 * count));
    if (x < 5000 || x > 23000) continue;
    const delta = (road.getZ(i + 1) - road.getZ(i)) / (road.getX(i + 1) - x);
    if (previous !== undefined) assert.ok(Math.abs(delta - previous) < 0.06, `x=${x} 弯道出现折角`);
    previous = delta;
  }
  // 2.jpg 中西邻房前较直，到老宅东侧才逐渐转弯。宅基地改宽不应拖动公路。
  const westSlope = (edge(-9500, 1) - edge(-3000, 1)) / 6500;
  const eastSlope = (edge(18500, 1) - edge(9500, 1)) / 9000;
  assert.ok(Math.abs(westSlope) < 0.12 && eastSlope < -0.45);
  const differentPlot = resolveVilla({ ...defaultDimensions, site: {
    ...defaultDimensions.site, plotRearWidth: 29000, plotEastDepth: 29635,
  } }, newDraft());
  assert.deepEqual(positionsOf(buildSurroundings(differentPlot, "existing"), "临河公路").array, road.array);
  const middle = 12000;
  const chord = (edge(6000, 1) + edge(18000, 1)) / 2;
  assert.ok(edge(middle, 1) > chord + 400, "临宅一侧保留开阔的外弧");
});

test("测绘前坪与地块前缘、道路连接，后段尺寸确定岩坎参考线", () => {
  const site = { ...defaultDimensions.site, houseWidth: 15200, houseDepth: 8840, plotWidth: 18330,
    courtEast: 11400, courtWest: 4200, courtStraight: 2850, rearDepth: 6500 };
  assert.deepEqual(surveyRuns(defaultDimensions.site), { east: 18730, diagonal: 16530 });
  for (const value of [defaultDimensions.site, site]) {
    const design = resolveVilla({ ...defaultDimensions, site: value }, newDraft());
    const surroundings = buildSurroundings(design, "existing");
    const house = surroundings.getObjectByName("现状老宅");
    const wall = house.children[0].geometry.parameters;
    assert.equal(wall.width, value.houseWidth);
    assert.equal(wall.depth, value.houseDepth);
    assert.equal(surroundings.getObjectByName("老宅后段附屋"), undefined);
    const yard = surroundings.getObjectByName("自家前坪").children[0];
    const outline = yard.geometry.getAttribute("position");
    const [westFront, turn, eastFront, eastRear] = Array.from({ length: outline.count },
      (_, i) => house.worldToLocal(yard.localToWorld(new Vector3().fromBufferAttribute(outline, i))));
    const equalMm = (a, b) => assert.ok(Math.abs(a - b) < 1, `${a} vs ${b}`);
    equalMm(eastRear.x - westFront.x, value.plotWidth);
    equalMm(eastFront.x - turn.x, value.courtStraight);
    equalMm(-value.houseDepth / 2 - westFront.z, value.courtWest);
    equalMm(-value.houseDepth / 2 - eastFront.z, value.courtEast);
    const plot = homesteadOutline(design.dimensions.site);
    for (const point of [westFront, turn, eastFront]) {
      const { x, y, z } = house.localToWorld(point.clone());
      const verge = z - roadEdge(surroundings)(x, 1);
      if (point === eastFront) assert.ok(verge > 650, "东侧短直段保留在圆弧路缘内侧");
      else equalMm(verge, 650);
      assert.ok(y > 0);
    }
    const [front, , plotEastRear, rear] = plot;
    const slope = (plotEastRear.z - rear.z) / (plotEastRear.x - rear.x);
    const measuredRearDepth = house.worldToLocal(new Vector3(rear.x, 0, rear.z)).z;
    const nominalRearDepth = value.houseDepth / 2 + value.rearDepth;
    assert.ok(measuredRearDepth >= nominalRearDepth - 0.01);
    if (measuredRearDepth - nominalRearDepth > 1) equalMm(front.z - roadEdge(surroundings)(front.x, 1), 650);
    const cut = positionsOf(surroundings, "屋后坡地");
    const rise = rowValue(cut, 0, rear.x, 4, "getY") - cut.getY(0);
    equalMm(slopeToe(cut, rear.x) - rise * Math.hypot(1, slope) / Math.tan(88 * Math.PI / 180), rear.z);
  }
});

test("定长西界贴西邻东墙，后界呈直角，临路斜边留在路肩内", () => {
  const [westFront, eastFront, eastRear, westRear] = homesteadOutline(villa.dimensions.site);
  const { neighborWalls } = courtyardPlanGeometry(villa);
  const [, neighborFront, neighborRear] = neighborWalls;
  const westLineAt = p => (p.x - westFront.x) * (westRear.z - westFront.z) - (p.z - westFront.z) * (westRear.x - westFront.x);
  assert.ok(Math.abs(westLineAt(neighborFront)) < 0.001);
  assert.ok(Math.abs(westLineAt(neighborRear)) < 0.001);
  const dot = (westFront.x - westRear.x) * (eastRear.x - westRear.x)
    + (westFront.z - westRear.z) * (eastRear.z - westRear.z);
  assert.ok(Math.abs(dot) < 0.001, "西界与后界的夹角为 90°");
  const existing = buildSurroundings(villa, "existing");
  const measuredRoad = positionsOf(existing, "临河公路");
  const nearEdge = roadEdge(existing);
  const stations = [westFront.x, eastFront.x];
  for (let i = 2 * measuredRoad.count / 3; i < measuredRoad.count; i++) {
    const x = measuredRoad.getX(i);
    if (x > westFront.x && x < eastFront.x) stations.push(x);
  }
  const frontage = x => westFront.z + (eastFront.z - westFront.z) * (x - westFront.x) / (eastFront.x - westFront.x);
  assert.ok(Math.abs(Math.min(...stations.map(x => frontage(x) - nearEdge(x, 1))) - 60) < 0.01);
  const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const metrics = plotMetrics(villa.dimensions.site);
  assert.ok(Math.abs(distance(westFront, eastFront) - metrics.frontWidth) < 0.01);
  assert.equal(Math.round(metrics.westDepth), 18430);
  assert.equal(Math.round(distance(westRear, eastRear)), 28500);
  assert.equal(Math.round(distance(eastFront, eastRear)), 23054);
  assert.equal(metrics.area.toFixed(2), "591.15");
  const plot = mode => positionsOf(buildSurroundings(villa, mode), "宅基地示意轮廓", "instanceStart").array;
  assert.deepEqual(plot("existing"), plot("proposed"));
  const narrower = { ...defaultDimensions.site, plotRearWidth: 22000 };
  const outline = homesteadOutline(narrower);
  assert.ok(Math.abs(westLineAt(outline[0])) < 0.001);
  assert.deepEqual(outline[0], westFront);
  assert.deepEqual(outline[3], westRear);
  const adjustedWest = homesteadOutline({ ...defaultDimensions.site, plotWestDepth: 18700 });
  assert.ok(Math.abs(westLineAt(adjustedWest[0])) < 0.001);
  assert.deepEqual(adjustedWest.slice(2), [eastRear, westRear]);
  assert.ok(adjustedWest[0].z < westFront.z);
  assert.ok(Math.abs(distance(adjustedWest[0], adjustedWest[3]) - 18700) < 0.01);
});

test("四边保持直角锚定，临路斜边联动东侧，西侧越过路肩时限长", () => {
  const settings = defaultDimensions.site;
  const baseline = homesteadOutline(settings);
  const widened = homesteadOutline({ ...settings, plotRearWidth: settings.plotRearWidth + 1000 });
  assert.deepEqual([widened[0], widened[3]], [baseline[0], baseline[3]]);
  assert.ok(widened[2].x > baseline[2].x);
  const [westFront, eastFront, eastRear, westRear] = widened;
  assert.ok(Math.abs((eastRear.x - westRear.x) * (eastFront.x - eastRear.x)
    + (eastRear.z - westRear.z) * (eastFront.z - eastRear.z)) < 0.001);
  const target = 28650;
  const eastDepth = plotEastDepthForFront(settings, target);
  const resized = { ...settings, plotEastDepth: eastDepth };
  assert.equal(Math.round(plotMetrics(resized).frontWidth), target);
  assert.deepEqual(homesteadOutline(resized).slice(2), baseline.slice(2));
  assert.throws(() => plotEastDepthForFront(settings, 28000), /不小于/);
  const limited = { ...settings, plotWestDepth: 21000 };
  assert.ok(plotMetrics(limited).westDepth < limited.plotWestDepth);
  assert.deepEqual(homesteadOutline(limited).slice(2), baseline.slice(2));
  const revised = resolveVilla({ ...defaultDimensions, site: limited }, newDraft());
  assert.deepEqual(positionsOf(buildSurroundings(revised, "existing"), "屋后坡地").array,
    positionsOf(buildSurroundings(villa, "existing"), "屋后坡地").array);
  for (const mode of ["existing", "proposed"]) {
    const scene = buildSiteModel(villa, mode, true, true, false);
    assert.ok(scene.getObjectByName("自家前坪"));
    assert.ok(scene.getObjectByName("临河公路"));
    for (const name of ["宅基地示意轮廓", "自家宅基地着色", "自家前坪着色"]) {
      assert.equal(scene.getObjectByName(name), undefined);
    }
  }
});

test("外墙、出檐、入户台阶和前坪的实际三维顶点都处于四边形内", () => {
  const site = buildSiteModel(villa, "proposed", true, true);
  const house = site.getObjectByName("新宅主体");
  const surroundings = site.getObjectByName("航拍场地关系示意");
  const court = surroundings.getObjectByName("自家前坪");
  const plot = homesteadOutline(villa.dimensions.site);
  assert.ok(house.getObjectByName("roof-main"));
  const verify = point => {
    for (const [i, a] of plot.entries()) {
      const b = plot[(i + 1) % 4];
      const dx = b.x - a.x, dz = b.z - a.z;
      const distance = (dx * (point.z - a.z) - dz * (point.x - a.x)) / Math.hypot(dx, dz);
      assert.ok(distance >= -0.003, `越过第 ${i + 1} 条边 ${-distance} mm`);
    }
  };
  verticesIn(surroundings, house, verify);
  verticesIn(surroundings, court, verify);
});

test("现状和新建共用同一水平宅基地，边线和院坪保持齐平", () => {
  const plot = homesteadOutline(villa.dimensions.site);
  for (const mode of ["existing", "proposed"]) {
    const scene = buildSurroundings(villa, mode);
    const ground = positionsOf(scene, "自家宅基地着色");
    const outline = positionsOf(scene, "宅基地示意轮廓", "instanceStart");
    assert.equal(outline.count, 4);
    for (let i = 0; i < outline.count; i++) assert.equal(outline.getY(i), roadsideLotElevation + 175);
    const pavement = scene.getObjectByName("自家前坪");
    assert.equal(new Box3().setFromObject(pavement).max.y, roadsideLotElevation);
    let area = 0;
    for (let i = 0; i < ground.count; i += 3) {
      assert.equal(ground.getY(i), roadsideLotElevation);
      assert.equal(ground.getY(i + 1), roadsideLotElevation);
      assert.equal(ground.getY(i + 2), roadsideLotElevation);
      const dx = ground.getX(i + 1) - ground.getX(i), dz = ground.getZ(i + 1) - ground.getZ(i);
      area += Math.abs(dx * (ground.getZ(i + 2) - ground.getZ(i)) - dz * (ground.getX(i + 2) - ground.getX(i))) / 2;
    }
    assert.ok(Math.abs(area / 1e6 - plotMetrics(villa.dimensions.site).area) < 0.001);
    for (const name of ["自家宅基地着色", "自家前坪着色"]) {
      const vertices = positionsOf(scene, name);
      assert.ok(vertices.count > 0);
      for (let i = 0; i < vertices.count; i++) {
        for (const [j, a] of plot.entries()) {
          const b = plot[(j + 1) % plot.length];
          const dx = b.x - a.x, dz = b.z - a.z;
          assert.ok(dx * (vertices.getZ(i) - a.z) - dz * (vertices.getX(i) - a.x)
            >= -0.003 * Math.hypot(dx, dz));
        }
      }
    }
  }
});

test("原 22 米地块和仅外墙可放下的地块都不会渲染违规新宅", () => {
  for (const plotRearWidth of [18000, 22000]) {
    const site = { ...defaultDimensions.site, plotRearWidth, plotEastDepth: 18430 + Math.round(plotRearWidth * 8500 / 22000) };
    const design = resolveVilla({ ...defaultDimensions, site }, newDraft());
    assert.ok(proposedPlacement(design).issue);
    const geometry = courtyardPlanGeometry(design);
    assert.equal(geometry.house.length, 0);
    assert.equal(geometry.court.length, 0);
    for (const [roof, context] of [[true, true], [false, true], [true, false]]) {
      const scene = buildSiteModel(design, "proposed", roof, context);
      assert.equal(scene.getObjectByName("新宅主体"), undefined);
      assert.ok(scene.getObjectByName("宅基地示意轮廓"));
    }
  }
});

test("西邻间距按最小值校核，提高下限后整栋向东移动", () => {
  const baseline = courtyardPlanGeometry(villa);
  const changed = resolveVilla({ ...defaultDimensions, site: { ...defaultDimensions.site, westGap: 4600 } }, newDraft());
  const next = courtyardPlanGeometry(changed);
  const west = geometry => Math.min(...geometry.house.map(eastCoordinate));
  assert.ok(Math.abs(baseline.westGap - 2000) < 0.02);
  assert.ok(Math.abs(next.westGap - 4600) < 0.02);
  assert.ok(west(next) > west(baseline));
});

test("外立面与三维剖看沿同一墙线保留三樘正门的洞口", () => {
  const full = buildProjectionModel(villa);
  const cut = buildFloorModel(villa, "all", 0);
  full.updateMatrixWorld(true);
  cut.updateMatrixWorld(true);
  const entries = villa.floors[0].walls.flatMap(wall =>
    wall.openings.filter(o => o.kind === "entry").map(opening => ({ wall, opening })));
  assert.equal(entries.length, 3);
  for (const { wall, opening } of entries) {
    const wallMesh = cut.getObjectByName(wall.id);
    const fullWall = full.getObjectByName("floor-0").getObjectByName(wall.id);
    assert.ok(wallMesh, wall.id);
    assert.ok(fullWall, wall.id);
    const { x, z } = openingPoint(wall, opening.at);
    // 凸段正门在 z≈−2000；两翼仍在 z=0。射线从门外朝墙打。
    const outsideZ = z - 300;
    assert.equal(ray(wallMesh, x, 500, outsideZ, 0, 1, 700).length, 0, opening.label);
    assert.ok(ray(wallMesh, x + opening.width / 2 + 75, 500, outsideZ, 0, 1, 700).length > 0, opening.label);
    const origin = full.localToWorld(new Vector3(x, 500 + villa.floors[0].base, outsideZ));
    const target = full.localToWorld(new Vector3(x, 500 + villa.floors[0].base, z));
    assert.ok(new Raycaster(origin, target.sub(origin).normalize(), 0, 700).intersectObject(fullWall, true).length > 0, opening.label);
  }
});

test("共享堂屋侧门相通，楼梯过道侧开敞、两梯共用中墙", () => {
  const cut = buildFloorModel(villa, "all", 0);
  cut.updateMatrixWorld(true);
  assert.ok(cut.getObjectByName("stair-party"));
  assert.equal(villa.floors[0].walls.filter(wall => /stair-(inner|back|front)$/.test(wall.id)).length, 0);
  assert.equal(villa.floors[0].walls.filter(wall => wall.id === "stair-party").length, 1);
  for (const stair of villa.floors[0].stairs) {
    assert.ok(stair.rect.z1 < villa.dimensions.depth, "梯井止于北外墙内皮，不另做梯背墙");
  }
  for (const [unit, side] of [["left", -1], ["right", 1]]) {
    const hall = cut.getObjectByName(unit + "-hall");
    assert.equal(ray(hall, 2300 * side, 470, 2200, side, 0, 650).length, 0);
    assert.ok(ray(hall, 2300 * side, 470, 4000, side, 0, 650).length > 0);
    assert.equal(ray(cut, 3000 * side, 470, 8500, -side, 0, 900).length, 0);
  }
});

test("现状和新建均清理院前与东侧平地的树，保留周边山林", () => {
  const foliage = scene => {
    const positions = [];
    scene.traverse(mesh => {
      if (mesh.geometry?.type === "IcosahedronGeometry") {
        const { x, z } = mesh.position;
        assert.ok(x < 2400 || x > 20300 || z > 21200, "原东侧树带应腾出平地");
        assert.ok(z > 0, "临路院前无树");
        positions.push([x, z, mesh.scale.toArray(), mesh.rotation.y]);
      }
    });
    return positions;
  };
  const old = foliage(buildSiteModel(villa, "existing", true, true));
  const next = foliage(buildSiteModel(villa, "proposed", true, true));
  assert.ok(old.length > 30);
  assert.deepEqual(old, next);
});

test("临路邻房正面沿路留出约两米水泥院坪，院坪不占路面", () => {
  const site = buildSurroundings(villa, "proposed");
  site.updateMatrixWorld(true);
  const neighbors = site.getObjectByName("临路邻房");
  assert.equal(neighbors?.children.length, 4);
  const edgeZ = roadEdge(site);
  for (const house of neighbors.children) {
    const { width, depth } = house.children[0].geometry.parameters;
    const front = x => house.localToWorld(new Vector3(x, 0, -depth / 2));
    const center = front(0);
    const side = Math.sign(house.position.z - center.z);
    assert.equal(side, Math.sign(center.z - (edgeZ(center.x, -1) + edgeZ(center.x, 1)) / 2));
    const court = house.getObjectByName("临路水泥院坪");
    assert.ok(court);
    const courtWidth = court.geometry.parameters.width;
    const courtDepth = court.geometry.parameters.depth;
    assert.equal(courtWidth, width);
    assert.equal(courtDepth, 2000);
    const overlap = court.position.z + courtDepth / 2 + depth / 2;
    assert.ok(overlap >= 0 && overlap <= 15, "院坪内边应接到房屋正面");
    const setbacks = [-courtWidth / 2, 0, courtWidth / 2].map(x => {
      const point = court.localToWorld(new Vector3(x, 0, -courtDepth / 2));
      return side * (point.z - edgeZ(point.x, side));
    });
    assert.ok(setbacks.every(distance => distance >= 90 && distance < 650), String(setbacks));
    assert.ok(Math.abs(setbacks[0] - setbacks[2]) < 65, "应沿该段道路切向布置");
  }
});

const positionsOf = (model, name, attribute = "position") => model.getObjectByName(name).geometry.getAttribute(attribute);
const rowValue = (points, row, x, rows, axis) => {
  const count = points.count / rows;
  let lo = row * count, hi = lo + count - 1;
  while (hi - lo > 1) {
    const mid = (hi + lo) >> 1;
    if (x >= points.getX(mid)) lo = mid;
    else hi = mid;
  }
  const t = (x - points.getX(lo)) / (points.getX(hi) - points.getX(lo));
  return points[axis](lo) + t * (points[axis](hi) - points[axis](lo));
};
const rowDepth = (points, row, x, rows = 2) => rowValue(points, row, x, rows, "getZ");
const slopeToe = (points, x) => rowDepth(points, 0, x, 4);

function verticesIn(ground, home, check) {
  const vector = new Vector3();
  home.traverse(mesh => {
    if (!mesh.isMesh || mesh.name === "临路水泥院坪") return;
    const points = mesh.geometry.getAttribute("position");
    for (let i = 0; i < points.count; i++) {
      ground.worldToLocal(mesh.localToWorld(vector.fromBufferAttribute(points, i)));
      check(vector);
    }
  });
}

test("现状、新建及新宅调参共用同一套后坎和山地", () => {
  const baseline = buildSurroundings(villa, "existing");
  const modified = resolveVilla({ ...defaultDimensions, bays: [4500, 4500, 5200, 4500, 4500], depth: 13000, eave: 850,
    site: { ...defaultDimensions.site, houseBearingOffset: 40, westGap: 2500, houseRearGap: 1750 } }, newDraft());
  for (const scene of [buildSurroundings(villa, "proposed"), buildSurroundings(modified, "proposed"), buildSurroundings(modified, "existing")]) {
    for (const name of ["东侧平地与房后地面", "屋后坡地", "屋后挡墙", "挡墙薄压顶", "屋后平台", "高处水泥院坪", "后山", "自家宅基地着色"]) {
      assert.deepEqual(positionsOf(scene, name).array, positionsOf(baseline, name).array, name);
    }
  }
});

test("屋后岩坎从西邻延伸至东侧，主坎所有顶点落在同一个 88° 平面", () => {
  const site = buildSurroundings(villa, "existing");
  const cutting = positionsOf(site, "屋后坡地");
  const face = positionsOf(site, "屋后挡墙"), cap = positionsOf(site, "挡墙薄压顶");
  const bench = positionsOf(site, "屋后平台"), n = face.count / 2;
  const setbacks = name => {
    const home = site.getObjectByName(name);
    const { width, depth } = home.children[0].geometry.parameters;
    return [-width / 2, 0, width / 2].map(x => {
      const point = home.localToWorld(new Vector3(x, 0, depth / 2));
      return slopeToe(cutting, point.x) - point.z;
    });
  };
  const distances = setbacks("西侧邻房");
  assert.ok(Math.min(...distances) > 0 && Math.max(...distances) - Math.min(...distances) < 0.01, String(distances));
  const [, , eastRear, westRear] = homesteadOutline(defaultDimensions.site);
  const slope = (eastRear.z - westRear.z) / (eastRear.x - westRear.x);
  const rock = x => westRear.z + (x - westRear.x) * slope;
  const groundY = cutting.getY(0);
  for (let i = 0; i < cutting.count; i++) {
    const x = cutting.getX(i);
    if (x < -34000 || x > 15800) continue;
    const depth = rock(x) + (cutting.getY(i) - groundY) * Math.hypot(1, slope) / Math.tan(88 * Math.PI / 180);
    assert.ok(Math.abs(cutting.getZ(i) - depth) < 0.01, `x=${x} 岩面顶点未共面`);
  }
  for (const x of [-29000, -19000, -10000, -8000, -4000, 5000, 10000, 15500]) {
    const z = slopeToe(cutting, x);
    const tangent = (slopeToe(cutting, x + 125) - slopeToe(cutting, x - 125)) / 250;
    const run = (rowDepth(cutting, 3, x, 4) - z) / Math.hypot(1, tangent);
    const rise = rowValue(cutting, 3, x, 4, "getY") - rowValue(cutting, 0, x, 4, "getY");
    const angle = Math.atan2(rise, run) * 180 / Math.PI;
    assert.ok(Math.abs(angle - 88) < 0.35, `x=${x} 主坎断面坡角 ${angle}°`);
  }
  assert.ok(slopeToe(cutting, 14000) > 12500, "坎脚接到原东侧树带后方");
  const plain = positionsOf(site, "东侧平地与房后地面");
  for (let row = 0; row < 5; row++) assert.equal(rowValue(plain, row, 10000, 5, "getY"), roadsideLotElevation);
  const heights = [1, 2, 3, 4].map(row => rowValue(plain, row, 19000, 5, "getY"));
  assert.ok(heights.every((height, i) => i === 0 || height > heights[i - 1]));
  assert.ok(heights[3] - heights[0] > 600 && heights[3] - heights[0] < 1000);
  for (let i = 0; i < n; i++) {
    const x = face.getX(i);
    assert.ok(Math.abs(face.getZ(i) - rowDepth(cutting, 3, x, 4)) < 2);
    assert.equal(face.getZ(i + n), cap.getZ(i));
    assert.ok(Math.abs(cap.getZ(i + n) - rowDepth(bench, 0, x)) < 2);
    assert.ok(cap.getZ(i + n) - cap.getZ(i) <= defaultDimensions.site.rearWallThickness + 0.01);
    if (x < -34000 || x > 15800) continue;
    assert.equal(face.getY(i + n), bench.getY(0), "主岩坎顶部在同一水平高度");
    assert.equal(face.getY(i + n) - face.getY(i), defaultDimensions.site.rearWallHeight);
    const crest = rock(x) + (bench.getY(0) - groundY) * Math.hypot(1, slope) / Math.tan(88 * Math.PI / 180);
    assert.ok(Math.abs(face.getZ(i + n) - crest) < 0.01, "主岩坎顶沿是一条直线");
  }
  assert.ok(face.getX(n - 1) > eastRear.x, "坡顶挡墙延伸过宅基地东后角");
  for (const x of [23700, 38400]) {
    assert.equal(rowDepth(bench, 0, x), rowDepth(bench, 1, x), "东邻背面直接接山坡");
  }
});

test("上排红顶房与院坪同一标高，铺装外缘顺固定坎顶贴齐", () => {
  for (const { rearRun, rearRise } of [defaultDimensions.site, { rearRun: 6800, rearRise: 9100 }]) {
    const design = resolveVilla({ ...defaultDimensions, site: { ...defaultDimensions.site, rearRun, rearRise } }, newDraft());
    const site = buildSurroundings(design, "existing");
    const cap = positionsOf(site, "挡墙薄压顶");
    const top = positionsOf(site, "屋后平台");
    const courtyard = site.getObjectByName("高处水泥院坪");
    const [hall] = site.getObjectByName("屋后房屋").children;
    const { width, depth } = hall.children[0].geometry.parameters;
    const front = [-width / 2, 0, width / 2].map(x => hall.localToWorld(new Vector3(x, 0, -depth / 2)));
    const yaw = hall.rotation.y;
    const [, , eastRear, westRear] = homesteadOutline(design.dimensions.site);
    const rearYaw = Math.atan2(westRear.z - eastRear.z, eastRear.x - westRear.x);
    for (const [i, offset] of [0, 0, 0.06].entries()) {
      const home = site.getObjectByName("屋后房屋").children[i];
      assert.ok(Math.abs(home.rotation.y - rearYaw - offset) < 0.001, "上排各屋按新后界同步转动");
    }
    const setback = front.map(point => (point.z - rowDepth(cap, 1, point.x)) * Math.cos(yaw));
    assert.ok(setback.every(gap => gap >= 1449), `沿坎房前净宽 ${setback}`);
    assert.ok(Math.max(...setback) - Math.min(...setback) < 2, "上排红顶房应与主岩面平行");
    assert.equal(hall.position.y, top.getY(0), "上排房基底与坎顶院坪齐平");
    const paved = courtyard.geometry.getAttribute("position");
    for (let i = 0; i < paved.count / 2; i++) {
      const point = new Vector3().fromBufferAttribute(paved, i);
      const gap = point.z - rowDepth(cap, 1, point.x);
      assert.ok(gap > 0 && gap < 100, `铺装外边贴住坎顶内侧 ${gap}`);
      assert.ok(paved.getZ(i + paved.count / 2) > point.z, "铺装不可跨到坎面");
    }
    assert.equal(courtyard.position.y + paved.getY(0), hall.position.y + 16);
  }
});

test("默认上排一楼地板高于新宅屋脊，梯坎与后山随高处院坪抬高", () => {
  const design = resolveVilla(defaultDimensions, newDraft());
  const peak = Math.max(...roofLayouts(design).map(roof => roof.y + roof.rise));
  const upperFloor = roadsideLotElevation + design.dimensions.site.rearRise;
  assert.ok(upperFloor > roadsideLotElevation + peak,
    `上排一楼 ${upperFloor} 应高于新宅屋脊 ${roadsideLotElevation + peak}`);
  const site = buildSurroundings(design, "proposed");
  const hall = site.getObjectByName("屋后房屋").children[0];
  const mountain = positionsOf(site, "后山");
  assert.equal(hall.position.y, upperFloor);
  assert.ok(mountain.getY(0) >= upperFloor - 1, "后山起点应衔接抬高后的高处平台");
});

test("新宅按后墙净距向内落位，腾出的前坪延伸到临路侧", () => {
  const sample = houseRearGap => {
    const design = resolveVilla({ ...defaultDimensions, site: { ...defaultDimensions.site, houseRearGap } }, newDraft());
    const site = buildSurroundings(design, "proposed");
    const { pose: poses, rearGap, issue } = proposedPlacement(design);
    const cut = positionsOf(site, "屋后坡地");
    assert.equal(issue, null);
    assert.ok(rearGap >= houseRearGap - 1 && rearGap <= houseRearGap + 100, `后墙净距 ${rearGap}`);
    const court = site.getObjectByName("自家前坪").children[0].geometry.getAttribute("position");
    const middle = Math.floor(court.count / 4) * 2;
    const verge = court.getZ(middle + 1) - roadEdge(site)(court.getX(middle + 1), 1);
    assert.ok(verge >= 225 && verge < 1900, `前坪与弧形路缘间距 ${verge}`);
    const westRear = toSite(poses, -design.width / 2, design.dimensions.depth);
    const eastRear = toSite(poses, design.width / 2, design.dimensions.depth);
    const rawGap = point => slopeToe(cut, point.x) - point.z;
    assert.ok(rawGap(westRear) < rawGap(eastRear));
    const [, , plotEastRear, plotWestRear] = homesteadOutline(design.dimensions.site);
    const slope = (plotEastRear.z - plotWestRear.z) / (plotEastRear.x - plotWestRear.x);
    assert.ok(Math.abs(rawGap(westRear) / Math.hypot(1, slope) - rearGap) < 2);
    return {
      centerDepth: Math.hypot(court.getX(middle + 1) - court.getX(middle), court.getZ(middle + 1) - court.getZ(middle)),
      bank: slopeToe(cut, -20000),
    };
  };
  const inner = sample(1000), outer = sample(1500);
  assert.ok(inner.centerDepth > 3000 && inner.centerDepth > outer.centerDepth + 400);
  assert.equal(inner.bank, outer.bank, "调新宅退距时原坡脚位置保持一致");
});

test("下排自家和邻房的实际屋面顶点与坡脚留空，高处房屋落在同一院坪", () => {
  const larger = resolveVilla({ ...defaultDimensions, bays: [6500, 6500, 6500, 6500, 6500], depth: 17000, eave: 1200,
    site: { ...defaultDimensions.site, houseWidth: 17000, plotWidth: 19500, houseDepth: 12200,
      rearDepth: 9000, rearGap: 1700, rearRise: 7900, rearRun: 5300, rearWallThickness: 250 } }, newDraft());
  for (const design of [villa, larger]) {
    for (const mode of ["existing", "proposed"]) {
      const scene = buildSiteModel(design, mode, true, true);
      const site = scene.getObjectByName("航拍场地关系示意");
      const cut = positionsOf(site, "屋后坡地");
      const neighbors = site.getObjectByName("临路邻房").children.slice(0, 3);
      const ours = scene.getObjectByName(mode === "existing" ? "现状老宅" : "新宅主体");
      const lower = ours ? [...neighbors, ours] : neighbors;
      scene.updateMatrixWorld(true);
      for (const home of lower) {
        verticesIn(site, home, ({ x, z }) => {
          const gap = slopeToe(cut, x) - z;
          const roofClearance = home.name === "新宅主体" ? 0 : design.dimensions.site.rearGap;
          assert.ok(gap >= roofClearance - 1, `${mode} ${home.name} 净空 ${gap}`);
        });
      }
      const bench = positionsOf(site, "屋后平台");
      const wall = positionsOf(site, "屋后挡墙");
      const cap = positionsOf(site, "挡墙薄压顶");
      const mid = wall.count >> 2;
      assert.equal(bench.getY(0) - cut.getY(0), design.dimensions.site.rearRise);
      assert.equal(cap.getY(mid) - wall.getY(mid), design.dimensions.site.rearWallHeight);
      assert.ok(Math.abs(cap.getZ(mid + cap.count / 2) - cap.getZ(mid) - design.dimensions.site.rearWallThickness) < 1);
      const homes = site.getObjectByName("屋后房屋").children;
      assert.equal(homes.length, 3);
      for (const home of homes) {
        assert.equal(home.position.y, bench.getY(0));
        verticesIn(site, home, ({ x, z }) => {
          assert.ok(z >= rowDepth(bench, 0, x), "高处屋檐不得伸进坡顶挡墙");
          assert.ok(z <= rowDepth(bench, 1, x), "高处房屋不得被后山穿过");
        });
      }
    }
  }
});

test("靠山侧住宅及院坪比临河公路里侧路缘高约 1500，河侧住宅留在原标高", () => {
  for (const mode of ["existing", "proposed"]) {
    const site = buildSiteModel(villa, mode, true, true);
    site.updateMatrixWorld(true);
    const road = site.getObjectByName("临河公路");
    const positions = road.geometry.getAttribute("position");
    const edgeY = positions.getY(positions.count - 1);
    const shoulder = new Box3().setFromObject(site.getObjectByName("靠山侧路肩高差"));
    assert.equal(shoulder.min.y, edgeY);
    assert.equal(shoulder.max.y - edgeY, 1500);
    const house = site.getObjectByName(mode === "existing" ? "现状老宅" : "新宅主体");
    const court = site.getObjectByName("自家前坪");
    assert.ok(house && court);
    assert.equal(house.position.y - edgeY, 1500);
    assert.ok(Math.abs(new Box3().setFromObject(court).max.y - edgeY - 1500) < 100);
    const neighbors = site.getObjectByName("临路邻房").children;
    assert.deepEqual(neighbors.map(home => home.position.y - edgeY), [1500, 1500, 1500, -220]);
    for (const neighbor of neighbors.slice(0, 3)) {
      const pad = neighbor.getObjectByName("临路水泥院坪");
      const bbox = new Box3().setFromObject(pad);
      assert.ok(Math.abs(bbox.max.y - edgeY - 1500) < 100);
      assert.ok(bbox.min.y > edgeY + 1300, "靠山侧院坪应落在抬高后的地面上");
    }
  }
});
