import * as THREE from "three";
import { Line2 } from "three/addons/lines/Line2.js";
import { LineGeometry } from "three/addons/lines/LineGeometry.js";
import { LineMaterial } from "three/addons/lines/LineMaterial.js";
import { lengthOf, type Point, type Villa } from "./layout.ts";
import { addSceneLabel, buildProjectionModel } from "./model.ts";
import { bearingFromOldHouseOffset, east, eastCoordinate, north, oldHouse, siteRotation, toSite, yawForBearing, type SiteMode, type SitePose } from "./orientation.ts";
import { defaultSite, rearBankAngle, siteFields, type SiteSettings } from "./site-settings.ts";
import { formatMm } from "./units.ts";
import { materials } from "./materials.ts";

const appearance = materials();
const mat = (color: number) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, side: THREE.DoubleSide });
const ground = mat(0x84996d);
const slope = mat(0x7c8e63);
const tintedTerrain = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.94, side: THREE.DoubleSide });
const hill = mat(0x627b58);
const bank = mat(0x9b997c);
const road = mat(0x8f8d82);
const river = new THREE.MeshStandardMaterial({ color: 0x527b76, roughness: 0.53, side: THREE.DoubleSide });
const yard = appearance.courtyard.clone();
yard.side = THREE.DoubleSide;
const concreteYard = appearance.courtyardConcrete.clone();
concreteYard.side = THREE.DoubleSide;
const stone = mat(0x928b7c);
const plotLine = new LineMaterial({ color: 0xc77819, linewidth: 3, side: THREE.DoubleSide, toneMapped: false });
const plotFill = mat(0xdca04b);
plotFill.polygonOffset = true;
plotFill.polygonOffsetFactor = -1;
plotFill.polygonOffsetUnits = -2;
const plotPavingFill = plotFill.clone();
plotPavingFill.color.setHex(0xeec384);
plotPavingFill.polygonOffsetFactor = -3;
plotPavingFill.polygonOffsetUnits = -4;
const platform = appearance.terrace.clone();
platform.side = THREE.DoubleSide;
const platformPaving = appearance.terrace.clone();
platformPaving.side = THREE.DoubleSide;
const plaster = mat(0xcfc6af);
const oldRoof = mat(0x615d53);
const redRoof = mat(0x9f524c);
const oldGlass = mat(0x6f817e);
const blueRoof = mat(0x486c83);
const solar = mat(0x344b72);
const treeMats = [mat(0x617c3e), mat(0x77934b), mat(0x4b6945), mat(0x899e4d)];

const roadHalfWidth = 2530;
const roadEdgeElevation = -80;
// 测绘给的是自家前坪边线，边线到路面之间的路肩在图上没有标宽。
const surveyVerge = 650;
const shoulderRun = 60;
const roadClearance = 950;
export const roadsideLotElevation = roadEdgeElevation + 1500;
const neighborYardDepth = 2000;
const terrainSamples = Array.from({ length: 103 }, (_, i) => -74000 + i * 1500);
const ordered = (xs: number[]) => [...new Set(xs)].sort((a, b) => a - b);

function surveyFront({ houseWidth, houseDepth, plotWidth, courtWest, courtEast, courtStraight }: SiteSettings) {
  const west = -houseWidth / 2, east = west + plotWidth, front = -houseDepth / 2;
  return [toSite(oldHouse, west, front - courtWest), toSite(oldHouse, east - courtStraight, front - courtEast),
    toSite(oldHouse, east, front - courtEast)];
}

// 2.jpg 沿靠山侧路缘取点，按老宅前坪和测绘临路点配准。坐标为场地平面毫米，属航拍估算。
const aerialRoadEdge = [
  { x: -47200, z: -9050 }, { x: -34000, z: -6250 }, { x: -26000, z: -5200 },
  { x: -18900, z: -4100 }, { x: -11600, z: -3560 }, { x: -6200, z: -3590 },
  { x: -1200, z: -3610 }, { x: 3500, z: -3670 },
  { x: 9300, z: -4880 }, { x: 12450, z: -6600 }, { x: 15850, z: -9080 },
  { x: 19100, z: -11050 }, { x: 21700, z: -12500 },
];
const [referenceRoadWest, referenceRoadEast] = surveyFront(defaultSite);

function roadProfile(settings: SiteSettings) {
  const [west, eastTurn] = surveyFront(settings);
  const registered = aerialRoadEdge.map(point => {
    const ratio = THREE.MathUtils.clamp((point.x - referenceRoadWest.x) / (referenceRoadEast.x - referenceRoadWest.x), 0, 1);
    return {
      x: point.x + THREE.MathUtils.lerp(west.x - referenceRoadWest.x, eastTurn.x - referenceRoadEast.x, ratio),
      z: point.z + THREE.MathUtils.lerp(west.z - referenceRoadWest.z, eastTurn.z - referenceRoadEast.z, ratio) - roadHalfWidth,
    };
  });
  const anchors = [{ x: -74000, z: -13500 }, ...registered,
    { x: 32000, z: -21000 }, { x: 52000, z: -24000 }, { x: 79000, z: -27100 },
    ...[west, eastTurn].map(({ x, z }) => ({ x, z: z - surveyVerge - roadHalfWidth }))];
  const line = [...new Map(anchors.map(point => [point.x, point])).values()].sort((a, b) => a.x - b.x);
  const slopes = line.slice(1).map((b, i) => (b.z - line[i].z) / (b.x - line[i].x));
  // 相邻弧段共用切线，同向段采用调和平均，弯顶转向时切线放平以免产生反弯。
  const tangents = line.map((_, i) => {
    const before = slopes[i - 1] ?? slopes[i], after = slopes[i] ?? before;
    return before * after > 0 ? (2 * before * after) / (before + after) : 0;
  });
  const curve = line.slice(1).flatMap((b, i) => {
    const a = line[i], span = b.x - a.x;
    const columns = Math.ceil(span / 250);
    return Array.from({ length: columns }, (_, j) => {
      const t = j / columns, u = 1 - t;
      const z = a.z + (b.z - a.z) * t * t * (3 - 2 * t)
        + span * t * u * (tangents[i] * u - tangents[i + 1] * t);
      return { x: a.x + span * t, z };
    });
  });
  curve.push(line.at(-1)!);
  const samples = curve.map(point => point.x);
  // 校核、图纸和三维网格都取同一组采样线，路缘和相邻地面共用边点。
  const depth = (x: number) => {
    if (x <= curve[0].x) return curve[0].z;
    if (x >= curve.at(-1)!.x) return curve.at(-1)!.z;
    let low = 0, high = curve.length - 1;
    while (low + 1 < high) {
      const mid = (low + high) >> 1;
      if (curve[mid].x <= x) low = mid;
      else high = mid;
    }
    const a = curve[low], b = curve[high];
    return THREE.MathUtils.lerp(a.z, b.z, (x - a.x) / (b.x - a.x));
  };
  return { depth, samples };
}

