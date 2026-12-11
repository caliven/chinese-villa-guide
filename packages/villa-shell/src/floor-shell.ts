/**
 * 共用户型页壳：楼层切换／平面·立体分段；画布与检查器内容由插件填。
 */

export type FloorShellFloor = {
  index: number;
  name: string;
  summary?: string;
};

export function floorModeSegmentHtml(active: "2d" | "3d" = "2d") {
  return `<div class="segmented villa-floor-mode" role="group" aria-label="户型显示模式">
    <button type="button" data-plan-mode="2d" class="${active === "2d" ? "active" : ""}" aria-pressed="${active === "2d"}">平面图</button>
    <button type="button" data-plan-mode="3d" class="${active === "3d" ? "active" : ""}" aria-pressed="${active === "3d"}">立体剖看</button>
  </div>`;
}

export function floorSelectHtml(floors: FloorShellFloor[], activeIndex = 0) {
  return `<fieldset id="floor-select" class="floor-choices villa-floor-select">
    <legend>选择楼层</legend>
    <div>${floors
      .map(
        f =>
          `<label><input type="radio" name="floor" value="${f.index}" ${f.index === activeIndex ? "checked" : ""}/><span><strong>${escapeHtml(f.name)}</strong>${f.summary ? `<small>${escapeHtml(f.summary)}</small>` : ""}</span></label>`,
      )
      .join("")}</div>
  </fieldset>`;
}

/** 户型检查器常用头：模式 + 楼层；其后接插件特有控件。 */
export function floorInspectorChromeHtml(options: {
  floors: FloorShellFloor[];
  activeIndex?: number;
  mode?: "2d" | "3d";
  extraControlsHtml?: string;
}) {
  return `<section class="villa-floor-inspector-chrome">
    <h2>分层户型</h2>
    ${floorModeSegmentHtml(options.mode ?? "2d")}
    <div id="floor-room-options">${floorSelectHtml(options.floors, options.activeIndex ?? 0)}${options.extraControlsHtml ?? ""}</div>
  </section>`;
}

function escapeHtml(text: string) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
}
