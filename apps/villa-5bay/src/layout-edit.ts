import { basePoint, lengthOf, openingPoint, rectsOverlap, thicknessOf, type FloorEdits, type LayoutDraft, type Opening,
  type OpeningEdit, type Partition, type PlacedFurniture, type Point, type Rect, type Room, type Scope, type Stair, type Unit,
  type Villa, type Wall, type WallRole } from "./layout.ts";
import { scopeBounds } from "./model.ts";
import { createFurniture, furnitureDisplayName, normalizeRotation, type FurnitureKind } from "./furniture-catalog.ts";
import { createOpening, openingLabels, type OpeningKind } from "./openings.ts";
import { around, centerOf, clamp, closestWall, enclosedRooms, keepIn, openingEdits, roomToDraft, snapWallPoint } from "./editor-geometry.ts";
import type { RailingStyle } from "./railing-options.ts";

export const roomKinds = [
  ["living", "客厅"], ["bedroom", "卧室"], ["elder", "老人房"], ["study", "书房"],
  ["dining", "餐厅"], ["kitchen", "厨房"], ["bath", "卫生间"], ["entry", "门厅"],
  ["hall", "堂屋"], ["hallway", "过道"], ["storage", "储藏间"], ["balcony", "阳台"],
  ["terrace", "露台"], ["void", "客厅挑空"], ["stair", "双跑楼梯"], ["stair-triple", "三跑楼梯"],
] as const;

export type Entity = { type: "wall"; item: Wall }
  | { type: "opening"; item: Opening; wall: Wall }
  | { type: "room"; item: Room }
  | { type: "furniture"; item: PlacedFurniture }
  | { type: "stair"; item: Stair };

export function findEntity(villa: Villa, floor: number, key: string | null): Entity | undefined {
  if (!key) return;
  const colon = key.indexOf(":");
  const type = colon >= 0 ? key.slice(0, colon) : key;
  const id = colon >= 0 ? key.slice(colon + 1) : "";
  const level = villa.floors[floor];
  if (type === "opening") {
    for (const wall of level.walls) {
      const item = wall.openings.find(opening => opening.id === id)
        ?? (id.includes("/") ? wall.openings.find(opening => opening.id === id.slice(id.indexOf("/") + 1)) : undefined);
      if (item) return { type, item, wall };
    }
  }
  if (type === "wall") {
    const item = level.walls.find(wall => wall.id === id);
    if (item) return { type, item };
  }
  if (type === "room") {
    const item = level.rooms.find(room => room.id === id);
    if (item) return { type, item };
  }
  if (type === "furniture") {
    const item = level.furniture.find(furniture => furniture.id === id);
    if (item) return { type, item };
  }
  if (type === "stair") {
    const item = (level.stairs.length ? level.stairs : villa.floors[floor - 1]?.stairs)?.find(stair => stair.unit === id);
    if (item) return { type, item };
  }
}

export function entityTitle(entity: Entity) {
  if (entity.type === "furniture") return furnitureDisplayName(entity.item);
  if (entity.type === "wall") return entity.item.exterior ? "外墙" : entity.item.id === "party" ? "分户墙"
    : entity.item.role === "virtual" ? "虚拟墙" : entity.item.role === "bearing" ? "承重墙" : "隔墙";
  if (entity.type === "stair") return `${entity.item.unit === "left" ? "左户" : "右户"}${entity.item.model === "triple" ? "三跑" : "双跑"}楼梯`;
  return entity.item.label;
}

const uid = (type: string) => type + "-" + crypto.randomUUID();
const round = (n: number) => Math.round(n);

export class LayoutChange {
  readonly draft: LayoutDraft;
  readonly edits: FloorEdits;
  private readonly floor;
  private readonly dimensions;
  private readonly envelope: Rect;
  private readonly villa: Villa;
  private readonly level: number;
  private readonly scope: Scope;

  constructor(draft: LayoutDraft, villa: Villa, level: number, scope: Scope) {
    this.villa = villa;
    this.level = level;
    this.scope = scope;
    this.draft = structuredClone(draft);
    this.edits = this.draft.floors[level];
    this.floor = villa.floors[level];
    this.dimensions = villa.dimensions;
    const [x0, x1] = scopeBounds(villa, level, scope);
    const frontOut = level === 0 && this.dimensions.facade.steppedFront
      ? Math.max(0, this.dimensions.facade.columnProjection)
      : 0;
    this.envelope = { x0, x1, z0: -frontOut, z1: this.dimensions.depth };
  }