type RoadProfile = ReturnType<typeof roadProfile>;

function depthWithinRoad(requested: number, clearsRoad: (depth: number) => boolean) {
  if (clearsRoad(requested)) return requested;
  let low = 0, high = requested;
  for (let i = 0; i < 24; i++) {
    const mid = (low + high) / 2;
    if (clearsRoad(mid)) low = mid;
    else high = mid;
  }
  return low;
}

function rearAlignment(settings: SiteSettings, road: RoadProfile): SitePose {
  const { houseDepth, rearDepth } = settings;
  const rearDatum = toSite(oldHouse, 0, houseDepth / 2 + rearDepth);
  const [, westWallFront, westWallRear] = westNeighborFootprint(road);
  const wall = { x: westWallRear.x - westWallFront.x, z: westWallRear.z - westWallFront.z };
  const rearNormal = { x: Math.sin(oldHouse.yaw), z: Math.cos(oldHouse.yaw) };
  // 西界沿西邻东墙，西后角由测绘后段定位。后界和岩坎都垂直于西界。
  const offset = dot(rearNormal, { x: rearDatum.x - westWallFront.x, z: rearDatum.z - westWallFront.z })
    / dot(rearNormal, wall);
  const surveyedRear = { x: westWallFront.x + offset * wall.x, z: westWallFront.z + offset * wall.z,
    yaw: Math.atan2(wall.x, wall.z) };
  // 用原始西侧测绘长度配准西后角，用户修改地块边长时保持该基点及岩坎位置。
  const surveyWestDepth = defaultSite.plotWestDepth;
  const availableDepth = depthWithinRoad(surveyWestDepth, depth =>
    distanceToRoadEdge(toSite(surveyedRear, 0, -depth), road) >= surveyVerge);
  return { ...toSite(surveyedRear, 0, surveyWestDepth - availableDepth), yaw: surveyedRear.yaw };
}

export function homesteadOutline(settings: SiteSettings, road = roadProfile(settings)): Point[] {
  const { plotRearWidth, plotWestDepth, plotEastDepth } = settings;
  const rear = rearAlignment(settings, road);
  const westDepth = depthWithinRoad(plotWestDepth, depth =>
    distanceToRoadEdge(toSite(rear, 0, -depth), road) >= shoulderRun);
  const westFront = toSite(rear, 0, -westDepth);
  const eastFrontAt = (depth: number) => toSite(rear, plotRearWidth, -depth);
  const eastDepth = depthWithinRoad(plotEastDepth, depth =>
    roadEdgeClearance(westFront, eastFrontAt(depth), road) >= shoulderRun);
  return [westFront, eastFrontAt(eastDepth), eastFrontAt(0), toSite(rear, 0, 0)];
}

export function plotMetrics(settings: SiteSettings) {
  const [westFront, eastFront, eastRear, westRear] = homesteadOutline(settings);
  return {
    frontWidth: lengthOf(westFront, eastFront),
    westDepth: lengthOf(westFront, westRear),
    eastDepth: lengthOf(eastFront, eastRear),
    area: (cross(westFront, eastFront, eastRear) + cross(westFront, eastRear, westRear)) / 2_000_000,
  };
}

export function plotEastDepthForFront(settings: SiteSettings, frontWidth: number) {
  const { plotRearWidth } = settings;
  if (!Number.isSafeInteger(frontWidth) || frontWidth < plotRearWidth) {
    throw new Error("临路斜边须为整数，且不小于宅基地后边宽。");
  }
  const { westDepth, eastDepth } = plotMetrics(settings);
  const direction = eastDepth < westDepth ? -1 : 1;
  return Math.round(westDepth + direction * Math.sqrt(frontWidth ** 2 - plotRearWidth ** 2));
}

function insidePlot(point: Point, plot: Point[]) {
  let inside = false;
  for (const [i, a] of plot.entries()) {
    const b = plot[(i + 1) % plot.length];
    if ((a.z > point.z) === (b.z > point.z)) continue;
    if (point.x < a.x + (b.x - a.x) * (point.z - a.z) / (b.z - a.z)) inside = !inside;
  }
  return inside;
}

type TerrainRow = (x: number) => [height: number, depth: number];

