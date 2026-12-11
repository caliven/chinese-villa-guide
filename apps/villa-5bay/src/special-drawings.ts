import { Box3, Mesh, Vector3, type MeshStandardMaterial, type Object3D } from "three";
import { bayEdges, floorNames, lengthOf, type Point, type Villa } from "./layout.ts";
import { buildProjectionModel } from "./model.ts";
import { bearingFromOldHouseOffset, east, north } from "./orientation.ts";
import { courtyardPlanGeometry } from "./site-model.ts";
import { escapeHtml, formatMm } from "./units.ts";

export type SpecialDrawing = "courtyard" | "roof" | "elevation";
export type RoofView = "roof" | "slab";
export type ElevationView = "front" | "rear" | "left" | "right";

const titles = {
  courtyard: "整体院坪平面",
  roof: "屋顶设计图",
  elevation: "建筑立面图",
};
const roofViews = { roof: "瓦屋顶平面", slab: "屋顶层平面" };
const elevationViews = { front: "正立面", rear: "背立面", left: "左侧立面", right: "右侧立面" };
const headingOffsets = { front: 0, rear: 180, left: -90, right: 90 };
const compass = ["北", "东北", "东", "东南", "南", "西南", "西", "西北"];
function elevationDirection(heading: number, view: ElevationView) {
  const bearing = (heading + headingOffsets[view] + 360) % 360;
  return `朝${compass[Math.round(bearing / 45) % 8]} · 约 ${bearing}°`;
}

type XY = { x: number; y: number };
type Bounds = { left: number; top: number; right: number; bottom: number };
const xy = (x: number, y: number): XY => ({ x, y });
const n = formatMm;
const coordinate = ({ x, y }: XY) => `${n(x)},${n(y)}`;
const points = (vertices: XY[]) => vertices.map(coordinate).join(" ");
const polygon = (vertices: XY[], cls: string, attrs = "") => `<polygon class="${cls}" points="${points(vertices)}"${attrs}/>`;
const line = (a: XY, b: XY, cls: string) =>
  `<path class="${cls}" d="M${coordinate(a)} L${coordinate(b)}"/>`;
function label(x: number, y: number, value: string, cls = "drawing-label", anchor = "middle") {
  return `<text class="${cls}" x="${n(x)}" y="${n(y)}" text-anchor="${anchor}">${escapeHtml(value)}</text>`;
}
function bounds(vertices: XY[]): Bounds {
  return {
    left: Math.min(...vertices.map(point => point.x)),
    right: Math.max(...vertices.map(point => point.x)),
    top: Math.min(...vertices.map(point => point.y)),
    bottom: Math.max(...vertices.map(point => point.y)),
  };
}
const mid = (a: XY, b: XY) => xy((a.x + b.x) / 2, (a.y + b.y) / 2);
const height = (y: number) => Math.round(y) === 0 ? "±0" : `+${n(y)}`;

function dimension(a: XY, b: XY, offset: number, value?: string, scale = 1, drag = false) {
  const length = Math.hypot(b.x - a.x, b.y - a.y);
  if (length < 1) return "";
  const angle = Math.atan2(b.y - a.y, b.x - a.x);
  const [px, py] = [-Math.sin(angle), Math.cos(angle)];
  const shift = (point: XY, by: number) => xy(point.x + px * by, point.y + py * by);
  const [start, end] = [shift(a, offset), shift(b, offset)];
  const tick = 110 * scale, overhang = 120 * scale * (Math.sign(offset) || 1);
  const center = mid(start, end);
  const degrees = (angle * 180 / Math.PI + 270) % 180 - 90;
  const guide = offset ? line(a, shift(start, overhang), "dim-guide") + line(b, shift(end, overhang), "dim-guide") : "";
  return `<g class="drawing-dimension">${guide}
    ${line(start, end, "dim-span")}${line(shift(start, -tick), shift(start, tick), "dim-span")}${line(shift(end, -tick), shift(end, tick), "dim-span")}
    ${drag ? line(start, end, "courtyard-dim-handle") : ""}
    <g transform="translate(${coordinate(center).replace(",", " ")}) rotate(${degrees.toFixed(2)})">${label(0, -205 * scale, value ?? n(length), "dim-label")}</g>
  </g>`;
}

