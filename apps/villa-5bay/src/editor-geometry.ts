import { basePoint, lengthOf, openingPoint, rectsOverlap, thicknessOf, type Floor, type OpeningEdit,
  type Point, type Rect, type Room, type VillaDimensions, type Wall } from "./layout.ts";

export const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));
export const centerOf = (r: Rect): Point => ({ x: (r.x0 + r.x1) / 2, z: (r.z0 + r.z1) / 2 });

export function around(point: Point, width: number, depth: number): Rect {
  const x0 = Math.round(point.x - width / 2), z0 = Math.round(point.z - depth / 2);
  return { x0, x1: x0 + width, z0, z1: z0 + depth };
}

export function roomToDraft(room: Room, dimensions: VillaDimensions): Room {
  const a = basePoint({ x: room.rect.x0, z: room.rect.z0 }, dimensions);
  const b = basePoint({ x: room.rect.x1, z: room.rect.z1 }, dimensions);
  return { ...room, rect: { x0: a.x, x1: b.x, z0: a.z, z1: b.z },
    ...(room.outline ? { outline: room.outline.map(point => basePoint(point, dimensions)) } : {}) };
}

export function openingEdits(wall: Wall): OpeningEdit[] {
  const span = lengthOf(wall.a, wall.b);
  return wall.openings.map(({ at, ...opening }) => ({ ...opening, fraction: at / span }));
}

export function closestWall(walls: Wall[], point: Point, limit = 500) {
  let best: { wall: Wall; at: number; distance: number } | undefined;
  for (const wall of walls) {
    if (wall.role === "virtual" || wall.id === "party") continue;
    const dx = wall.b.x - wall.a.x, dz = wall.b.z - wall.a.z;
    const span = lengthOf(wall.a, wall.b);
    const at = clamp(((point.x - wall.a.x) * dx + (point.z - wall.a.z) * dz) / span, 0, span);
    const distance = lengthOf(point, openingPoint(wall, at));
    if (distance <= limit && (!best || distance < best.distance)) best = { wall, at, distance };
  }
  return best;
}

export function snapWallPoint(point: Point, walls: Wall[], snap: boolean) {
  if (!snap) return { x: Math.round(point.x), z: Math.round(point.z) };
  const round = (n: number) => Math.round(n / 50) * 50;
  const x = [point.x, ...walls.flatMap(wall => [wall.a.x, wall.b.x])];
  const z = [point.z, ...walls.flatMap(wall => [wall.a.z, wall.b.z])];
  function axis(value: number, anchors: number[]) {
    const closest = anchors.slice(1).reduce((best, anchor) =>
      Math.abs(anchor - value) < Math.abs(best - value) ? anchor : best, value + 240);
    return Math.abs(closest - value) < 240 ? closest : round(value);
  }
  return { x: axis(point.x, x), z: axis(point.z, z) };
}

export function keepIn(rect: Rect, envelope: Rect): Rect {
  const w = Math.min(rect.x1 - rect.x0, envelope.x1 - envelope.x0);
  const d = Math.min(rect.z1 - rect.z0, envelope.z1 - envelope.z0);
  const x0 = clamp(rect.x0, envelope.x0, envelope.x1 - w);
  const z0 = clamp(rect.z0, envelope.z0, envelope.z1 - d);
  return { x0, x1: x0 + w, z0, z1: z0 + d };
}