function strip(parent: THREE.Group, material: THREE.Material, rows: TerrainRow[], columns = terrainSamples) {
  const points = rows.flatMap(row => columns.flatMap(x => { const [y, z] = row(x); return [x, y, z]; }));
  const indices: number[] = [];
  for (let j = 0; j < rows.length - 1; j++) {
    for (let i = 0; i < columns.length - 1; i++) {
      const a = j * columns.length + i, b = a + columns.length;
      indices.push(a,b,a+1,a+1,b,b+1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, material);
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function box(parent: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function house(parent: THREE.Group, x: number, z: number, w: number, d: number, h: number,
  roof: THREE.Material, angle = 0, y = 0, flat = false, floorCount = 2) {
  const home = new THREE.Group();
  home.position.set(x, y, z);
  home.rotation.y = angle;
  parent.add(home);
  box(home, plaster, w, h, d, 0, h / 2, 0);
  for (let floor = 0; floor < floorCount; floor++) {
    for (const bay of [-1, 0, 1]) {
      box(home, oldGlass, Math.min(w * 0.18, 2100), h / floorCount * 0.53, 95, bay * w / 3, (floor + 0.56) * h / floorCount, -d / 2 - 45);
    }
  }
  if (flat) {
    box(home, roof, w + 230, 230, d + 220, 0, h + 125, 0);
    return home;
  }
  const ridge = Math.min(1600, d * 0.22);
  for (const side of [-1, 1]) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w + 600, 145, Math.hypot(d / 2 + 270, ridge)), roof);
    mesh.position.set(0, h + ridge / 2, side * (d / 4 + 130));
    mesh.rotation.x = side * Math.atan2(ridge, d / 2 + 270);
    mesh.castShadow = mesh.receiveShadow = true;
    home.add(mesh);
  }
  return home;
}

function addRoadsideYard(home: THREE.Group, width: number, houseDepth: number, side: -1 | 1) {
  const geometry = new THREE.BoxGeometry(width, 1, neighborYardDepth);
  const points = geometry.getAttribute("position");
  const roadsideLevel = side === 1 ? 28 : -50 - home.position.y;
  const slabDepth = side === 1 ? 160 : 1700;
  for (let i = 0; i < points.count; i++) {
    const top = points.getZ(i) < 0 ? roadsideLevel : 46;
    points.setY(i, points.getY(i) > 0 ? top : top - slabDepth);
  }
  geometry.computeVertexNormals();
  const court = new THREE.Mesh(geometry, concreteYard);
  // 内边少量埋入外墙，避免两张可见端面重合。
  court.position.z = 8 - (houseDepth + neighborYardDepth) / 2;
  court.receiveShadow = true;
  court.name = "临路水泥院坪";
  home.add(court);
}

// 用院坪临路边定位，弯道转折点参与计算，给水泥院坪留出完整进深。
function roadsidePose(x: number, side: -1 | 1, w: number, d: number, road: RoadProfile): SitePose {
  const roadZ = road.depth;
  const slopeAtSpan = (half: number) => (roadZ(x + half) - roadZ(x - half)) / (2 * half);
  const flatSlope = slopeAtSpan(w / 2);
  const slope = slopeAtSpan(w / (2 * Math.hypot(1, flatSlope)));
  const tilt = Math.atan(slope);
  const halfSpan = Math.cos(tilt) * w / 2;
  const ends = [x - halfSpan, ...road.samples.filter(turn => Math.abs(turn - x) < halfSpan), x + halfSpan];
  const bend = Math.max(...ends.map(end => side * (roadZ(end) - roadZ(x) - slope * (end - x))));
  const courtEdge = roadZ(x) + side * (roadHalfWidth + 100 + bend);
  const centerDepth = neighborYardDepth + d / 2;
  return { x: x - side * Math.sin(tilt) * centerDepth, z: courtEdge + side * Math.cos(tilt) * centerDepth,
    yaw: -tilt + (side === -1 ? Math.PI : 0) };
}

function roadsideHouse(parent: THREE.Group, road: RoadProfile, x: number, side: -1 | 1, w: number, d: number, h: number,
  roof: THREE.Material, y = 0, flat = false, floorCount = 2) {
  const pose = roadsidePose(x, side, w, d, road);
  const home = house(parent, pose.x, pose.z, w, d, h, roof, pose.yaw,
    side === 1 ? roadsideLotElevation : y, flat, floorCount);
  addRoadsideYard(home, w, d, side);
  return home;
}

const westNeighbor = { station: -21800, width: 14300, depth: 8700 };
const uphillNeighbors = [
  { ...westNeighbor, name: "西侧邻房", height: 5150, roof: oldRoof, floors: 2 },
  { station: 23700, width: 11250, depth: 9000, name: "东侧红顶邻房", height: 6400, roof: redRoof, floors: 2 },
  { station: 38400, width: 10500, depth: 7800, name: "东侧蓝顶邻房", height: 8550, roof: blueRoof, floors: 3 },
];
// 2.jpg / 6.jpg：沿坎红顶房、院坝外沿与坎顶基本平行。
const upperHall = { x: -15600, width: 24400, depth: 6800, height: 3100, roof: redRoof, floors: 1 };
const upperBackHomes = [
  { x: -19400, z: 9300, width: 15700, depth: 10200, height: 11300, roof: blueRoof, yaw: 0, floors: 4 },
  { x: -4000, z: 9800, width: 12200, depth: 8000, height: 9500, roof: redRoof, yaw: 0.06, floors: 3 },
];
const upperYardDepth = 2500;
const cutFaceAngle = rearBankAngle * Math.PI / 180;
// 上排红顶房与高处院坝的航拍对位参考。下排坡脚另按靠房位置确定。
const upperBankReferenceDepth = 9500;

function footprint(pose: SitePose, halfWidth: number, front: number, rear: number) {
  return [toSite(pose, -halfWidth, front), toSite(pose, halfWidth, front),
    toSite(pose, halfWidth, rear), toSite(pose, -halfWidth, rear)];
}

function proposedWalls(villa: Villa, pose: SitePose) {
  return footprint(pose, villa.width / 2, 0, villa.dimensions.depth);
}

function roofOutline(home: SitePose & { width: number; depth: number }, extra: number) {
  return footprint(home, home.width / 2 + extra, -home.depth / 2 - extra, home.depth / 2 + extra);
}

function westNeighborFootprint(road: RoadProfile) {
  const { station, width, depth } = westNeighbor;
  return footprint(roadsidePose(station, 1, width, depth, road), width / 2, -depth / 2, depth / 2);
}

function distanceToRoadEdge(point: Point, road: RoadProfile) {
  return point.z - road.depth(point.x) - roadHalfWidth;
}

function roadEdgeClearance(a: Point, b: Point, road: RoadProfile) {
  const edge = [a, b, ...road.samples.filter(x => x > Math.min(a.x, b.x) && x < Math.max(a.x, b.x)).map(x =>
    ({ x, z: THREE.MathUtils.lerp(a.z, b.z, (x - a.x) / (b.x - a.x)) }))];
  return Math.min(...edge.map(point => distanceToRoadEdge(point, road)));
}

function roadClearanceOf(outline: Point[], road: RoadProfile) {
  return Math.min(...outline.map((a, i) => roadEdgeClearance(a, outline[(i + 1) % outline.length], road)));
}

const dot = (a: Point, b: Point) => a.x * b.x + a.z * b.z;
const cross = (a: Point, b: Point, c: Point) => (b.x - a.x) * (c.z - a.z) - (b.z - a.z) * (c.x - a.x);

function projectedHouseOutline(villa: Villa, yaw: number) {
  const house = buildProjectionModel(villa, true, true);
  house.rotation.y = yaw;
  house.updateMatrixWorld(true);
  const point = new THREE.Vector3();
  const points: Point[] = [];
  house.traverse(object => {
    if (!(object instanceof THREE.Mesh)) return;
    const vertices = object.geometry.getAttribute("position");
    for (let i = 0; i < vertices.count; i++) {
      point.fromBufferAttribute(vertices, i).applyMatrix4(object.matrixWorld);
      points.push({ x: point.x, z: point.z });
    }
  });
  // 外轮廓取实际网格的水平凸包，包含出檐、台阶、阳台和外饰，整栋统一校核。
  points.sort((a, b) => a.x - b.x || a.z - b.z);
  const chain = (sorted: Point[]) => {
    const hull: Point[] = [];
    for (const p of sorted) {
      while (hull.length >= 2 && cross(hull[hull.length - 2], hull[hull.length - 1], p) <= 0) hull.pop();
      hull.push(p);
    }
    return hull.slice(0, -1);
  };
  return [...chain(points), ...chain(points.reverse())];
}

function plotEdges(plot: Point[]) {
  return plot.map((a, i) => {
    const b = plot[(i + 1) % plot.length];
    const length = Math.hypot(b.x - a.x, b.z - a.z);
    const inward = { x: (a.z - b.z) / length, z: (b.x - a.x) / length };
    return { inward, minimum: dot(inward, a) };
  });
}

function plotLimits(plot: Point[], outline: Point[]) {
  return plotEdges(plot).map(({ inward, minimum }) => ({
    inward, minimum: minimum + 0.1 - Math.min(...outline.map(point => dot(inward, point))),
  }));
}

const interpolatePoint = (a: Point, b: Point, t: number) =>
  ({ x: THREE.MathUtils.lerp(a.x, b.x, t), z: THREE.MathUtils.lerp(a.z, b.z, t) });

function clipHalfPlane<T extends Point>(polygon: T[], normal: Point, minimum: number,
  interpolate: (a: T, b: T, t: number) => T) {
  return polygon.flatMap((a, i) => {
    const b = polygon[(i + 1) % polygon.length];
    const da = dot(normal, a) - minimum, db = dot(normal, b) - minimum;
    const points = da >= 0 ? [a] : [];
    if ((da >= 0) !== (db >= 0)) {
      const t = da / (da - db);
      points.push(interpolate(a, b, t));
    }
    return points;
  });
}

function depthRange(limits: ReturnType<typeof plotLimits>, lateral: number) {
  let min = -Infinity, max = Infinity;
  for (const { inward, minimum } of limits) {
    const required = minimum - dot(inward, east) * lateral;
    const rate = dot(inward, north);
    if (Math.abs(rate) < 1e-9) {
      if (required > 0) return null;
    } else if (rate > 0) min = Math.max(min, required / rate);
    else max = Math.min(max, required / rate);
  }
  return min <= max ? { min, max } : null;
}

type SitePlacement = { pose: SitePose; issue: string | null; rearGap: number; westGap: number };
const placements = new WeakMap<Villa, SitePlacement>();

export function proposedPlacement(villa: Villa): SitePlacement {
  const saved = placements.get(villa);
  if (saved) return saved;
  const result = calculatePlacement(villa);
  placements.set(villa, result);
  return result;
}

function calculatePlacement(villa: Villa): SitePlacement {
  const settings = villa.dimensions.site;
  const road = roadProfile(settings);
  const plot = homesteadOutline(villa.dimensions.site, road);
  const yaw = yawForBearing(bearingFromOldHouseOffset(settings.houseBearingOffset));
  const walls = proposedWalls(villa, { x: 0, z: 0, yaw });
  const westWall = Math.min(...walls.map(eastCoordinate));
  const neighborEdge = Math.max(...westNeighborFootprint(road).map(eastCoordinate));
  const westLimit = neighborEdge + settings.westGap - westWall;
  const at = (lateral: number, depth: number) =>
    ({ x: east.x * lateral + north.x * depth, z: east.z * lateral + north.z * depth, yaw });
  const center = plot.reduce((sum, point) => sum + dot(point, north) / plot.length, 0);
  const reject = (issue: string): SitePlacement => ({
    pose: at(westLimit, center - villa.dimensions.depth / 2), issue, rearGap: 0, westGap: settings.westGap,
  });
  const rearYaw = rearAlignment(settings, road).yaw;
  const angle = yaw - rearYaw;
  const wallSpan = villa.width * Math.abs(Math.cos(angle)) + villa.dimensions.depth * Math.abs(Math.sin(angle));
  const rearDirection = { x: Math.cos(rearYaw), z: -Math.sin(rearYaw) };
  const across = plot.map(point => dot(point, rearDirection));
  const plotWidth = Math.max(...across) - Math.min(...across);
  if (wallSpan > plotWidth) {
    return reject(`按当前朝向，外墙横跨 ${formatMm(wallSpan)} mm，超过地块沿后边方向的总宽 ${formatMm(plotWidth)} mm。`);
  }
  const envelope = projectedHouseOutline(villa, yaw);
  const limits = plotLimits(plot, envelope);
  // 把实际外轮廓的尺寸从地块各边扣除，得到可放置建筑原点的区域。原点在房屋前墙内。
  const region = limits.reduce((available, { inward, minimum }) => clipHalfPlane(available, inward, minimum, interpolatePoint),
    clipHalfPlane(plot, east, westLimit, interpolatePoint));
  if (!region.length) return reject("按当前朝向和西邻净距，整栋外轮廓无法完全置于宅基地内。");
  const { toe } = rearProfile(villa, road);
  const tryLateral = (lateral: number): SitePlacement | null => {
    const range = depthRange(limits, lateral);
    if (!range) return null;
    const translate = (outline: Point[], depth: number) => {
      const { x, z } = at(lateral, depth);
      return outline.map(point => ({ x: point.x + x, z: point.z + z }));
    };
    const wallGap = (depth: number) => clearanceToToe(translate(walls, depth), toe);
    const clearsBank = (depth: number) => wallGap(depth) >= settings.houseRearGap
      && clearanceToToe(translate(envelope, depth), toe) >= 35;
    if (!clearsBank(range.min)) return null;
    let { min, max } = range;
    if (!clearsBank(max)) {
      for (let i = 0; i < 24; i++) {
        const mid = (min + max) / 2;
        if (clearsBank(mid)) min = mid;
        else max = mid;
      }
      max = min;
    }
    if (roadClearanceOf(translate(walls, max), road) < roadClearance
      || roadClearanceOf(translate(envelope, max), road) < 35) return null;
    return { pose: at(lateral, max), issue: null, rearGap: wallGap(max), westGap: lateral + westWall - neighborEdge };
  };
  // 优先用设定的西邻下限。如西边线、道路或岩坎限制落位，只往东找合规位置。
  const start = Math.max(westLimit, Math.min(...region.map(eastCoordinate)));
  const end = Math.max(...region.map(eastCoordinate));
  const stations = ordered([start, Math.min(start + 0.01, end), ...region.map(eastCoordinate).filter(x => x > start),
    ...Array.from({ length: Math.floor((end - start) / 200) }, (_, i) => start + (i + 1) * 200)]);
  let previous = start;
  for (const lateral of stations) {
    let placement = tryLateral(lateral);
    if (placement) {
      let low = previous, high = lateral;
      while (high - low > 1) {
        const middle = (low + high) / 2;
        const trial = tryLateral(middle);
        if (trial) {
          high = middle;
          placement = trial;
        } else low = middle;
      }
      return placement;
    }
    previous = lateral;
  }
  return reject("宅基地内无法同时避开道路并留足屋后岩坎净距。");
}

function clearanceToToe(outline: Point[], toe: (x: number) => number) {
  let nearest = Infinity;
  for (const [i, a] of outline.entries()) {
    const b = outline[(i + 1) % outline.length];
    const steps = Math.ceil(Math.hypot(a.x - b.x, a.z - b.z) / 250);
    for (let j = 0; j < steps; j++) {
      const x = THREE.MathUtils.lerp(a.x, b.x, j / steps);
      const z = THREE.MathUtils.lerp(a.z, b.z, j / steps);
      const slope = (toe(x + 125) - toe(x - 125)) / 250;
      nearest = Math.min(nearest, (toe(x) - z) / Math.hypot(1, slope));
    }
  }
  return nearest;
}

function existingSurvey(villa: Villa) {
  const { houseWidth, houseDepth, plotWidth } = villa.dimensions.site;
  const west = -houseWidth / 2, eastEdge = west + plotWidth;
  const front = -houseDepth / 2, rear = houseDepth / 2;
  return [...surveyFront(villa.dimensions.site), toSite(oldHouse, eastEdge, rear), toSite(oldHouse, -west, rear),
    toSite(oldHouse, -west, front + 10), toSite(oldHouse, west, front + 10)];
}

function addSurveyCourt(parent: THREE.Group, survey: Point[]) {
  const points = survey.map(({ x, z }) => new THREE.Vector2(x, z));
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(points.flatMap(({ x, y }) => [x, 0, y]), 3));
  geometry.setIndex(THREE.ShapeUtils.triangulateShape(points, []).flat());
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, yard);
  mesh.receiveShadow = true;
  parent.add(mesh);
}