const svgStyles = `
.duplex-drawing-svg{font-family:system-ui,sans-serif;color:#2f4038}
.duplex-drawing-svg text{fill:#34463e;dominant-baseline:middle}
.duplex-drawing-svg path,.duplex-drawing-svg polygon{stroke-linejoin:round;stroke-linecap:round}
.duplex-drawing-svg .drawing-title{font-size:1.45em;font-weight:680}
.duplex-drawing-svg .drawing-meta{fill:#55685e;font-size:.86em}
.duplex-drawing-svg .drawing-label{font-size:1em;font-weight:600;paint-order:stroke;stroke:#fbfaf6;stroke-width:56}
.duplex-drawing-svg .dim-label{fill:#694f30;font-size:.87em;paint-order:stroke;stroke:#fbfaf6;stroke-width:54}
.duplex-drawing-svg .dim-span,.duplex-drawing-svg .dim-guide{fill:none;stroke:#8a765c;stroke-width:26}
.duplex-drawing-svg .dim-guide{stroke-opacity:.55;stroke-dasharray:110 80}
.duplex-drawing-svg .courtyard-dim-handle{fill:none;stroke:transparent;stroke-width:490}
.duplex-drawing-svg .courtyard-dim-anchor{fill:#bf8c49;opacity:.75}
.duplex-drawing-svg .paper{fill:#fbfaf6}
.duplex-drawing-svg .panel-rule{fill:none;stroke:#a6afa3;stroke-width:25}
.duplex-drawing-svg .site-plot{fill:#ffe0a1}
.duplex-drawing-svg .site-plot-border{fill:none;stroke:#b86613;stroke-width:128}
.duplex-drawing-svg .site-private-yard{fill:#edc283;stroke:#a5723b;stroke-width:46}
.duplex-drawing-svg .site-yard{fill:#d8cbb4;stroke:#917c5a;stroke-width:46}
.duplex-drawing-svg .site-road{fill:#d6dcda;stroke:#aab4b0;stroke-width:46}
.duplex-drawing-svg .site-house{fill:#f5f0e7;stroke:#545e52;stroke-width:75}
.duplex-drawing-svg .site-neighbor{fill:#e8ded1;stroke:#8a7d68;stroke-width:55}
.duplex-drawing-svg .site-rear-angle{fill:none;stroke:#52694e;stroke-width:64}
.duplex-drawing-svg .site-north{fill:none;stroke:#425e50;stroke-width:55}
.duplex-drawing-svg .roof-plaster{fill:#e6eadd;stroke:#65765d;stroke-width:50}
.duplex-drawing-svg .roof-face{fill:#c9d8d6;stroke:#4c655d;stroke-width:38}
.duplex-drawing-svg .crown-face{fill:#ded8c6;stroke:#6d6650;stroke-width:38}
.duplex-drawing-svg .roof-ridge{fill:#55746a;stroke:#4c655d;stroke-width:18}
.duplex-drawing-svg .roof-terrace{fill:#eee4d3;stroke:#a8987e;stroke-width:38}
.duplex-drawing-svg .roof-wall-line{fill:none;stroke:#7c867b;stroke-width:28;stroke-dasharray:140 90}
.duplex-drawing-svg .elevation-wall{fill:#eeeae0;stroke:#eeeae0;stroke-width:13}
.duplex-drawing-svg .elevation-trim{fill:#f6f2e8;stroke:#8b8577;stroke-width:18}
.duplex-drawing-svg .elevation-base{fill:#d2cdc0;stroke:#8b8577;stroke-width:20}
.duplex-drawing-svg .elevation-frame{fill:#5f6a63;stroke:#5f6a63;stroke-width:13}
.duplex-drawing-svg .elevation-glass{fill:#d3e3e3;stroke:#7a9290;stroke-width:13}
.duplex-drawing-svg .elevation-door{fill:#93847a;stroke:#696055;stroke-width:15}
.duplex-drawing-svg .elevation-metal{fill:#969891;stroke:#6b716a;stroke-width:17}
.duplex-drawing-svg .elevation-fascia{fill:#7d8984;stroke:#53655d;stroke-width:18}
.duplex-drawing-svg .ground-line{fill:none;stroke:#456154;stroke-width:52}
.duplex-drawing-svg .level-line{fill:none;stroke:#899387;stroke-width:22;stroke-dasharray:105 74}
`;

function sheet(title: string, key: string, detail: string, area: Bounds, body: string, textSize: number, defs = "") {
  const margin = textSize * 2.5;
  const left = area.left - margin, right = area.right + margin;
  const top = area.top - textSize * 4.1, bottom = area.bottom + margin;
  const width = right - left, depth = bottom - top;
  const labelY = top + textSize * 1.75, ruleY = top + textSize * 3;
  return `<svg class="duplex-drawing-svg" data-special-drawing="${key}" xmlns="http://www.w3.org/2000/svg"
    viewBox="${n(left)} ${n(top)} ${n(width)} ${n(depth)}" style="font-size:${textSize}px" role="img" aria-label="${escapeHtml(title)}">
    <title>${escapeHtml(title)}</title><desc>${escapeHtml(detail)}。长度和相对标高单位为毫米。方案示意。</desc>
    <defs><style>${svgStyles}</style>${defs}</defs>
    <rect class="paper" x="${n(left)}" y="${n(top)}" width="${n(width)}" height="${n(depth)}"/>
    ${label(area.left, labelY, title, "drawing-title", "start")}
    ${label(area.right, labelY, "单位 mm · 方案示意", "drawing-meta", "end")}
    ${line(xy(area.left, ruleY), xy(area.right, ruleY), "panel-rule")}
    ${body}
  </svg>`;
}