  private wallOpenings(wall: Wall, items: OpeningEdit[]) {
    this.edits.openings = (this.edits.openings ?? []).filter(entry => entry.wallId !== wall.id);
    this.edits.openings.push({ wallId: wall.id, items });
  }

  private writeWall(wall: Wall, value: Partition) {
    const from = this.edits.partitions.findIndex((entry, i) => (entry.id ?? `added-${i}`) === wall.id);
    const part = { ...value, id: wall.id, a: basePoint(value.a, this.dimensions), b: basePoint(value.b, this.dimensions) };
    if (from >= 0) this.edits.partitions[from] = part;
    else {
      this.edits.removedWalls.push(wall.id);
      this.edits.partitions.push(part);
      if (wall.openings.length) this.wallOpenings(wall, openingEdits(wall));
    }
  }

  addWall(a: Point, b: Point, role: WallRole, snap: boolean) {
    const id = uid("wall");
    const p = snapWallPoint(a, this.floor.walls, snap), q = snapWallPoint(b, this.floor.walls, snap);
    if (Math.abs(q.x - p.x) >= Math.abs(q.z - p.z)) q.z = p.z; else q.x = p.x;
    this.edits.partitions.push({ id, a: basePoint(p, this.dimensions), b: basePoint(q, this.dimensions), role });
    return `wall:${id}`;
  }

  addOpening(point: Point, kind: OpeningKind) {
    const hit = closestWall(this.floor.walls, point);
    if (!hit) throw new Error("请把门窗放到墙线上。");
    const { wall, at } = hit, span = lengthOf(wall.a, wall.b);
    const model = createOpening(kind, 0);
    const width = model.width, bottom = kind === "window" ? 850 : 0;
    const center = clamp(at, width / 2 + 80, span - width / 2 - 80);
    const id = uid("opening");
    this.wallOpenings(wall, [...openingEdits(wall), {
      id, fraction: center / span, kind, width, bottom, height: kind === "window" ? 1500 : 2200,
      label: openingLabels[kind], hinge: model.hinge, side: model.side,
    }]);
    return `opening:${id}`;
  }

  addRoom(point: Point, kind: string, other?: Point) {
    if (kind === "stair" || kind === "stair-triple") {
      const stairs = this.floor.stairs.length ? this.floor.stairs : this.villa.floors[this.level - 1].stairs;
      const unit = this.scope === "all" ? point.x < 0 ? "left" : "right" : this.scope;
      const stair = stairs.find(item => item.unit === unit);
      if (!stair) throw new Error("请在对应户的楼梯井内放置楼梯模型。");
      this.stair(stair, { model: kind === "stair-triple" ? "triple" : "double" });
      return `stair:${unit}`;
    }
    const scope = this.scope === "all" && this.level === 0 && Math.abs(point.x) < this.dimensions.bays[2] / 2
      ? "shared" : this.scope === "all" ? point.x < 0 ? "left" : "right" : this.scope;
    const id = uid("room");
    const room: Room = { id, kind, unit: scope, label: roomKinds.find(([key]) => key === kind)?.[1] ?? "房间",
      rect: keepIn(other ? { x0: Math.min(point.x,other.x), x1: Math.max(point.x,other.x),
        z0: Math.min(point.z,other.z), z1: Math.max(point.z,other.z) } : around(point, 2200, 2000), this.envelope),
      bedroom: kind === "bedroom" || kind === "elder", terrace: kind === "terrace" };
    this.edits.rooms = [...this.storedRooms(), roomToDraft(room, this.dimensions)];
    return `room:${id}`;
  }

  autoRooms(unit: Unit) {
    const [x0, x1] = scopeBounds(this.villa, this.level, unit);
    const bounds = { x0, x1, z0: 0, z1: this.dimensions.depth };
    const current = this.floor.rooms.filter(room => room.unit === unit && !room.terrace && room.kind !== "void");
    const found = enclosedRooms(this.floor, bounds);
    if (!found.length) throw new Error("没有找到可生成的房间，请先绘制闭合墙线。");
    const rooms: Room[] = found.map((region, i) => {
      const match = current.find(room => rectsOverlap(room.rect, region.rect) &&
        Math.abs(centerOf(room.rect).x - centerOf(region.rect).x) < 1200 &&
        Math.abs(centerOf(room.rect).z - centerOf(region.rect).z) < 1400);
      return { ...match, ...region, id: uid("room"), unit, label: match?.label ?? `房间 ${i + 1}` };
    });
    this.edits.rooms = [...this.floor.rooms.filter(room => room.unit !== unit || room.terrace || room.kind === "void"), ...rooms]
      .map(room => roomToDraft(room, this.dimensions));
  }

