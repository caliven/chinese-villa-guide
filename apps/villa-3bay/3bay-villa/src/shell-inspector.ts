/**
 * 实景宿主页检查器片段：现状／新建、屋顶、展开；不依赖整站 mount。
 */

export function anhuaSiteInspectorHtml(title: string) {
  return `
    <div class="scene-heading"><h1>${escape(title)}</h1><p>宿主页 · 真几何 · 精简检查器</p></div>
    <section>
      <h2>方案阶段</h2>
      <div class="segmented" role="group" aria-label="方案阶段">
        <button type="button" data-host-existing="false" class="active" aria-pressed="true">新建</button>
        <button type="button" data-host-existing="true" aria-pressed="false">现状</button>
      </div>
      <button type="button" class="secondary-button" data-open-dimensions-host>打开尺寸设置</button>
      <p class="micro">尺寸改完点「应用」后，点下方「重建场地」刷新三维。</p>
      <button type="button" class="primary-button" id="host-rebuild-site">重建场地</button>
    </section>
    <section>
      <h2>模型显示</h2>
      <label class="toggle-row"><span>屋顶</span><input type="checkbox" id="host-toggle-roof" checked/><span class="switch" aria-hidden="true"></span></label>
      <label class="toggle-row"><span>展开示意</span><input type="checkbox" id="host-toggle-explode"/><span class="switch" aria-hidden="true"></span></label>
      <label class="toggle-row"><span>周边环境</span><input type="checkbox" id="host-toggle-context" checked/><span class="switch" aria-hidden="true"></span></label>
    </section>
    <section>
      <h2>完整能力</h2>
      <p class="micro">日照／设计沟通／资料校核在切到对应页签时临时载入完整包；也可 <a href="?scheme=villa-3bay&amp;mount=1">?mount=1</a> 全程整包。</p>
    </section>`;
}

export type AnhuaInspectorState = {
  existing: boolean;
  roof: boolean;
  explode: boolean;
  context: boolean;
};

export function readAnhuaInspectorState(root: ParentNode): AnhuaInspectorState {
  return {
    existing: root.querySelector<HTMLButtonElement>('[data-host-existing="true"]')?.classList.contains("active") ?? false,
    roof: root.querySelector<HTMLInputElement>("#host-toggle-roof")?.checked ?? true,
    explode: root.querySelector<HTMLInputElement>("#host-toggle-explode")?.checked ?? false,
    context: root.querySelector<HTMLInputElement>("#host-toggle-context")?.checked ?? true,
  };
}

export function bindAnhuaInspectorChrome(
  root: ParentNode,
  handlers: {
    onExistingChange(existing: boolean): void;
    onRebuild(): void;
    onToggle(state: AnhuaInspectorState): void;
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
  for (const id of ["host-toggle-roof", "host-toggle-explode", "host-toggle-context"]) {
    root.querySelector(`#${id}`)?.addEventListener("change", () => {
      handlers.onToggle(readAnhuaInspectorState(root));
    });
  }
}

function escape(text: string) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
}
