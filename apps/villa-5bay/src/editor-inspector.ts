import { centerOf } from "./editor-geometry.ts";
import { entityTitle, roomKinds, type Entity } from "./layout-edit.ts";
import { lengthOf, thicknessOf, unitNames, type Floor, type Scope } from "./layout.ts";
import { rotationToDeg } from "./furniture-catalog.ts";
import { isShower, showerShapes } from "./shower-model.ts";
import { railingStyleLabels, resolvedRailingStyle } from "./railing-options.ts";
import { escapeHtml, formatMm } from "./units.ts";
import { roomArea } from "./plan.ts";

const input = (name: string, label: string, value: string | number, min?: number, max?: number) =>
  `<label class="select-label">${label}<input name="${name}" ${typeof value === "number"
    ? `type="number" step="1" ${min === undefined ? "" : `min="${min}"`} ${max === undefined ? "" : `max="${max}"`}`
    : 'type="text" maxlength="80"'} value="${escapeHtml(typeof value === "number" ? formatMm(value) : value)}"/></label>`;
const select = (name: string, label: string, value: string | undefined, options: ReadonlyArray<readonly [string, string]>) =>
  `<label class="select-label">${label}<select name="${name}">${options.map(([id, text]) =>
    `<option value="${escapeHtml(id)}"${value === id ? " selected" : ""}>${escapeHtml(text)}</option>`).join("")}</select></label>`;

export function canRemove(entity: Entity) {
  if (entity.type === "wall") return Boolean(entity.item.editable);
  if (entity.type === "room") return entity.item.id !== "shared-hall" && !entity.item.terrace;
  if (entity.type === "opening") return !["hall-door", "stair-door"].includes(entity.item.kind);
  return entity.type === "furniture";
}

export function inspectorHtml(entity: Entity, editing: boolean) {
  let fields: string;
  let locked = !editing;
  switch (entity.type) {
    case "wall": {
      const wall = entity.item;
      locked ||= !wall.editable;
      fields = input("length", "长度", lengthOf(wall.a, wall.b), 150)
        + input("thickness", "墙厚", thicknessOf(wall), 0, 600)
        + input("x", "起点 X", wall.a.x) + input("z", "起点 Z", wall.a.z)
        + select("role", "墙型", wall.role ?? (wall.exterior ? "bearing" : "partition"),
          [["partition","隔墙"],["bearing","承重墙"],["virtual","虚拟墙"]]);
      if (wall.editable) fields += `<div class="layout-rotate-row"><button type="button" data-wall-align="near">对齐一侧</button>
        <button type="button" data-wall-align="center">中心线</button><button type="button" data-wall-align="far">对齐另一侧</button></div>`;
      break;
    }
    case "opening": {
      const o = entity.item;
      fields = input("label", "名称", o.label) + input("at","距墙起点",o.at,0)
        + input("width","洞口宽",o.width,200,6800) + input("height","洞口高",o.height,150,4200)
        + input("bottom","窗台／门槛",o.bottom,0,3400);
      if (!["window","passage","slidingDoor","terrace-door"].includes(o.kind)) {
        fields += select("hinge","铰链端",o.hinge ?? "start",[["start","墙起点侧"],["end","墙终点侧"]])
          + select("side","开启侧",o.side ?? "out",[["out","沿墙线左侧"],["in","沿墙线右侧"]]);
      }
      fields += '<button class="secondary-button" type="button" data-center="opening">洞口居中</button>';
      break;
    }
    case "room": {
      const room = entity.item, r = room.rect, center = centerOf(r);
      locked ||= room.id === "shared-hall" || Boolean(room.terrace);
      fields = input("label","房间名",room.label);
      if (room.kind === "void") fields += select("railing","栏杆造型", resolvedRailingStyle(room.railing,"living"), Object.entries(railingStyleLabels));
      else fields += select("roomKind","用途",room.kind ?? "", [["","沿用当前用途"], ...roomKinds.filter(([key]) => !["stair","stair-triple","void","terrace"].includes(key))]);
      if (!room.outline) fields += input("x","中心 X",center.x) + input("z","中心 Z",center.z)
        + input("width","房间宽",r.x1-r.x0,100) + input("depth","房间深",r.z1-r.z0,100);
      break;
    }
    case "stair": {
      const stair = entity.item;
      fields = select("model","梯段",stair.model,[["double","双跑折返"],["triple","U 形三跑"]])
        + select("railing","栏杆造型",resolvedRailingStyle(stair.railing,"stair"),Object.entries(railingStyleLabels))
        + `<p class="designer-note">${stair.steps} 级 · 层高 ${stair.rise} · 梯井 ${stair.rect.x1-stair.rect.x0} × ${stair.rect.z1-stair.rect.z0}</p>`;
      break;
    }
    case "furniture": {
      const f = entity.item;
      fields = input("label","名称",f.label ?? entityTitle(entity)) + input("x","中心 X",f.x) + input("z","中心 Z",f.z)
        + input("width","宽",f.w,80,10000) + input("depth","深",f.d,60,10000)
        + input("angle","转角 °",rotationToDeg(f.rotation ?? 0)) + input("mount","离地",f.mountHeight ?? (f.kind === "fp-hunan-shrine" ? 1400 : 0),0,4000);
      if (isShower(f)) fields += select("showerShape","淋浴房造型",f.showerShape ?? "inline", Object.entries(showerShapes))
        + select("showerDoorSide","开门面",f.showerDoorSide ?? "front",[["front","正面"],["left","左侧"],["right","右侧"]]) + input("showerOpening","门洞宽",f.showerOpening ?? 700,100,2000);
      fields += '<button class="secondary-button" type="button" data-center="furniture">在房间居中</button>';
      break;
    }
  }
  return `<form id="duplex-object-form"><fieldset${locked ? " disabled" : ""}><legend>${escapeHtml(entityTitle(entity))}</legend>${fields}</fieldset></form>`;
}

export function roomListHtml(floor: Floor, scope: Scope, selected: string | null) {
  return (scope === "all" ? ["left", "shared", "right"] as const : [scope]).map(unit => {
    const items = floor.rooms.filter(room => room.unit === unit && room.kind !== "void");
    if (!items.length) return "";
    return `<div class="designer-room-group">${unit === "shared" ? "共用部分" : unitNames[unit]}</div>${items.map(room =>
      `<button type="button" class="designer-room-row${selected === `room:${room.id}` ? " active" : ""}" data-designer-room="${room.id}">
        <i class="duplex-room-chip ${room.unit}"></i><span>${escapeHtml(room.label)}</span><b>${roomArea(room).toFixed(2)}</b></button>`).join("")}`;
  }).join("") || '<p class="designer-note">暂无房间，可绘制或自动成房。</p>';
}
