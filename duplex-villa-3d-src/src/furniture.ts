import type { FloorplanFurnitureId } from "./floorplan-catalog.ts";

export interface Furniture {
  kind:
    | "bed"
    | "tv"
    | "sofa"
    | "coffeeTable"
    | "table"
    | "roundTable"
    | "chair"
    | "dressingTable"
    | "cabinet"
    | "wardrobe"
    | "basin"
    | "toilet"
    | "squatToilet"
    | "shower"
    | "counter"
    | "stove"
    | "hob"
    | "sink"
    | "altar"
    | "shrine"
    | "railing"
    | FloorplanFurnitureId;
  x: number;
  z: number;
  w: number;
  d: number;
  rotation?: number;
  label?: string;
  /** 神龛或叠放烘干机最低点距本层完成面的高度，毫米。 */
  mountHeight?: number;
  /** 相对淋浴房局部方向，默认正面（花洒对面）。 */
  showerDoorSide?: "front" | "left" | "right";
  showerShape?: import("./shower-model").ShowerShape;
  showerOpening?: number;
}
