/** 中性几何磁吸（不依赖实景 LayoutDraft / 双排 FloorEdits）。 */
import type { EditorFurniture, EditorPoint, EditorRoom, EditorWall } from "./document.ts";

export const MAGNET_SNAP_GAP = 240;
export const MAGNET_CENTER_GAP = 180;
export const MAGNET_GUIDE_PREVIEW_GAP = 420;

function round(n: number) {
  return Math.round(n);
}

function unique(list: number[], gap = 1) {
  const out: number[] = [];
  for (const v of list) {
    if (!out.some(n => Math.abs(n - v) < gap)) out.push(v);
  }
  return out;
}

function nearest(value: number, anchors: number[], gap: number) {
  let best: number | undefined;
  for (const a of anchors) {
    const d = Math.abs(a - value);
    if (d <= gap && (best === undefined || d < Math.abs(best - value))) best = a;
  }
  return best;
}

export function wallEdgeAnchors(walls: EditorWall[], pad = 20) {
  const xs: number[] = [];
  const zs: number[] = [];
  for (const wall of walls) {
    const thick = wall.thickness ?? (wall.exterior ? 240 : 120);
    const half = thick / 2 + pad;
    if (Math.abs(wall.a.x - wall.b.x) < 1) {
      xs.push(wall.a.x - half, wall.a.x + half);
      zs.push(wall.a.z, wall.b.z);
    } else if (Math.abs(wall.a.z - wall.b.z) < 1) {
      zs.push(wall.a.z - half, wall.a.z + half);
      xs.push(wall.a.x, wall.b.x);
    }
  }
  return { xs: unique(xs), zs: unique(zs) };
}

export function roomInnerAnchors(room: EditorRoom, finish = 20) {
  const x0 = room.x + finish;
  const x1 = room.x + room.w - finish;
  const z0 = room.z + finish;
  const z1 = room.z + room.d - finish;
  return {
    edgeXs: [x0, x1],
    edgeZs: [z0, z1],
    centerXs: [(x0 + x1) / 2],
    centerZs: [(z0 + z1) / 2],
  };
}

export function findRoomAt(rooms: EditorRoom[], point: EditorPoint) {
  return rooms.find(r =>
    point.x >= r.x && point.x <= r.x + r.w && point.z >= r.z && point.z <= r.z + r.d
    && r.kind !== "void" && r.kind !== "terrace") ?? null;
}

/** 拖家具时贴墙内皮／房间净空，并返回引导线。 */
export function snapFurnitureDrag(
  item: EditorFurniture,
  walls: EditorWall[],
  rooms: EditorRoom[],
  on: boolean,
): { point: EditorPoint; guideXs: number[]; guideZs: number[] } {
  if (!on) return { point: { x: round(item.x), z: round(item.z) }, guideXs: [], guideZs: [] };
  const halfW = item.w / 2;
  const halfD = item.d / 2;
  const room = findRoomAt(rooms, { x: item.x, z: item.z });
  const wall = wallEdgeAnchors(walls);
  let edgeXs = wall.xs;
  let edgeZs = wall.zs;
  let centerXs: number[] = [];
  let centerZs: number[] = [];
  if (room) {
    const inner = roomInnerAnchors(room);
    edgeXs = [...inner.edgeXs, ...wall.xs];
    edgeZs = [...inner.edgeZs, ...wall.zs];
    centerXs = inner.centerXs;
    centerZs = inner.centerZs;
  }
  edgeXs = unique(edgeXs);
  edgeZs = unique(edgeZs);

  let x = item.x;
  let z = item.z;
  const guideXs: number[] = [];
  const guideZs: number[] = [];
  const pushX = (v: number) => { if (!guideXs.some(g => Math.abs(g - v) < 20)) guideXs.push(v); };
  const pushZ = (v: number) => { if (!guideZs.some(g => Math.abs(g - v) < 20)) guideZs.push(v); };

  const left = nearest(x - halfW, edgeXs, MAGNET_SNAP_GAP);
  const right = nearest(x + halfW, edgeXs, MAGNET_SNAP_GAP);
  const south = nearest(z - halfD, edgeZs, MAGNET_SNAP_GAP);
  const north = nearest(z + halfD, edgeZs, MAGNET_SNAP_GAP);
  if (left !== undefined && (right === undefined || Math.abs(left - (x - halfW)) <= Math.abs(right - (x + halfW)))) {
    x = left + halfW; pushX(left);
  } else if (right !== undefined) { x = right - halfW; pushX(right); }
  if (south !== undefined && (north === undefined || Math.abs(south - (z - halfD)) <= Math.abs(north - (z + halfD)))) {
    z = south + halfD; pushZ(south);
  } else if (north !== undefined) { z = north - halfD; pushZ(north); }

  const midX = nearest(x, centerXs, MAGNET_CENTER_GAP);
  const midZ = nearest(z, centerZs, MAGNET_CENTER_GAP);
  if (midX !== undefined) { x = midX; pushX(midX); }
  if (midZ !== undefined) { z = midZ; pushZ(midZ); }

  // 接近未吸附也出预览线
  for (const a of edgeXs) {
    if (Math.abs((x - halfW) - a) <= MAGNET_GUIDE_PREVIEW_GAP || Math.abs((x + halfW) - a) <= MAGNET_GUIDE_PREVIEW_GAP) pushX(a);
  }
  for (const a of edgeZs) {
    if (Math.abs((z - halfD) - a) <= MAGNET_GUIDE_PREVIEW_GAP || Math.abs((z + halfD) - a) <= MAGNET_GUIDE_PREVIEW_GAP) pushZ(a);
  }
  if (centerXs[0] !== undefined) pushX(centerXs[0]);
  if (centerZs[0] !== undefined) pushZ(centerZs[0]);

  return { point: { x: round(x), z: round(z) }, guideXs, guideZs };
}

export function snapOrthoWallEnd(
  start: EditorPoint,
  cursor: EditorPoint,
  walls: EditorWall[],
  magnet: boolean,
) {
  const horizontal = Math.abs(cursor.x - start.x) >= Math.abs(cursor.z - start.z);
  let x = horizontal ? cursor.x : start.x;
  let z = horizontal ? start.z : cursor.z;
  const guideXs = [start.x];
  const guideZs = [start.z];
  if (magnet) {
    const { xs, zs } = wallEdgeAnchors(walls);
    const sx = nearest(x, [...xs, start.x], MAGNET_SNAP_GAP);
    const sz = nearest(z, [...zs, start.z], MAGNET_SNAP_GAP);
    if (horizontal && sx !== undefined) { x = sx; guideXs.push(sx); }
    if (!horizontal && sz !== undefined) { z = sz; guideZs.push(sz); }
  }
  return { x: round(x), z: round(z), guideXs: unique(guideXs), guideZs: unique(guideZs) };
}