const mapNorth = ({ x, z }: Point) => xy(x * east.x + z * east.z, -(x * north.x + z * north.z));

const courtyardOffsetKey = "duplex-villa:plan:yard-dimensions:v1";
const courtyardOffsetLimit = 4500;
let rememberedOffsets: Record<string, number> = {};

function loadCourtyardOffsets(): Record<string, number> {
  try {
    const value = localStorage.getItem(courtyardOffsetKey);
    const parsed: unknown = value && JSON.parse(value);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed as Record<string, number> : rememberedOffsets;
  } catch { return rememberedOffsets; }
}

export function courtyardDimensionOffset(initial: number, a: XY, b: XY, delta: XY) {
  const angle = Math.atan2(b.y - a.y, b.x - a.x);
  const moved = Math.round(initial + delta.y * Math.cos(angle) - delta.x * Math.sin(angle));
  return Math.max(-courtyardOffsetLimit, Math.min(courtyardOffsetLimit, moved));
}

function courtyardDimension(a: XY, b: XY, offset: number, id: string, title: string, shifts: Record<string, number>, value: string, interactive: boolean) {
  const initial = Number.isFinite(shifts[id]) ? courtyardDimensionOffset(shifts[id], a, b, xy(0, 0)) : 0;
  const anchors = [a, b].map(point => `<circle class="courtyard-dim-anchor" cx="${n(point.x)}" cy="${n(point.y)}" r="88"/>`).join("");
  const control = interactive ? `tabindex="0" role="slider" aria-label="${title}" aria-valuemin="-${courtyardOffsetLimit}"
    aria-valuemax="${courtyardOffsetLimit}" aria-valuenow="${initial}"` : "";
  return `<g data-courtyard-dim="${id}" data-offset="${offset}" data-shift="${initial}" data-a="${coordinate(a)}" data-b="${coordinate(b)}"
    data-value="${value}" ${control}>
    <title>${title}</title>${anchors}${dimension(a, b, offset + initial, value, 1.45, interactive)}
  </g>`;
}

export function bindCourtyardDimensions(host: HTMLElement, enabled: () => boolean = () => true) {
  let drag: { pointer: number; origin: XY; start: number; target: SVGGElement } | null = null;
  const group = (event: Event) => (event.target as Element | null)?.closest<SVGGElement>("[data-courtyard-dim]");
  const endpoints = (target: SVGGElement) => {
    const point = (coord: string) => {
      const [x, y] = coord.split(",").map(Number);
      return xy(x, y);
    };
    return [point(target.dataset.a!), point(target.dataset.b!)] as const;
  };
  const localPoint = (target: SVGGElement, event: PointerEvent) => {
    const matrix = target.getScreenCTM();
    return matrix ? new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse()) : null;
  };
  const paint = (target: SVGGElement, shift: number) => {
    const [a, b] = endpoints(target);
    target.dataset.shift = String(shift);
    target.setAttribute("aria-valuenow", String(shift));
    target.querySelector(".drawing-dimension")?.remove();
    target.insertAdjacentHTML("beforeend", dimension(a, b, Number(target.dataset.offset) + shift, target.dataset.value, 1.45, true));
  };
  const save = (target: SVGGElement) => {
    rememberedOffsets = { ...loadCourtyardOffsets(), [target.dataset.courtyardDim!]: Number(target.dataset.shift) };
    try { localStorage.setItem(courtyardOffsetKey, JSON.stringify(rememberedOffsets)); } catch { /* 当前会话仍保留位置。 */ }
  };

  host.addEventListener("pointerdown", event => {
    const target = group(event);
    if (!target || !enabled() || event.button !== 0 || drag) return;
    const origin = localPoint(target, event);
    if (!origin) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    drag = { pointer: event.pointerId, origin, start: Number(target.dataset.shift), target };
    host.setPointerCapture(event.pointerId);
    target.classList.add("dragging");
  }, true);
  host.addEventListener("pointermove", event => {
    if (!drag || drag.pointer !== event.pointerId || !host.contains(drag.target)) return;
    const point = localPoint(drag.target, event);
    if (!point) return;
    const [a, b] = endpoints(drag.target);
    const delta = xy(point.x - drag.origin.x, point.y - drag.origin.y);
    paint(drag.target, courtyardDimensionOffset(drag.start, a, b, delta));
  });
  const end = (event: PointerEvent) => {
    if (!drag || drag.pointer !== event.pointerId) return;
    drag.target.classList.remove("dragging");
    if (host.contains(drag.target)) save(drag.target);
    drag = null;
  };
  host.addEventListener("pointerup", end);
  host.addEventListener("pointercancel", end);
  host.addEventListener("lostpointercapture", end);
  host.addEventListener("keydown", event => {
    const target = group(event);
    if (!target || !enabled()) return;
    const steps: Record<string, number> = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, Home: 0 };
    if (!Object.hasOwn(steps, event.key)) return;
    event.preventDefault();
    const shift = event.key === "Home" ? 0 : Number(target.dataset.shift) + steps[event.key] * (event.shiftKey ? 500 : 100);
    const [a, b] = endpoints(target);
    paint(target, courtyardDimensionOffset(shift, a, b, xy(0, 0)));
    save(target);
  });
}

