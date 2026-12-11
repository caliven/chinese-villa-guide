import { formatMm } from "./escape.ts";

/** 与三开间别墅 edit-draw-guide 同款（平面 y 向上为 −z 时由调用方换算）。 */
export type DrawGuide = {
  ax: number; az: number;
  bx?: number; bz?: number;
  guideXs?: number[]; guideZs?: number[];
  length?: number; hint?: string;
  /** 若 true，路径纵坐标按 −z 写出（双排平面约定）。 */
  flipZ?: boolean;
};

const span = 40000;

export function renderDrawGuide(g: DrawGuide) {
  const y = (z: number) => (g.flipZ ? -z : z);
  const axes = `<path d="M${g.ax - span} ${y(g.az)} H${g.ax + span} M${g.ax} ${y(g.az) - span} V${y(g.az) + span}" class="edit-guide-axis"/>`;
  const alignX = (g.guideXs ?? []).map(x =>
    `<path d="M${x} ${y(g.az) - span} V${y(g.az) + span}" class="edit-guide-align"/>`).join("");
  const alignZ = (g.guideZs ?? []).map(z =>
    `<path d="M${g.ax - span} ${y(z)} H${g.ax + span}" class="edit-guide-align"/>`).join("");
  const start = `<circle cx="${g.ax}" cy="${y(g.az)}" r="120" class="edit-guide-point"/>`;
  if (g.bx === undefined || g.bz === undefined) {
    return `<g id="edit-draw-guide" class="edit-draw-guide" pointer-events="none">${axes}${alignX}${alignZ}${start}</g>`;
  }
  const rubber = `<path d="M${g.ax} ${y(g.az)} L${g.bx} ${y(g.bz)}" class="edit-guide-wall"/>`;
  const end = `<circle cx="${g.bx}" cy="${y(g.bz)}" r="120" class="edit-guide-point"/>`;
  const mx = (g.ax + g.bx) / 2, mz = (g.az + g.bz) / 2;
  const len = g.length ?? Math.hypot(g.bx - g.ax, g.bz - g.az);
  const label = `<text x="${mx}" y="${y(mz) - 280}" class="edit-guide-label" text-anchor="middle">${formatMm(len)}</text>`;
  const hint = g.hint
    ? `<text x="${mx}" y="${y(mz) + 420}" class="edit-guide-hint" text-anchor="middle">${g.hint}</text>` : "";
  return `<g id="edit-draw-guide" class="edit-draw-guide" pointer-events="none">${axes}${alignX}${alignZ}${rubber}${start}${end}${label}${hint}</g>`;
}

export function paintGuide(host: ParentNode, guide: DrawGuide | null) {
  const root = host.querySelector?.(".plan-world") ?? host;
  (root as Element).querySelector?.("#edit-draw-guide")?.remove();
  if (!guide || !("insertAdjacentHTML" in root)) return;
  (root as Element).insertAdjacentHTML("beforeend", renderDrawGuide(guide));
}