  private storedRooms() {
    return this.edits.rooms ?? this.floor.rooms.map(room => roomToDraft(room, this.dimensions));
  }

  addFurniture(point: Point, kind: FurnitureKind, snap: boolean) {
    const item = { ...createFurniture(kind, point.x, point.z), id: uid("furniture") };
    this.writeFurniture(item, snap);
    return `furniture:${item.id}`;
  }

  private writeFurniture(item: PlacedFurniture, snap = false) {
    const angle = item.rotation ?? 0, c = Math.abs(Math.cos(angle)), s = Math.abs(Math.sin(angle));
    const w = round(c * item.w + s * item.d), d = round(s * item.w + c * item.d);
    const snapAxis = (value: number, half: number, vertical: boolean) => {
      const facing = this.floor.walls.filter(wall => (wall.a.x === wall.b.x) === vertical && thicknessOf(wall));
      const cross = vertical ? item.z : item.x;
      const anchors = facing.filter(wall => vertical ? cross >= Math.min(wall.a.z,wall.b.z) && cross <= Math.max(wall.a.z,wall.b.z)
        : cross >= Math.min(wall.a.x,wall.b.x) && cross <= Math.max(wall.a.x,wall.b.x)).map(wall => {
        const at = vertical ? wall.a.x : wall.a.z;
        return at + Math.sign(value - at || 1) * (thicknessOf(wall) / 2 + half + 10);
      });
      return anchors.filter(anchor => Math.abs(anchor - value) < 240).sort((a,b) => Math.abs(a-value)-Math.abs(b-value))[0]
        ?? Math.round(value / 50) * 50;
    };
    const position = snap ? { x: snapAxis(item.x, w/2, true), z: snapAxis(item.z,d/2,false) } : item;
    // 包络含一层门厅外凸（z 可为负），勿写死 z0=130 把家具顶出凸段。
    const bounds = {
      ...this.envelope,
      x0: this.envelope.x0 + 130,
      x1: this.envelope.x1 - 130,
      z0: this.envelope.z0 + 130,
      z1: this.envelope.z1 - 130,
    };
    const target = centerOf(keepIn(around(position, w, d), bounds));
    const placed = { ...item, ...basePoint(target, this.dimensions) };
    this.edits.furniture = [...(this.edits.furniture ?? []).filter(f => f.id !== item.id), placed];
  }

  update(entity: Entity, values: Record<string, string>) {
    const n = (field: string, old: number) => values[field] === undefined || values[field] === "" ? old : round(Number(values[field]));
    if (entity.type === "opening") {
      const { item, wall } = entity, span = lengthOf(wall.a, wall.b);
      const next = { ...item, width: n("width",item.width), height: n("height",item.height), bottom: n("bottom",item.bottom),
        label: values.label?.trim() || item.label, hinge: (values.hinge || item.hinge) as Opening["hinge"],
        side: (values.side || item.side) as Opening["side"], fraction: n("at", item.at) / span };
      this.wallOpenings(wall, openingEdits(wall).map(o => o.id === item.id ? next : o));
    } else if (entity.type === "wall" && entity.item.editable) {
      const item = entity.item, length = lengthOf(item.a,item.b), span = n("length",length);
      const a = { x: n("x",item.a.x), z: n("z",item.a.z) };
      const b = { x: round(a.x + (item.b.x-item.a.x) * span / length), z: round(a.z + (item.b.z-item.a.z)*span/length) };
      const role = (values.role ?? item.role ?? "partition") as WallRole;
      if (role === "virtual" && item.openings.length) throw new Error("请先移除墙上的门窗。");
      this.writeWall(item,{ a,b,role,thickness: n("thickness",thicknessOf(item) || 120) });
    } else if (entity.type === "furniture") {
      const item = entity.item;
      this.writeFurniture({ ...item, label: values.label?.trim() || item.label, x:n("x",item.x), z:n("z",item.z),
        w:n("width",item.w), d:n("depth",item.d), mountHeight:n("mount",item.mountHeight ?? 0),
        rotation: values.angle === undefined ? item.rotation : normalizeRotation(Number(values.angle) * Math.PI / 180),
        showerShape: (values.showerShape || item.showerShape) as PlacedFurniture["showerShape"],
        showerDoorSide: (values.showerDoorSide || item.showerDoorSide) as PlacedFurniture["showerDoorSide"],
        showerOpening: values.showerOpening === undefined ? item.showerOpening : n("showerOpening",700),
      });
    } else if (entity.type === "room") {
      const item = entity.item, r = item.rect;
      const shapeChanged = ["x","z","width","depth"].some(field => field in values);
      const rect = shapeChanged ? around({ x: n("x",centerOf(r).x), z: n("z",centerOf(r).z) },
        n("width",r.x1-r.x0), n("depth",r.z1-r.z0)) : r;
      const kind = values.roomKind || item.kind;
      this.writeRoom({ ...item, rect, ...(shapeChanged ? { outline: undefined } : {}),
        label: values.label?.trim() || item.label, kind, bedroom: kind ? kind === "bedroom" || kind === "elder" : item.bedroom,
        railing: (values.railing || item.railing) as RailingStyle | undefined });
    } else if (entity.type === "stair") {
      this.stair(entity.item,{ model: values.model === "triple" ? "triple" : values.model === "double" ? "double" : entity.item.model,
        railing: (values.railing || entity.item.railing) as RailingStyle | undefined });
    }
  }