function courtyard(villa: Villa, interactive: boolean) {
  const geometry = courtyardPlanGeometry(villa);
  const { house, plot, court, neighborWalls, neighborCourt, roadOutline, westGap, rearGap, issue } = geometry;
  const housePoints = house.map(mapNorth), neighborPoints = neighborWalls.map(mapNorth);
  const yard = [...court.map(row => row.near), ...court.map(row => row.far).reverse()];
  const area = bounds([...plot, ...roadOutline, ...neighborWalls, ...house].map(mapNorth));
  const plotPoints = plot.map(mapNorth);
  const [westFront, , eastRear, westRear] = plotPoints;
  const westAngle = Math.atan2(westFront.y - westRear.y, westFront.x - westRear.x);
  const rearAngle = Math.atan2(eastRear.y - westRear.y, eastRear.x - westRear.x);
  const arcStart = xy(westRear.x + 870 * Math.cos(rearAngle), westRear.y + 870 * Math.sin(rearAngle));
  const arcEnd = xy(westRear.x + 870 * Math.cos(westAngle), westRear.y + 870 * Math.sin(westAngle));
  const interior = (westAngle - rearAngle + 2 * Math.PI) % (2 * Math.PI);
  const angleLabel = xy(westRear.x + 1510 * Math.cos(rearAngle + interior / 2),
    westRear.y + 1510 * Math.sin(rearAngle + interior / 2));
  const neighborLabel = mid(neighborPoints[0], neighborPoints[2]);
  const arrow = xy(area.left + 2600, area.top + 1600);
  const offsets = loadCourtyardOffsets();
  const samples = issue ? [] : [0.18, 0.5, 0.82].map(ratio => court[Math.round((court.length - 1) * ratio)]);
  const frontDims = samples.map(({ far, wall }, index) => {
    const front = mapNorth(far), start = mapNorth(wall);
    const length = lengthOf(far, wall);
    return length < 1 ? label(front.x, front.y + 480, n(length), "dim-label")
      : courtyardDimension(start, front, 0, `front-${index}`, `${["左侧", "中央", "右侧"][index]}前坪进深尺寸线`, offsets, n(length), interactive);
  }).join("");
  const roadCenter = mid(mapNorth(roadOutline[1]), mapNorth(roadOutline.at(-2)!));
  const plotDims = plotPoints.map((a, i) => {
    const next = (i + 1) % plot.length;
    const title = ["宅基地临路斜边", "宅基地东侧进深", "宅基地后边宽", "宅基地西侧沿墙长度"][i];
    return courtyardDimension(a, plotPoints[next], 820, `plot-${i}`, title, offsets, n(lengthOf(plot[i], plot[next])), interactive);
  });
  const building = issue ? [] : [
    polygon(yard.map(mapNorth), "site-private-yard", ' data-site-shape="courtyard"'),
    polygon(housePoints, "site-house", ' data-site-shape="house"'),
    label(mid(housePoints[0], housePoints[2]).x, mid(housePoints[0], housePoints[2]).y, "双户联建新宅"),
    courtyardDimension(housePoints[3], housePoints[2], -850, "width", "新宅面宽尺寸线", offsets, n(villa.width), interactive),
    courtyardDimension(housePoints[1], housePoints[2], 790, "depth", "新宅进深尺寸线", offsets, n(villa.dimensions.depth), interactive),
    frontDims,
  ];
  const markup = [
    polygon(roadOutline.map(mapNorth), "site-road"),
    polygon(plotPoints, "site-plot", ' data-site-shape="plot"'),
    polygon(neighborCourt.map(mapNorth), "site-yard"),
    polygon(neighborPoints, "site-neighbor"),
    ...building,
    polygon(plotPoints, "site-plot-border"),
    ...plotDims,
    `<path class="site-rear-angle" d="M${coordinate(arcStart)} A870 870 0 0 1 ${coordinate(arcEnd)}"/>`,
    label(angleLabel.x, angleLabel.y, `${(interior * 180 / Math.PI).toFixed(1)}°`, "dim-label", "start"),
    label(neighborLabel.x, neighborLabel.y, "西侧邻房"),
    label(roadCenter.x, roadCenter.y, "临河公路"),
    `<path class="site-north" d="M${coordinate(arrow)}v1450 m-260-1100 260-350 260 350"/>`,
    label(arrow.x, arrow.y - 470, "北 N"),
    label(area.left, area.bottom + 1250, issue ? `新宅未落位 · ${issue}`
      : `西邻东西向净距 ${n(westGap)}　｜　外墙至后坡最小间距 ${n(rearGap)}`, "drawing-meta", "start"),
    label(area.right, area.bottom + 2200, elevationDirection(bearingFromOldHouseOffset(villa.dimensions.site.houseBearingOffset), "front"), "drawing-meta", "end"),
  ].join("");
  return sheet(titles.courtyard, "courtyard", "北向上、东向右。地块四边形、前坪及落位结果与场地模型一致",
    { ...area, top: area.top - 900, bottom: area.bottom + 2300 }, markup, 650);
}

