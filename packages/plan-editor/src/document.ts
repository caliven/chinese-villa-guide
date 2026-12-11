/** 编辑器中性几何与 DocumentPort——两端 Adapter 负责与项目草稿互转。 */

export type EditorPoint = { x: number; z: number };
export type EditorWallRole = "bearing" | "partition" | "virtual";

export type EditorOpening = {
  id: string;
  at: number;
  width: number;
  bottom?: number;
  height?: number;
  kind: string;
  label?: string;
  hinge?: "start" | "end";
  side?: "in" | "out";
};

export type EditorWall = {
  id: string;
  a: EditorPoint;
  b: EditorPoint;
  role?: EditorWallRole;
  thickness?: number;
  exterior?: boolean;
  editable?: boolean;
  openings?: EditorOpening[];
};

export type EditorRoom = {
  id: string;
  label: string;
  x: number;
  z: number;
  w: number;
  d: number;
  kind?: string;
  outline?: EditorPoint[];
  unit?: string;
};

export type EditorFurniture = {
  id: string;
  kind: string;
  x: number;
  z: number;
  w: number;
  d: number;
  rotation?: number;
  label?: string;
};

export type EditorFloorSnapshot = {
  level: number;
  walls: EditorWall[];
  rooms: EditorRoom[];
  furniture: EditorFurniture[];
};

export type EditorCapabilities = {
  annex: boolean;
  livingVoid: boolean;
  portico: boolean;
  units: boolean;
  exteriorManaged: boolean;
};

export type DocumentPort = {
  getFloor(): number;
  setFloor?(level: number): void;
  capabilities: EditorCapabilities;
  readFloor(level: number): EditorFloorSnapshot;
  /** 用变更后的快照写回项目草稿；返回 false 表示拒绝并应回滚。 */
  writeFloor(snapshot: EditorFloorSnapshot): boolean;
  redraw(): void;
  toast(message: string): void;
  envelope(level: number): { x0: number; x1: number; z0: number; z1: number };
};
