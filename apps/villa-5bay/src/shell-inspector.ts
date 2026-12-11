/**
 * 双排宿主页检查器片段：现状／新建、屋顶、周边、宅基地；不依赖整站 mount。
 */

export function duplexSiteInspectorHtml(title: string) {
  return `
    <div class="scene-heading"><h1>${escape(title)}</h1><p>宿主页 · 真几何 · 精简检查器</p></div>
    <section>
      <h2>方案阶段</h2>
      <div class="segmented" role="group" aria-label="方案阶段">
        <button type="button" data-host-existing="false" class="active" aria-pressed="true">新建</button>
        <button type="button" data-host-existing="true" aria-pressed="false">现状</button>
      </div>
      <button type="button" class="secondary-button" data-open-dimensions-host>打开尺寸设置</button>
      <p class="micro">尺寸／落位改完点「应用」后，点下方「重建场地」刷新三维。</p>
      <button type="button" class="primary-button" id="host-rebuild-site">重建场地</button>
    </section>
    <section>
      <h2>模型显示</h2>
      <label class="toggle-row"><span>屋顶</span><input type="checkbox" id="host-toggle-roof" checked/><span class="switch" aria-hidden="true"></span></label>
      <label class="toggle-row"><span>展开示意</span><input type="checkbox" id="host-toggle-explode"/><span class="switch" aria-hidden="true"></span></label>
      <label class="toggle-row"><span>周边环境</span><input type="checkbox" id="host-toggle-context" checked/><span class="switch" aria-hidden="true"></span></label>
      <label class="toggle-row"><span>宅基地范围</span><input type="checkbox" id="host-toggle-plot" checked/><span class="switch" aria-hidden="true"></span></label>
    </section>
    <section>
      <h2>完整能力</h2>
      <p class="micro">版本存盘／完整落位编辑用默认整包；精简宿主页仅 <a href="?scheme=villa-5bay&amp;hostPages=1">?hostPages=1</a>。</p>
    </section>`;
}

export type DuplexInspectorState = {
  existing: boolean;
  roof: boolean;
  explode: boolean;
  context: boolean;
  plot: boolean;
};

export function readDuplexInspectorState(root: ParentNode): DuplexInspectorState {
  return {
    existing: root.querySelector<HTMLButtonElement>('[data-host-existing="true"]')?.classList.contains("active") ?? false,
    roof: root.querySelector<HTMLInputElement>("#host-toggle-roof")?.checked ?? true,
    explode: root.querySelector<HTMLInputElement>("#host-toggle-explode")?.checked ?? false,
    context: root.querySelector<HTMLInputElement>("#host-toggle-context")?.checked ?? true,
    plot: root.querySelector<HTMLInputElement>("#host-toggle-plot")?.checked ?? true,
  };
}

export function bindDuplexInspectorChrome(
  root: ParentNode,
  handlers: {
    onExistingChange(existing: boolean): void;
    onRebuild(): void;
    onToggle(state: DuplexInspectorState): void;
    onOpenDimensions(): void;
  },
) {
  root.querySelectorAll<HTMLButtonElement>("[data-host-existing]").forEach(btn => {
    btn.addEventListener("click", () => {
      const existing = btn.dataset.hostExisting === "true";
      root.querySelectorAll<HTMLButtonElement>("[data-host-existing]").forEach(b => {
        const on = b.dataset.hostExisting === String(existing);
        b.classList.toggle("active", on);
        b.setAttribute("aria-pressed", String(on));
      });
      handlers.onExistingChange(existing);
    });
  });
  root.querySelector("#host-rebuild-site")?.addEventListener("click", () => handlers.onRebuild());
  root.querySelector("[data-open-dimensions-host]")?.addEventListener("click", () => handlers.onOpenDimensions());
  for (const id of ["host-toggle-roof", "host-toggle-explode", "host-toggle-context", "host-toggle-plot"]) {
    root.querySelector(`#${id}`)?.addEventListener("change", () => {
      handlers.onToggle(readDuplexInspectorState(root));
    });
  }
}

function escape(text: string) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
}
