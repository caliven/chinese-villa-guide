/**
 * ViewerShell 最小宿主实现（阶段 4）：不绑定具体 Three 版本，
 * 只管理当前模型句柄与拆分／取景状态，供各插件 buildSite／buildHouse 挂接。
 */
import type { BuiltScene, ViewerShellHost, ViewerShellPose, ViewerShellToggles } from "./viewer-shell.ts";

export class BasicViewerShellHost implements ViewerShellHost {
  readonly mmScale = 0.001;
  private model: unknown = null;
  private exploded = false;
  private toggles: ViewerShellToggles = {};
  private onChange: ((state: { model: unknown; exploded: boolean; toggles: ViewerShellToggles }) => void) | null = null;

  constructor(onChange?: BasicViewerShellHost["onChange"]) {
    this.onChange = onChange ?? null;
  }

  setModel(root: unknown) {
    this.model = root;
    this.emit();
  }

  clearModel() {
    this.model = null;
    this.emit();
  }

  setExploded(on: boolean) {
    this.exploded = on;
    this.emit();
  }

  frame(_pose?: ViewerShellPose) {
    this.emit();
  }

  setToggles(toggles: ViewerShellToggles) {
    this.toggles = { ...this.toggles, ...toggles };
    this.emit();
  }

  /** 把插件 BuiltScene 装入壳。 */
  accept(scene: BuiltScene) {
    this.setModel(scene.root);
    if (scene.frame) this.frame(scene.frame);
  }

  private emit() {
    this.onChange?.({ model: this.model, exploded: this.exploded, toggles: this.toggles });
  }
}