type DepthPoint = XY & { depth: number };
type Projection = (vertex: Vector3) => DepthPoint;
type Face = { vertices: DepthPoint[]; cls: string };
const proj = (x: number, y: number, depth: number) => ({ x, y, depth });
const roofProjection: Projection = ({ x, y, z }) => proj(x, -z, -y);
const views: Record<ElevationView, Projection> = {
  front: ({ x, y, z }) => proj(x, -y, z),
  rear: ({ x, y, z }) => proj(-x, -y, -z),
  left: ({ x, y, z }) => proj(-z, -y, x),
  right: ({ x, y, z }) => proj(z, -y, -x),
};

const hipFaces = [[0, 4, 5, 1], [1, 5, 2], [2, 5, 4, 3], [3, 4, 0]];
function meshFaces(mesh: Mesh, project: Projection, cls: string): Face[] {
  const { geometry } = mesh;
  const positions = geometry.getAttribute("position");
  const projected = (index: number) => project(new Vector3().fromBufferAttribute(positions, index).applyMatrix4(mesh.matrixWorld));
  if (mesh.name === "roof-surface") {
    return hipFaces.map(face => ({ vertices: face.map(projected), cls }));
  }
  if (geometry.type === "BoxGeometry") {
    return geometry.groups.map(({ start }) => ({
      vertices: [start, start + 1, start + 4, start + 2].map(index => projected(geometry.index!.getX(index))), cls,
    }));
  }
  return [];
}

function depthFunction([a, b, c]: DepthPoint[]) {
  const bx = b.x - a.x, by = b.y - a.y, cx = c.x - a.x, cy = c.y - a.y;
  const determinant = bx * cy - by * cx;
  if (determinant <= 0.001) return null;
  const db = b.depth - a.depth, dc = c.depth - a.depth;
  const dx = (db * cy - dc * by) / determinant, dy = (bx * dc - cx * db) / determinant;
  return (point: XY) => a.depth + dx * (point.x - a.x) + dy * (point.y - a.y);
}

function cutPolygon(vertices: XY[], sign: (vertex: XY) => number) {
  const result: XY[] = [];
  for (let i = 0; i < vertices.length; i++) {
    const a = vertices[i], b = vertices[(i + 1) % vertices.length];
    const s = sign(a), t = sign(b);
    if (s >= 0) result.push(a);
    if ((s >= 0) !== (t >= 0)) {
      const ratio = s / (s - t);
      result.push(xy(a.x + (b.x - a.x) * ratio, a.y + (b.y - a.y) * ratio));
    }
  }
  return result;
}

function overlaps(a: Bounds, b: Bounds) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

function hides(vertices: DepthPoint[], box: Bounds, face: { vertices: DepthPoint[]; box: Bounds; depth: (point: XY) => number }, tolerance: number) {
  if (box.left < face.box.left || box.right > face.box.right || box.top < face.box.top || box.bottom > face.box.bottom) return false;
  return vertices.every(point => point.depth - face.depth(point) > tolerance && face.vertices.every((start, i) => {
    const end = face.vertices[(i + 1) % face.vertices.length];
    return (end.x - start.x) * (point.y - start.y) - (end.y - start.y) * (point.x - start.x) >= -0.001;
  }));
}

