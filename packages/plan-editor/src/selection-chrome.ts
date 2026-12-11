/** 共享选中装饰：虚线框 + 四角拉点。两端平面渲染只传几何，不各自发明手柄样式。 */

export type SelectionRect = { x0: number; z0: number; x1: number; z1: number };
export type Corner = "nw" | "ne" | "sw" | "se";

export type RoomSelectionOptions = {
  /** 主选中才画四角手柄；多选里的次要项只画框。 */
  primary?: boolean;
  /** 框相对内角内缩（mm），与实景套内对齐。 */
  pad?: number;
  /** SVG y 是否取 −z（双排为 true；实景平面多为 false）。 */
  flipZ?: boolean;
  /** 多边形／路径选中框；缺省时画内缩矩形框。 */
  outlineMarkup?: string;
  /** 为 false 时不画四角手柄（非矩形／无界房间）。默认随 primary。 */
  handles?: boolean;
  /**
   * 手柄属性。默认 PlanSession 约定：`data-handle="corner:nw"`。
   * 实景 LayoutEditor 过渡期可返回 `data-edit="room-handle" data-corner="nw" …`。
   */
  handleAttributes?: (corner: Corner) => string;
  /**
   * 角点落位。`session`：+z 为进深／北向（双排 PlanSession，nw 在 z1）。
   * `z-south`：+z 为南（实景，nw 在 z0）。
   */
  axis?: "session" | "z-south";
};

const cornersOf = (r: SelectionRect, axis: "session" | "z-south"): Array<{ c: Corner; x: number; z: number }> =>
  axis === "z-south"
    ? [
        { c: "nw", x: r.x0, z: r.z0 },
        { c: "ne", x: r.x1, z: r.z0 },
        { c: "sw", x: r.x0, z: r.z1 },
        { c: "se", x: r.x1, z: r.z1 },
      ]
    : [
        { c: "nw", x: r.x0, z: r.z1 },
        { c: "ne", x: r.x1, z: r.z1 },
        { c: "sw", x: r.x0, z: r.z0 },
        { c: "se", x: r.x1, z: r.z0 },
      ];

function yOf(z: number, flipZ: boolean) {
  return flipZ ? -z : z;
}

/** 房间／矩形对象选中框与四角手柄。 */
export function roomSelectionChrome(rect: SelectionRect, options: RoomSelectionOptions = {}) {
  const pad = options.pad ?? 40;
  const flipZ = options.flipZ ?? false;
  const primary = options.primary !== false;
  const w = Math.max(100, rect.x1 - rect.x0 - 2 * pad);
  const d = Math.max(100, rect.z1 - rect.z0 - 2 * pad);
  // flipZ：SVG y=−z，框顶取 −(z1−pad)；否则 y=z，框顶取 z0+pad。
  const frameY = flipZ ? -(rect.z1 - pad) : rect.z0 + pad;
  const frame = options.outlineMarkup
    ?? `<rect class="edit-selection edit-selection-room" fill="none" x="${rect.x0 + pad}" y="${frameY}" width="${w}" height="${d}"/>`;
  const showHandles = primary && options.handles !== false && !options.outlineMarkup;
  if (!showHandles) {
    return `<g class="room-selection-top" pointer-events="none">${frame}</g>`;
  }
  const attrs = options.handleAttributes ?? ((c: Corner) => `data-handle="corner:${c}"`);
  const handles = cornersOf(rect, options.axis ?? "session").map(({ c, x, z }) =>
    `<rect class="edit-handle" x="${x - 120}" y="${yOf(z, flipZ) - 120}" width="240" height="240" ${attrs(c)}/>`).join("");
  return `<g class="room-selection-top" pointer-events="none">${frame}</g>${handles}`;
}

/** 家具选中框（本地坐标，原点在物件中心）。flipZ 时本地 y=−z（双排）。 */
export function furnitureSelectionChrome(w: number, d: number, withHandles: boolean, flipZ = true) {
  const y = (z: number) => (flipZ ? -z : z);
  const frame = `<rect class="edit-selection" fill="none" x="${-w / 2}" y="${y(d / 2)}" width="${w}" height="${d}"/>`;
  if (!withHandles) return frame;
  const grips = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) =>
    `<rect class="edit-handle" x="${sx * w / 2 - 120}" y="${y(sz * d / 2) - 120}" width="240" height="240" data-handle="corner:${sx}:${sz}"/>`).join("");
  // 旋转柄放在「屏上侧」：双排 flipZ 时对应 +z；实景 y=z 时对应 −z。
  const rotateZ = flipZ ? d / 2 + 370 : -(d / 2 + 370);
  const rotate = `<circle class="edit-rotate-handle" cx="0" cy="${y(rotateZ)}" r="120" data-handle="rotate"/>`;
  return `${frame}${grips}${rotate}`;
}
