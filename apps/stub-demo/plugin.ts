/**
 * 第 N 个别墅接入样例：preferHostPages，无整站 mount。
 * buildSite 返回标记；宿主 ThreeViewer 填入示意几何。
 */
import type { DocumentPort, EditorFloorSnapshot } from "../../packages/plan-editor/src/document.ts";
import type { VillaPlugin } from "../../packages/villa-shell/src/plugin.ts";
import { defaultCapabilities } from "../../packages/villa-shell/src/capabilities.ts";

export const stubDemoMeta = {
  id: "stub-demo",
  title: "样例别墅（占位）",
  shortTitle: "样例占位",
  entryPath: "/apps/stub-demo/",
  originalsPath: undefined as string | undefined,
};

const emptyFloor = (level: number): EditorFloorSnapshot => ({
  level,
  walls: [],
  rooms: [{ id: "stub-room", label: "样例房间", x: 0, z: 0, w: 4000, d: 3000 }],
  furniture: [],
});

export function createStubDemoPlugin(): VillaPlugin {
  let floor = emptyFloor(0);
  return {
    meta: stubDemoMeta,
    capabilities: {
      ...defaultCapabilities(),
      originals: false,
      dimensions: true,
    },
    preferHostPages: true,
    createDocumentPort(host) {
      const port: DocumentPort = {
        capabilities: {
          annex: false,
          livingVoid: false,
          portico: false,
          units: false,
          exteriorManaged: false,
        },
        getFloor: () => host.getFloor(),
        readFloor: level => (level === 0 ? structuredClone(floor) : emptyFloor(level)),
        writeFloor: snapshot => {
          floor = structuredClone(snapshot);
          host.redraw();
          return true;
        },
        redraw: () => host.redraw(),
        toast: message => host.toast(message),
        envelope: () => ({ x0: 0, x1: 4000, z0: 0, z1: 3000 }),
      };
      return port;
    },
    buildSite() {
      return {
        root: { __hostPlaceholder: "stub-house" },
        frame: { position: [14, 12, -18], target: [0, 2, 0] },
      };
    },
    buildHouse() {
      return { root: { __hostPlaceholder: "stub-house" } };
    },
    renderFloorPlan() {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4000 3000">
        <rect width="4000" height="3000" fill="#f2eee4"/>
        <rect x="200" y="200" width="3600" height="2600" fill="none" stroke="#5c5346" stroke-width="40"/>
        <text x="2000" y="1500" text-anchor="middle" font-size="200" fill="#5c5346">样例房间</text>
      </svg>`;
    },
    dimensionsPanelHtml() {
      return `<div id="params-float" class="params-float params-float--docked" hidden>
        <section class="params-section params-float-card">
          <p>这是第 N 套接入模板的尺寸扩展槽；真实别墅在此输出本方案字段。</p>
        </section>
      </div>`;
    },
  };
}