function visibleFaces(faces: Face[], id: string) {
  const projected = faces.flatMap(face => {
    const depth = depthFunction(face.vertices);
    const mean = face.vertices.reduce((sum, vertex) => sum + vertex.depth, 0) / face.vertices.length;
    return depth ? [{ ...face, depth, mean, box: bounds(face.vertices) }] : [];
  }).sort((a, b) => b.mean - a.mean);
  const masks: string[] = [];
  const body = projected.map(({ vertices, cls, box, depth }, index) => {
    const covers: string[] = [];
    // 平行于图面的构件通常由绘制顺序即可消隐；斜面相交处仍按逐点投影深度分割。
    for (let over = projected.length - 1; over >= 0; over--) {
      const occluder = projected[over];
      if (over === index || !overlaps(box, occluder.box)) continue;
      const tolerance = over > index ? -0.3 : 0.3;
      if (hides(vertices, box, occluder, tolerance)) return "";
      if (over > index) continue;
      const cut = cutPolygon(occluder.vertices, point => depth(point) - occluder.depth(point) - tolerance);
      if (cut.length > 2) covers.push(`<polygon points="${points(cut)}" fill="#000"/>`);
    }
    if (!covers.length) return polygon(vertices, cls);
    const maskId = `${id}-face-${index}`, padding = 100;
    const region = `x="${n(box.left - padding)}" y="${n(box.top - padding)}" width="${n(box.right - box.left + padding * 2)}" height="${n(box.bottom - box.top + padding * 2)}"`;
    masks.push(`<mask id="${maskId}" maskUnits="userSpaceOnUse" ${region}><rect ${region} fill="#fff"/>${covers.join("")}</mask>`);
    return polygon(vertices, cls, ` mask="url(#${maskId})"`);
  }).join("");
  return { body, defs: masks.join("") };
}

function nodeMeshes(root: Object3D) {
  const meshes: Mesh[] = [];
  root.traverse(node => { if (node instanceof Mesh) meshes.push(node); });
  return meshes;
}
const roofBox = (mesh: Mesh) => new Box3().setFromObject(mesh);
const roofCorners = ({ min, max }: Box3): XY[] =>
  [xy(min.x, -max.z), xy(max.x, -max.z), xy(max.x, -min.z), xy(min.x, -min.z)];

function roof(villa: Villa, view: RoofView) {
  const model = buildProjectionModel(villa);
  try {
    model.updateMatrixWorld(true);
    const meshes = nodeMeshes(model);
    const slabs = meshes.filter(mesh => mesh.name.startsWith("roof-slab"));
    const surfaces = meshes.filter(mesh => mesh.name === "roof-surface");
    const ridges = meshes.filter(mesh => mesh.name === "roof-ridge");
    const crown = surfaces.find(mesh => mesh.parent?.name === "roof-crown")!;
    const main = surfaces.find(mesh => mesh.parent?.name === "roof-main")!;
    const eaves = meshes.filter(mesh => mesh.parent?.name.startsWith("roof-") && mesh.name === "");
    const wallPlan = villa.floors[2].walls.filter(wall => wall.exterior)
      .map(({ a, b }) => line(xy(a.x, -a.z), xy(b.x, -b.z), "roof-wall-line")).join("");
    const roofBounds = (view === "roof" ? surfaces.concat(ridges, eaves) : slabs).flatMap(mesh => roofCorners(roofBox(mesh)));
    const area = bounds(roofBounds.concat([xy(-villa.width / 2, -villa.dimensions.depth), xy(villa.width / 2, 0)]));
    const terraces = villa.floors[2].walls.filter(wall => wall.id === "left-terrace" || wall.id === "right-terrace")
      .map(({ a, b }) => {
        const box = [xy(a.x, -a.z), xy(b.x, -b.z), xy(b.x, 0), xy(a.x, 0)];
        return polygon(box, "roof-terrace") + label((a.x + b.x) / 2, -a.z / 2, "独立露台");
      }).join("");
    const drawn = view === "slab"
      ? { body: terraces + slabs.map(mesh => {
        const box = roofBox(mesh);
        return polygon(roofCorners(box), "roof-plaster") + label((box.min.x + box.max.x) / 2, -(box.min.z + box.max.z) / 2,
          `板顶 ${height(box.max.y)}`);
      }).join("") + wallPlan, defs: "" }
      : visibleFaces([
        ...eaves.flatMap(mesh => meshFaces(mesh, roofProjection, "elevation-fascia")),
        ...surfaces.flatMap(mesh => meshFaces(mesh, roofProjection, mesh === crown ? "crown-face" : "roof-face")),
        ...ridges.flatMap(mesh => meshFaces(mesh, roofProjection, "roof-ridge")),
      ], "roof");
    const [left, , , , , right] = bayEdges(villa.dimensions);
    const dimensionWidth = view === "roof" ? [area.left, area.right] : [left, right];
    const bottom = area.bottom + 1500;
    const title = roofViews[view];
    const mainBox = roofBox(main);
    const ridgeHeight = (surface: Mesh) => roofBox(ridges.find(mesh => mesh.parent === surface.parent)!).max.y;
    const note = view === "slab" ? "实线为顶板及露台，虚线为三层外墙投影。" : "坡面、脊线及官帽按当前三维模型投影。屋面排水与防水做法待设计。";
    const art = [
      view === "roof" ? wallPlan : "",
      drawn.body,
      view === "roof" ? [
        label(main.position.x, -main.position.z - 950, `主屋脊 ${height(ridgeHeight(main))}`),
        label(crown.position.x, -crown.position.z + 775, `官帽脊 ${height(ridgeHeight(crown))}`),
        ...surfaces.filter(mesh => mesh !== crown && mesh !== main).map(mesh => label(mesh.position.x, -mesh.position.z - 420, "侧翼坡屋面")),
        dimension(xy(mainBox.min.x, -mainBox.max.z), xy(mainBox.min.x, -mainBox.min.z), 620),
      ].join("") : "",
      dimension(xy(dimensionWidth[0], area.bottom), xy(dimensionWidth[1], area.bottom), 760),
      dimension(xy(area.right, view === "roof" ? area.top : -villa.dimensions.depth),
        xy(area.right, view === "roof" ? area.bottom : 0), -920),
      label(0, bottom, "正门方向 ↓", "drawing-meta"),
    ].join("");
    return sheet(title, `roof-${view}`, note, { ...area, right: area.right + 950, bottom }, art, 360, drawn.defs);
  } finally { disposeProjection(model); }
}

