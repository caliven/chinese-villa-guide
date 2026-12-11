/**
 * 共享三维壳契约：宿主提供 WebGL／mmRoot／Orbit／拆分状态；
 * 插件只负责 buildSite／buildHouse 产出 Object3D。
 */
export type ViewerShellPose = {
  position: [number, number, number];
  target: [number, number, number];
};

export type ViewerShellToggles = {
  context?: boolean;
  explode?: boolean;
  roof?: boolean;
};

export type ViewerShellHost = {
  /** 毫米根节点缩放（约定 0.001） */
  readonly mmScale: number;
  setModel(root: unknown): void;
  clearModel(): void;
  setExploded(on: boolean): void;
  frame(pose?: ViewerShellPose): void;
  setToggles(toggles: ViewerShellToggles): void;
};

export type BuiltScene = {
  /** Three.Group 或兼容对象；壳不依赖具体 Three 类型以免强绑版本。 */
  root: unknown;
  frame?: ViewerShellPose;
};