  private writeRoom(room: Room) {
    this.edits.rooms = this.storedRooms().map(r => r.id === room.id ? roomToDraft(room, this.dimensions) : r);
  }

  private stair(stair: Stair, value: Pick<Stair,"model"|"railing">) {
    const source = this.level === 2 ? 1 : this.level;
    const own = this.draft.floors[source];
    own.stairs = { ...own.stairs, [stair.unit]: value };
  }

  remove(entity: Entity) {
    const item = entity.item;
    if (entity.type === "furniture") this.edits.furniture = this.edits.furniture?.filter(f => f.id !== entity.item.id);
    if (entity.type === "room" && entity.item.id !== "shared-hall" && !entity.item.terrace) {
      this.edits.rooms = this.storedRooms().filter(room => room.id !== entity.item.id);
    }
    if (entity.type === "opening" && !["hall-door", "stair-door"].includes(entity.item.kind)) {
      const current = this.edits.openings?.find(entry => entry.wallId === entity.wall.id)?.items ?? openingEdits(entity.wall);
      this.wallOpenings(entity.wall,current.filter(o => o.id !== entity.item.id));
    }
    if (entity.type === "wall" && entity.item.editable && "id" in item) {
      const from = this.edits.partitions.findIndex((p,i) => (p.id ?? `added-${i}`) === item.id);
      if (from >= 0) {
        this.edits.partitions = this.edits.partitions.map((p,i) => ({...p,id:p.id ?? `added-${i}`}));
        this.edits.partitions.splice(from,1);
      } else this.edits.removedWalls.push(item.id);
      this.edits.openings = this.edits.openings?.filter(o => o.wallId !== item.id);
    }
  }

  duplicate(entity: Entity) {
    if (entity.type === "wall" && entity.item.editable) {
      const item = entity.item;
      const id = uid("wall");
      const dx = item.a.x === item.b.x ? 450 : 0, dz = dx ? 0 : 450;
      const move = (p: Point) => basePoint({ x:p.x+dx,z:p.z+dz },this.dimensions);
      this.edits.partitions.push({ id, a:move(item.a), b:move(item.b), role:item.role, thickness:item.thickness });
      if (item.openings.length) this.wallOpenings({ ...item,id }, openingEdits(item).map(o => ({ ...o,id:uid("opening") })));
      return `wall:${id}`;
    }
    if (entity.type === "opening" && !["hall-door","stair-door"].includes(entity.item.kind)) {
      const { item,wall } = entity, span = lengthOf(wall.a,wall.b);
      const right = item.at+item.width+180, left = item.at-item.width-180;
      const at = right + item.width/2 + 80 <= span ? right : left;
      const id = uid("opening");
      this.wallOpenings(wall,[...openingEdits(wall),{...item,id,fraction:at/span}]);
      return `opening:${id}`;
    }
    if (entity.type !== "furniture" && entity.type !== "room") return null;
    const id = uid(entity.type);
    if (entity.type === "furniture") this.writeFurniture({ ...entity.item, id, x:entity.item.x+600, z:entity.item.z+600 });
    else {
      const old = entity.item, c = centerOf(old.rect);
      const rect = keepIn(around({ x:c.x+600, z:c.z+600 },old.rect.x1-old.rect.x0,old.rect.z1-old.rect.z0),this.envelope);
      this.edits.rooms = [...this.storedRooms(), roomToDraft({ ...old, id, rect, outline:undefined, label:old.label+" 副本" }, this.dimensions)];
    }
    return `${entity.type}:${id}`;
  }