const elevationMaterials: Record<number, string> = {
  0xffffff: "elevation-wall",
  0xe6dfd0: "elevation-wall",
  0xf2ebdf: "elevation-trim",
  0xe8e4db: "elevation-trim",
  0x494039: "elevation-base",
  0x777872: "elevation-base",
  0xccb995: "elevation-base",
  0xa6a8a5: "elevation-fascia",
  0x273331: "elevation-frame",
  0x302a27: "elevation-frame",
  0xd7ebe4: "elevation-glass",
  0x222b45: "elevation-fascia",
  0x1c2337: "elevation-fascia",
  0x654c36: "elevation-door",
  0x6e5138: "elevation-door",
};

function elevation(villa: Villa, view: ElevationView) {
  const model = buildProjectionModel(villa);
  try {
    model.updateMatrixWorld(true);
    const project = views[view];
    const meshes = model.children.flatMap(node => {
      if (!node.name.startsWith("floor-")) return nodeMeshes(node);
      const floor = villa.floors[Number(node.name.slice(6))];
      const walls = new Set(floor.walls.filter(wall => wall.exterior).map(wall => wall.id));
      return node.children.filter(child => child.name === "floor-slab" || walls.has(child.name)).flatMap(nodeMeshes);
    }).filter(mesh => {
      if (mesh.name === "roof-tile-run" || mesh.name === "分片筒瓦" || mesh.name === "瓦片搭接缝"
        || mesh.name === "相接直脊瓦" || mesh.name === "封闭瓦面") return false;
      // 隐藏的 roof-surface／roof-ridge 代理仍参与立面投影。
      if (mesh.visible === false && mesh.name !== "roof-surface" && mesh.name !== "roof-ridge") return false;
      return true;
    });
    const faces = meshes.flatMap(mesh => {
      const color = (mesh.material as MeshStandardMaterial).color?.getHex();
      const cls = mesh.name === "roof-surface" ? "roof-face" : elevationMaterials[color] ?? "elevation-metal";
      return meshFaces(mesh, project, cls);
    });
    const box = new Box3().setFromObject(model);
    const area = bounds(faces.flatMap(face => face.vertices));
    const projected = visibleFaces(faces, `elevation-${view}`);
    const levels = [
      { name: "室外模型基准", y: 0 },
      ...villa.floors.map((floor, i) => ({ name: `${floorNames[i]}楼面`, y: floor.base })),
      { name: "三层层高线", y: villa.floors[2].base + villa.floors[2].height },
      { name: "全屋最高点", y: box.max.y },
    ];
    const levelOrigin = area.right + 1050, levelExtension = levelOrigin + 250;
    const levelMarkup = levels.filter(({ y, name }) => y !== 0 || name === "室外模型基准")
      .map(({ name, y }) => {
        const labelY = name === "室外模型基准" && villa.floors[0].base > 0 ? 200 : -y;
        return line(xy(area.right + 210, -y), xy(levelExtension, -y), "level-line")
          + label(levelExtension + 135, labelY, `${height(y)}  ${name}`, "drawing-meta", "start");
      }).join("");
    const forward = view === "front" || view === "rear";
    const edges = forward ? bayEdges(villa.dimensions) : [0, villa.dimensions.depth];
    const dims = edges.map(value => project(new Vector3(forward ? value : 0, 0, forward ? 0 : value)).x).sort((a, b) => a - b);
    const baseDims = dims.slice(1).map((x, i) => dimension(xy(dims[i], 0), xy(x, 0), 750)).join("");
    const verticalDims = levels.slice(1).map(({ y }, i) => {
      const previous = levels[i].y;
      if (y - previous < 400) return "";
      return dimension(xy(area.left - 650, -y), xy(area.left - 650, -previous), 0, String(Math.round(y) - Math.round(previous)));
    }).join("");
    const leftBottom = xy(dims[0], 0), rightBottom = xy(dims.at(-1)!, 0);
    const widthDims = forward ? dimension(leftBottom, rightBottom, 1500) : "";
    const body = projected.body + line(xy(area.left - 400, 0), xy(area.right + 420, 0), "ground-line")
      + baseDims + widthDims + verticalDims + levelMarkup
      + label(0.5 * (area.left + area.right), 2020, elevationDirection(bearingFromOldHouseOffset(villa.dimensions.site.houseBearingOffset), view), "drawing-meta");
    const svg = sheet(elevationViews[view], `elevation-${view}`,
      "沿建筑轴线进行正投影。楼层与外部门窗同源，瓦垄及细小装饰简化",
      { ...area, left: area.left - 1150, right: area.right + 5050, bottom: Math.max(area.bottom, 2070) }, body, 365, projected.defs);
    return { svg, levels };
  } finally { disposeProjection(model); }
}