function addPlotOutline(parent: THREE.Group, plot: Point[]) {
  const geometry = new LineGeometry();
  geometry.setPositions([...plot, plot[0]].flatMap(({ x, z }) => [x, roadsideLotElevation + 175, z]));
  const outline = new Line2(geometry, plotLine);
  outline.name = "宅基地示意轮廓";
  parent.add(outline);
  for (const [i, a] of plot.entries()) {
    const b = plot[(i + 1) % plot.length];
    const x = (a.x + b.x) / 2, z = (a.z + b.z) / 2;
    addSceneLabel(parent, `${formatMm(lengthOf(a, b))} mm`, x, roadsideLotElevation + 1050, z, true);
  }
}

function plotFillMesh(plot: Point[], surfaces: THREE.Mesh[], material: THREE.Material) {
  const edges = plotEdges(plot);
  const positions: number[] = [];
  const interpolate = (a: THREE.Vector3, b: THREE.Vector3, t: number) => a.clone().lerp(b, t);
  // 在原地形三角面上裁出地块着色范围，保持地面标高、阴影和黄线闭合。
  for (const { geometry } of surfaces) {
    const vertices = geometry.getAttribute("position");
    const indices = geometry.getIndex()!;
    for (let i = 0; i < indices.count; i += 3) {
      let polygon = [i, i + 1, i + 2].map(index =>
        new THREE.Vector3().fromBufferAttribute(vertices, indices.getX(index)));
      for (const { inward, minimum } of edges) {
        polygon = clipHalfPlane(polygon, inward, minimum, interpolate);
        if (polygon.length < 3) break;
      }
      for (let j = 2; j < polygon.length; j++) {
        for (const point of [polygon[0], polygon[j - 1], polygon[j]]) positions.push(point.x, point.y, point.z);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  const surface = new THREE.Mesh(geometry, material);
  surface.receiveShadow = true;
  return surface;
}

function rearEnvelope(outlines: Point[][], x: number) {
  let depth = -Infinity;
  for (const outline of outlines) {
    for (const [i, a] of outline.entries()) {
      const b = outline[(i + 1) % outline.length];
      depth = Math.max(depth, a.z - 1.75 * Math.abs(a.x - x));
      if (x > Math.min(a.x, b.x) && x < Math.max(a.x, b.x)) {
        depth = Math.max(depth, THREE.MathUtils.lerp(a.z, b.z, (x - a.x) / (b.x - a.x)));
      }
    }
  }
  return depth;
}

function proposedCourtEdges(villa: Villa, pose: SitePose, plot: Point[], road: RoadProfile) {
  const half = villa.width / 2;
  const columns = Math.ceil(2 * half / 250);
  const limit = (point: Point) => road.depth(point.x) + roadHalfWidth + 230;
  const { toe } = rearProfile(villa, road);
  const courtDirection = { x: Math.sin(pose.yaw), z: Math.cos(pose.yaw) };
  const depthFrom = (point: Point) => (pose.x - point.x) * courtDirection.x + (pose.z - point.z) * courtDirection.z;
  const maxDepth = Math.max(0, ...plot.map(depthFrom)) + 35;
  const clampToShoulder = (point: Point) => ({ x: point.x, z: Math.max(point.z, limit(point)) });
  return Array.from({ length: columns + 1 }, (_, i) => {
    const x = -half + i * 2 * half / columns;
    const near = toSite(pose, x, 35);
    let min = 0, max = maxDepth;
    // 前坪跟随新宅旋转，临路、宅基地侧缘及固定岩坎共同限深。
    for (let j = 0; j < 14; j++) {
      const depth = (min + max) / 2;
      const edge = toSite(pose, x, 35 - depth);
      if (edge.z >= limit(edge) && edge.z < toe(edge.x) && insidePlot(edge, plot)) min = depth;
      else max = depth;
    }
    const far = toSite(pose, x, 35 - min);
    return { near: clampToShoulder(near), far: clampToShoulder(far), wall: toSite(pose, x, 0) };
  });
}

function proposedCourt(villa: Villa, pose: SitePose, plot: Point[], road: RoadProfile) {
  const sections = proposedCourtEdges(villa, pose, plot, road);
  const points = sections.flatMap(({ near, far }) => [near.x, 0, near.z, far.x, 0, far.z]);
  const indices: number[] = [];
  for (let i = 1; i < sections.length; i++) {
    const a = i * 2 - 2;
    indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, yard);
  mesh.receiveShadow = true;
  return mesh;
}

export function courtyardPlanGeometry(villa: Villa) {
  const road = roadProfile(villa.dimensions.site);
  const { pose, issue, rearGap, westGap } = proposedPlacement(villa);
  const plot = homesteadOutline(villa.dimensions.site, road);
  const house = issue ? [] : proposedWalls(villa, pose);
  const court = issue ? [] : proposedCourtEdges(villa, pose, plot, road);
  const { station, width, depth } = westNeighbor;
  const neighbor = roadsidePose(station, 1, width, depth, road);
  const neighborWalls = westNeighborFootprint(road);
  const neighborCourt = footprint(neighbor, width / 2, 8 - depth / 2 - neighborYardDepth, 8 - depth / 2);
  const xs = [...plot, ...house, ...neighborWalls, ...neighborCourt].map(point => point.x);
  const west = Math.min(...xs) - 1800, east = Math.max(...xs) + 1800;
  const stations = [west, ...road.samples.filter(x => x > west && x < east), east];
  const roadEdges = (offset: number) => stations.map(x => ({ x, z: road.depth(x) + offset }));
  const roadOutline = [...roadEdges(-roadHalfWidth), ...roadEdges(roadHalfWidth).reverse()];
  return { pose, plot, house, court, neighborWalls, neighborCourt, roadOutline, westGap, rearGap, issue };
}

function paintTerrain(mesh: THREE.Mesh, soil: number, exposed: number, amount: (x: number) => number) {
  const positions = mesh.geometry.getAttribute("position");
  const base = new THREE.Color(soil), accent = new THREE.Color(exposed), color = new THREE.Color();
  const colors: number[] = [];
  for (let i = 0; i < positions.count; i++) {
    color.copy(base).lerp(accent, amount(positions.getX(i)));
    colors.push(color.r, color.g, color.b);
  }
  mesh.geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
}

function rearProfile(villa: Villa, road: RoadProfile) {
  const settings = villa.dimensions.site;
  const { rearGap } = settings;
  const rear = rearAlignment(settings, road);
  const eastEdgeAt = (depth: number) => toSite(rear, settings.plotRearWidth, -depth);
  const eastRoadDepth = depthWithinRoad(siteFields.plotEastDepth.max, depth =>
    distanceToRoadEdge(eastEdgeAt(depth), road) >= shoulderRun);
  // 东侧坡地从宅基地整条东界的外侧起坡。坡脚沿原岩面延伸到新的地面标高。
  const gradeWest = Math.max(eastEdgeAt(0).x, eastEdgeAt(eastRoadDepth).x) + 250;
  const eastRise = (x: number) => 880 * THREE.MathUtils.smoothstep(x, gradeWest, gradeWest + 4000)
    * (1 - THREE.MathUtils.smoothstep(x, 19000, 22500));
  const toeHeight = (x: number) => roadsideLotElevation + eastRise(x);
  const bankSlope = -Math.tan(rear.yaw);
  const bankDepth = ({ x, z }: Point) => z - bankSlope * x;
  const depthToBank = Math.hypot(1, bankSlope);
  const faceRun = (rise: number) => rise * depthToBank / Math.tan(cutFaceAngle);
  const rockOrigin = bankDepth(rear);
  const bankWest = -34000;
  const bankEast = 15800;
  const bankBreaks = [bankWest - 7000, bankWest, bankEast, bankEast + 6700];
  const bankCoverage = (x: number) => THREE.MathUtils.smoothstep(x, bankBreaks[0], bankWest)
    * (1 - THREE.MathUtils.smoothstep(x, bankEast, bankBreaks[3]));
  const easternOutline = uphillNeighbors.slice(1).map(home =>
    roofOutline({ ...home, ...roadsidePose(home.station, 1, home.width, home.depth, road) }, 350 + rearGap));
  const toe = (x: number) => {
    const amount = bankCoverage(x);
    const rock = rockOrigin + bankSlope * x + faceRun(toeHeight(x) - roadsideLotElevation);
    if (amount === 1) return rock;
    const hillside = Math.max(road.depth(x) + 13400, rearEnvelope(easternOutline, x) + 100);
    return THREE.MathUtils.lerp(hillside, rock, amount);
  };
  return { toe, toeHeight, eastRise, gradeWest, bankCoverage, bankBreaks, easternOutline, bankSlope, bankDepth, depthToBank, faceRun, yaw: rear.yaw };
}

function rearTerrain(site: THREE.Group, villa: Villa, road: RoadProfile, roadEdge: TerrainRow) {
  const { rearRise, rearRun, rearWallHeight, rearWallThickness } = villa.dimensions.site;
  const { toe, toeHeight, eastRise, gradeWest, bankCoverage, bankBreaks, easternOutline, bankSlope, bankDepth, depthToBank, faceRun, yaw } = rearProfile(villa, road);
  const level = roadsideLotElevation + rearRise;
  // 整个岩面共用一个坡向和垂直倾角，挡墙与岩面沿同一平面上接。
  const cutBack = (x: number) => {
    const rise = level - rearWallHeight * bankCoverage(x) - toeHeight(x);
    return toe(x) + THREE.MathUtils.lerp(12500, faceRun(rise), bankCoverage(x));
  };
  const samples = ordered([...road.samples, ...easternOutline.flat().map(point => point.x), ...bankBreaks,
    gradeWest, gradeWest + 4000, 19000, 22500, ...Array.from({ length: 613 }, (_, i) => -74000 + i * 250)]);
  const wallSamples = samples.filter(x => x >= bankBreaks[0] && x <= bankBreaks[3]);
  const capWidth = (x: number) => rearWallThickness * bankCoverage(x);
  const wallBack = (x: number) => cutBack(x) + faceRun(rearWallHeight * bankCoverage(x));
  const benchStart = (x: number) => wallBack(x) + capWidth(x);

  // 上排房与岩坎平行，房基及院坝共用同一标高。
  const nominalFront = bankDepth({ x: upperHall.x, z: upperBankReferenceDepth }) + rearRun + upperYardDepth * depthToBank;
  const hallHalfSpan = upperHall.width / 2 + 2400;
  const nearbyCrest = samples.filter(x => Math.abs(x - upperHall.x) < hallHalfSpan)
    .map(x => bankDepth({ x, z: benchStart(x) }));
  const hallFront = Math.max(nominalFront, Math.max(...nearbyCrest) + 1450 * depthToBank);
  const hall = { ...upperHall, yaw, z: hallFront + bankSlope * upperHall.x + upperHall.depth / 2 * depthToBank };
  const upperHomes = [hall, ...upperBackHomes.map(home => ({
    ...home, ...toSite(hall, home.x, home.z), yaw: hall.yaw + home.yaw,
  }))];
  // 上排最西侧的屋檐仍需落在平台上，避开岩面以外向山坡的收口。
  const platformShift = Math.max(0, ...upperHomes.flatMap(home => roofOutline(home, 400)
    .map(point => benchStart(point.x) + 150 - point.z)));
  for (const home of upperHomes) home.z += platformShift;
  const upperOutline = upperHomes.map(home => roofOutline(home, 1400));
  const upperSides = upperOutline.flat().map(point => point.x);
  const apronWest = Math.min(...upperSides), apronEast = Math.max(...upperSides);
  const benchEnd = (x: number) => {
    const start = benchStart(x);
    const end = Math.max(start + 1700 * bankCoverage(x), rearEnvelope(upperOutline, x));
    // 高处院坝只托住实际有房的这一段，两侧边缘平顺过渡至原坡。
    const amount = THREE.MathUtils.smoothstep(x, apronWest - 4700, apronWest)
      * (1 - THREE.MathUtils.smoothstep(x, apronEast, apronEast + 4700));
    return THREE.MathUtils.lerp(start, end, amount);
  };

  const shoulder: TerrainRow = x => [roadsideLotElevation, roadEdge(x)[1] + shoulderRun];
  strip(site, stone, [roadEdge, shoulder], road.samples).name = "靠山侧路肩高差";
  const toeRow: TerrainRow = x => [toeHeight(x), toe(x)];
  // 东侧先保留近水平的开阔地，靠山侧分段抬升，与坡脚共用同一边线。
  const survey = existingSurvey(villa);
  const gradeStart = (x: number) => {
    const start = shoulder(x)[1];
    const end = toe(x);
    const pavedEdge = rearEnvelope([survey], x) + 80;
    return Math.min(end - 10, Math.max(THREE.MathUtils.lerp(start, end, 0.55), pavedEdge));
  };
  const plainRows: TerrainRow[] = [0, 0.34, 0.67].map(step => x =>
    [roadsideLotElevation + eastRise(x) * step ** 2, THREE.MathUtils.lerp(gradeStart(x), toe(x), step)]);
  const cutTop: TerrainRow = x => [level - rearWallHeight * bankCoverage(x), cutBack(x)];
  const slopeRows: TerrainRow[] = [toeRow, ...[0.28, 0.57].map(step => (x: number): [number, number] => {
    const [low, front] = toeRow(x), [high, back] = cutTop(x);
    const rise = THREE.MathUtils.lerp(step * step * (2 - step), step, bankCoverage(x));
    return [THREE.MathUtils.lerp(low, high, rise), THREE.MathUtils.lerp(front, back, step)];
  }), cutTop];
  const wallTop: TerrainRow = x => [level, wallBack(x)];
  const capBack: TerrainRow = x => [level, benchStart(x)];
  const end: TerrainRow = x => [level, benchEnd(x)];
  const distantRows: TerrainRow[] = [4600, 10200, 18200, 28300, 39000, 51000].map(run => x => {
    const mountainGrade = 0.32 + 0.14 * Math.sin((x + 1300) / 17000);
    const approach = 9500 * (1 - Math.exp(-run / 9500));
    const rise = run * mountainGrade + approach * (rearRise / 12500 - mountainGrade) * (1 - bankCoverage(x));
    // 场地转折在山脚消退，远坡逐渐回到整体山势。
    const foot = benchEnd(x);
    const offset = road.depth(x) + 30500 - foot;
    const relax = 1 - Math.exp(-run / Math.max(13500, Math.abs(offset) + 1600));
    return [level + rise, foot + run + offset * relax];
  });
  const lowerGround = strip(site, ground, [shoulder, ...plainRows, toeRow], samples);
  lowerGround.name = "东侧平地与房后地面";

  const cutting = strip(site, tintedTerrain, slopeRows, samples);
  cutting.name = "屋后坡地";
  paintTerrain(cutting, slope.color.getHex(), 0xaca89d, bankCoverage);
  strip(site, stone, [cutTop, wallTop], wallSamples).name = "屋后挡墙";
  strip(site, platform, [wallTop, capBack], wallSamples).name = "挡墙薄压顶";

  strip(site, ground, [capBack, end], samples).name = "屋后平台";
  const halfYard = hall.width / 2 + 650;
  const yardRear = toSite(hall, 0, hall.depth / 2 + 1000);
  const yardWest = toSite(hall, -halfYard, 0).x, yardEast = toSite(hall, halfYard, 0).x;
  const yardColumns = [yardWest, ...samples.filter(x => x > yardWest && x < yardEast), yardEast];
  const upperYard = strip(site, platformPaving, [x => [level + 16, benchStart(x) + 50], x =>
    [level + 16, Math.min(benchEnd(x), yardRear.z + (x - yardRear.x) * bankSlope)]], yardColumns);
  upperYard.name = "高处水泥院坪";
  upperYard.receiveShadow = true;
  strip(site, hill, [end, ...distantRows], samples).name = "后山";

  const rearHouses = new THREE.Group();
  rearHouses.name = "屋后房屋";
  site.add(rearHouses);
  for (const home of upperHomes) {
    house(rearHouses, home.x, home.z, home.width, home.depth, home.height,
      home.roof, home.yaw, level, false, home.floors);
  }

  const rows = [shoulder, ...plainRows, ...slopeRows, wallTop, capBack, end, ...distantRows];
  const groundLevel = (x: number, z: number) => {
    let [low, front] = rows[0](x);
    if (z <= front) return low;
    for (const row of rows.slice(1)) {
      const [high, back] = row(x);
      if (z <= back) return THREE.MathUtils.lerp(low, high, (z - front) / (back - front));
      [low, front] = [high, back];
    }
    return low;
  };
  return { groundLevel, lowerGround };
}

function trees(site: THREE.Group, plot: Point[], groundLevel: (x: number, z: number) => number) {
  const cone = new THREE.IcosahedronGeometry(1, 1);
  let seed = 9931;
  const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  for (let i = 0; i < 260; i++) {
    const x = -66000 + random() * 142000, z = 14600 + random() * 50300;
    const height = 2200 + random() * 4700, radius = 880 + random() * 1200;
    const material = treeMats[Math.floor(random() * treeMats.length)];
    const angle = random() * Math.PI;
    // 红框范围内保留开阔地，山坡与远处树群继续入景。
    if (z - radius < 36000 && x > -41000 && x < 13300) continue;
    if (z - radius < 21200 && x - radius < 20300 && x + radius > 2400) continue;
    if ([{ x, z }, { x: x - radius, z }, { x: x + radius, z }, { x, z: z - radius }, { x, z: z + radius }]
      .some(point => insidePlot(point, plot))) continue;
    const y = groundLevel(x, z);
    const foliage = new THREE.Mesh(cone, material);
    foliage.scale.set(radius, height * 0.46, radius * 0.92);
    foliage.position.set(x, y + height * 0.68, z);
    foliage.rotation.y = angle;
    foliage.receiveShadow = true;
    site.add(foliage);
  }
}

export function buildSurroundings(villa: Villa, mode: SiteMode, showPlot = true) {
  const site = new THREE.Group();
  site.name = "航拍场地关系示意";
  const roadProfileForSite = roadProfile(villa.dimensions.site);
  const roadSamples = roadProfileForSite.samples;
  const off = (y: number, delta: number) => (x: number): [number, number] => [y, roadProfileForSite.depth(x) + delta];
  strip(site, bank, [off(-5200,-47500), off(-4650,-33300), off(-3930,-30300)], roadSamples);
  strip(site, river, [off(-3930,-30300), off(-3930,-10000)], roadSamples);
  strip(site, bank, [off(-3930,-10000), off(-2800,-7100), off(-1800,-5100), off(roadEdgeElevation,-roadHalfWidth)], roadSamples);
  strip(site, road, [off(roadEdgeElevation,-roadHalfWidth), off(-10,0), off(roadEdgeElevation,roadHalfWidth)], roadSamples).name = "临河公路";
  const plot = homesteadOutline(villa.dimensions.site, roadProfileForSite);
  const { groundLevel, lowerGround } = rearTerrain(site, villa, roadProfileForSite, off(roadEdgeElevation, roadHalfWidth));
  if (showPlot) {
    const highlight = plotFillMesh(plot, [lowerGround], plotFill);
    highlight.name = "自家宅基地着色";
    site.add(highlight);
  }
  const court = new THREE.Group();
  court.name = "自家前坪";
  court.position.y = roadsideLotElevation;
  site.add(court);
  if (mode === "existing") addSurveyCourt(court, existingSurvey(villa));
  else {
    const { pose, issue } = proposedPlacement(villa);
    if (!issue) court.add(proposedCourt(villa, pose, plot, roadProfileForSite));
  }
  const paving = court.children.filter(surface => surface instanceof THREE.Mesh);
  if (showPlot && paving.length) {
    const highlight = plotFillMesh(plot, paving, plotPavingFill);
    highlight.name = "自家前坪着色";
    court.add(highlight);
  }
  if (showPlot) addPlotOutline(site, plot);
  const neighbors = new THREE.Group();
  neighbors.name = "临路邻房";
  site.add(neighbors);
  for (const home of uphillNeighbors) {
    roadsideHouse(neighbors, roadProfileForSite, home.station, 1, home.width, home.depth, home.height, home.roof, 0, false, home.floors).name = home.name;
  }
  const neighbor = neighbors.children[0];
  box(neighbor, redRoof, 5500, 230, 9250, -4625, 6320, 0);
  const riverside = roadsideHouse(neighbors, roadProfileForSite, -23300, -1, 11400, 5900, 6450, blueRoof, -300, true);
  box(riverside, stone, 11340, 3200, 5840, 0, -1590, 0);
  for (let x = -4560; x <= 4560; x += 1140) {
    for (const z of [-1900, -650, 650, 1900]) box(riverside, solar, 1080, 60, 1160, x, 6745, z);
  }
  if (mode === "existing") {
    // 近景红框老宅的屋面与黄框并不平行。
    const { houseWidth, houseDepth, houseHeight } = villa.dimensions.site;
    const old = house(site, oldHouse.x, oldHouse.z, houseWidth, houseDepth, houseHeight, oldRoof, oldHouse.yaw, roadsideLotElevation, true);
    old.name = "现状老宅";
    box(old, blueRoof, houseWidth * 0.16, 220, houseDepth * 0.13, houseWidth * 0.18, houseHeight + 345, -houseDepth * 0.36);
  }
  trees(site, plot, groundLevel);
  return site;
}

export function buildSiteModel(villa: Villa, mode: SiteMode, showRoof: boolean, showContext: boolean, showPlot = true) {
  const site = new THREE.Group();
  site.scale.x = -1;
  site.rotation.y = siteRotation;
  const { pose, issue } = proposedPlacement(villa);
  if (showContext || mode === "existing" || issue) site.add(buildSurroundings(villa, mode, showPlot));
  if (mode === "existing" || issue) return site;
  const house = buildProjectionModel(villa, showRoof, true);
  house.position.set(pose.x, roadsideLotElevation, pose.z);
  house.rotation.y = pose.yaw;
  site.add(house);
  return site;
}