  roomNote(text: string) {
    this.edits.notes = [...(this.edits.notes ?? []), { id:uid("note"),text }];
  }

  alignWall(item: Wall, mode: "near" | "center" | "far") {
    if (!item.editable) return;
    const vertical = item.a.x === item.b.x;
    const axis = vertical ? "x" : "z", other = vertical ? "z" : "x";
    const anchor = this.floor.walls.filter(w => w.id !== item.id && w.a[axis] === w.b[axis] && thicknessOf(w))
      .sort((a,b) => Math.abs(a.a[axis]-item.a[axis])-Math.abs(b.a[axis]-item.a[axis]))
      .find(w => Math.abs(w.a[axis] - item.a[axis]) < 1600
        && (Math.max(w.a[other],w.b[other]) <= Math.min(item.a[other],item.b[other]) + 260
          || Math.min(w.a[other],w.b[other]) >= Math.max(item.a[other],item.b[other]) - 260));
    if (!anchor) throw new Error("附近没有可对齐的同向墙端。");
    const offset = (thicknessOf(anchor)-thicknessOf(item))/2;
    const next = anchor.a[axis] + (mode === "near" ? -offset : mode === "far" ? offset : 0);
    this.writeWall(item,{...item,a:{...item.a,[axis]:next},b:{...item.b,[axis]:next}});
  }

  move(entity: Entity, delta: Point, snap: boolean, grip = "", point?: Point) {
    const add = (p: Point) => ({ x: round(p.x + delta.x), z: round(p.z + delta.z) });
    if (entity.type === "furniture") {
      const item = entity.item;
      if (grip === "rotate" && point) {
        const angle = Math.atan2(point.x - item.x, point.z - item.z);
        this.writeFurniture({ ...item, rotation: snap ? Math.round(angle / (Math.PI/12)) * Math.PI/12 : angle });
      } else if (grip.startsWith("corner:") && point) {
        const angle = item.rotation ?? 0, dx = point.x - item.x, dz = point.z - item.z;
        this.writeFurniture({ ...item, w: Math.max(120, 2*round(Math.abs(dx*Math.cos(angle)-dz*Math.sin(angle)))),
          d: Math.max(120,2*round(Math.abs(dx*Math.sin(angle)+dz*Math.cos(angle)))) });
      } else this.writeFurniture({ ...item, ...add(item) },snap);
    }
    if (entity.type === "opening") {
      const { item,wall } = entity, span = lengthOf(wall.a,wall.b);
      const along = (delta.x*(wall.b.x-wall.a.x)+delta.z*(wall.b.z-wall.a.z))/span;
      const start = item.at-item.width/2, end = item.at+item.width/2;
      const a = grip === "end" ? start : start+along, b = grip === "start" ? end : end+along;
      const width = round(b-a), at = clamp((a+b)/2,width/2+80,span-width/2-80);
      this.wallOpenings(wall,openingEdits(wall).map(o => o.id === item.id ? { ...o,width,fraction:at/span } : o));
    }
    if (entity.type === "wall" && entity.item.editable) {
      const item = entity.item, peers = this.floor.walls.filter(wall => wall.id !== item.id);
      let a = grip === "b" ? item.a : snapWallPoint(add(item.a),peers,snap);
      let b = grip === "a" ? item.b : snapWallPoint(add(item.b),peers,snap);
      if (item.a.x === item.b.x) {
        if (grip === "a") a = { ...a,x:b.x }; else b = { ...b,x:a.x };
      } else if (grip === "a") a = { ...a,z:b.z }; else b = { ...b,z:a.z };
      this.writeWall(item,{ a,b,role:item.role,thickness:item.thickness });
    }
    if (entity.type === "room" && !entity.item.terrace && entity.item.id !== "shared-hall") {
      const item = entity.item, r = item.rect;
      const translated = grip === "room-resize" ? { ...r,x1:r.x1+delta.x,z1:r.z1+delta.z }
        : { x0:r.x0+delta.x,x1:r.x1+delta.x,z0:r.z0+delta.z,z1:r.z1+delta.z };
      const rect = keepIn(translated,this.envelope);
      const offset = { x:rect.x0-r.x0,z:rect.z0-r.z0 };
      this.writeRoom({ ...item,rect,outline:item.outline?.map(p => ({ x:p.x+offset.x,z:p.z+offset.z })) });
    }
  }
}