function disposeProjection(model: Object3D) {
  for (const mesh of nodeMeshes(model)) mesh.geometry.dispose();
}

export function specialDrawingSvg(villa: Villa, drawing: SpecialDrawing, roofView: RoofView = "roof", elevationView: ElevationView = "front") {
  const title = drawing === "roof" ? roofViews[roofView] : drawing === "elevation" ? elevationViews[elevationView] : titles.courtyard;
  const svg = drawing === "roof" ? roof(villa, roofView) : drawing === "elevation" ? elevation(villa, elevationView).svg : courtyard(villa, false);
  return { svg, filename: `双户联建别墅-${title}.svg` };
}

function viewButtons<T extends string>(choices: { [K in T]: string }, active: T, attribute: string, title: string) {
  return `<div class="duplex-drawing-tabs" role="group" aria-label="${title}">
    ${(Object.keys(choices) as T[]).map(key => `<button type="button" class="secondary-button" ${attribute}="${key}" aria-pressed="${active === key}">${choices[key]}</button>`).join("")}
  </div>`;
}

export function renderSpecialDrawing(villa: Villa, drawing: SpecialDrawing, roofView: RoofView = "roof", elevationView: ElevationView = "front") {
  const controls = drawing === "roof" ? viewButtons(roofViews, roofView, "data-roof-drawing-view", "选择屋顶图纸")
    : drawing === "elevation" ? viewButtons(elevationViews, elevationView, "data-elevation-view", "选择立面方向") : "";
  const facade = drawing === "elevation" ? elevation(villa, elevationView) : null;
  const svg = facade?.svg ?? (drawing === "courtyard" ? courtyard(villa, true) : roof(villa, roofView));
  const heightTable = facade ? `<table class="duplex-drawing-levels">
    <caption>高度明细 · mm</caption>
    <thead><tr><th scope="col">控制位置</th><th scope="col">相对标高</th><th scope="col">与上行高差</th></tr></thead>
    <tbody>${facade.levels.map(({ name, y }, i) => `<tr><th scope="row">${name}</th><td>${height(y)}</td>
      <td>${i === 0 ? "—" : Math.round(y) - Math.round(facade.levels[i - 1].y)}</td></tr>`).join("")}</tbody>
  </table>` : "";
  const note = drawing === "courtyard" ? "北向上、东向右。前坪进深量至临路铺地边。拖动尺寸线可避让遮挡，位置保存在本浏览器。"
    : drawing === "roof" ? "屋面及顶板按当前方案投影，正门朝图面下方。虚线为三层外墙。"
      : "沿建筑轴线正投影。标高以模型室外基准起算，瓦垄及细小装饰简化。";
  return `<section class="duplex-drawing-sheet"><header class="duplex-drawing-head">
    <h3>${titles[drawing]}</h3>${controls}
    <button type="button" class="secondary-button" data-download-special-drawing="${drawing}">下载 SVG</button>
  </header><div class="duplex-drawing-paper">${svg}</div>${heightTable}<p class="duplex-drawing-note">${note}</p></section>`;
}