/** 在墙线和墙皮坐标上找连通区域，门窗洞口仍视为房间分界。 */
export function enclosedRooms(floor: Floor, bounds: Rect): { rect: Rect; outline: Point[] }[] {
  const walls = floor.walls.filter(wall => rectsOverlap(bounds, {
    x0: Math.min(wall.a.x, wall.b.x) - 1, x1: Math.max(wall.a.x, wall.b.x) + 1,
    z0: Math.min(wall.a.z, wall.b.z) - 1, z1: Math.max(wall.a.z, wall.b.z) + 1,
  }));
  const stairs = [...floor.stairs, ...floor.stairVoids];
  const blocks = [
    ...walls.filter(wall => thicknessOf(wall)).map(wall => {
      const pad = thicknessOf(wall) / 2;
      return { x0: Math.min(wall.a.x, wall.b.x) - pad, x1: Math.max(wall.a.x, wall.b.x) + pad,
        z0: Math.min(wall.a.z, wall.b.z) - pad, z1: Math.max(wall.a.z, wall.b.z) + pad };
    }),
    ...stairs.map(stair => stair.rect),
  ];
  const axis = (axis: "x" | "z", lo: number, hi: number) => [...new Set([lo, hi,
    ...walls.filter(wall => !thicknessOf(wall)).flatMap(wall => [wall.a[axis], wall.b[axis]]),
    ...blocks.flatMap(block => axis === "x" ? [block.x0, block.x1] : [block.z0, block.z1]),
  ].filter(n => n >= lo && n <= hi))].sort((a, b) => a - b);
  const xs = axis("x", bounds.x0, bounds.x1), zs = axis("z", bounds.z0, bounds.z1);
  const nx = xs.length - 1, nz = zs.length - 1;
  const all = new Set<number>();
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const cell = { x0: xs[i], x1: xs[i+1], z0: zs[j], z1: zs[j+1] };
    if (!blocks.some(block => rectsOverlap(cell, block))) all.add(i * nz + j);
  }
  const vertical = new Map<number, [number, number][]>(), horizontal = new Map<number, [number, number][]>();
  for (const wall of walls.filter(wall => wall.role === "virtual")) {
    const v = wall.a.x === wall.b.x, map = v ? vertical : horizontal;
    const at = v ? wall.a.x : wall.a.z;
    const [a, b] = v ? [wall.a.z, wall.b.z] : [wall.a.x, wall.b.x];
    map.set(at, [...(map.get(at) ?? []), [Math.min(a,b), Math.max(a,b)]]);
  }
  const results: { rect: Rect; outline: Point[] }[] = [];
  for (const root of all) {
    const queue = [root], edges = new Map<string, [Point, Point]>();
    all.delete(root);
    let regionArea = 0;
    for (let next = 0; next < queue.length; next++) {
      const cell = queue[next], i = Math.floor(cell / nz), j = cell % nz;
      const a = { x: xs[i], z: zs[j] }, b = { x: xs[i+1], z: zs[j] };
      const c = { x: xs[i+1], z: zs[j+1] }, d = { x: xs[i], z: zs[j+1] };
      regionArea += (b.x - a.x) * (d.z - a.z);
      for (const [from, to, near, eligible] of [
        [a,b,cell-1,j>0], [b,c,cell+nz,i+1<nx], [c,d,cell+1,j+1<nz], [d,a,cell-nz,i>0],
      ] as const) {
        const v = from.x === to.x, lo = v ? from.z : from.x, hi = v ? to.z : to.x;
        if (eligible && !(v ? vertical : horizontal).get(v ? from.x : from.z)?.some(([p,q]) =>
          Math.min(lo,hi) >= p && Math.max(lo,hi) <= q) && all.delete(near)) queue.push(near);
        const key = `${from.x},${from.z}:${to.x},${to.z}`, reverse = `${to.x},${to.z}:${from.x},${from.z}`;
        if (!edges.delete(reverse)) edges.set(key, [from,to]);
      }
    }
    if (regionArea < 1e6 || !edges.size) continue;
    const links = new Map([...edges.values()].map(([a,b]) => [`${a.x},${a.z}`, b]));
    const start = [...edges.values()].map(([a]) => a).sort((a,b) => a.x - b.x || a.z - b.z)[0];
    const loop = [start];
    let point = links.get(`${start.x},${start.z}`);
    while (point && point !== start && (point.x !== start.x || point.z !== start.z) && loop.length <= edges.size) {
      loop.push(point);
      point = links.get(`${point.x},${point.z}`);
    }
    if (loop.length < 4 || !point) continue;
    const outline = loop.filter((p,i) => {
      const prev = loop[(i + loop.length - 1) % loop.length], next = loop[(i + 1) % loop.length];
      return !(p.x === prev.x && p.x === next.x) && !(p.z === prev.z && p.z === next.z);
    });
    if (outline.length < 4 || outline.length > 240) continue;
    const x = outline.map(p => p.x), z = outline.map(p => p.z);
    results.push({ rect: { x0: Math.min(...x), x1: Math.max(...x), z0: Math.min(...z), z1: Math.max(...z) }, outline });
  }
  return results;
}
