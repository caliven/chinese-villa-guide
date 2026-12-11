import type { Point } from "./layout.ts";

export const oldHouseBearing = 165;
export const oldHouseDirection = "壬山丙向";
export type SiteMode = "existing" | "proposed";
const radians = (degrees: number) => degrees * Math.PI / 180;
export const bearingFromOldHouseOffset = (offset: number) => (oldHouseBearing + offset + 360) % 360;
export const offsetFromOldHouseBearing = (bearing: number) => (bearing - oldHouseBearing + 540) % 360 - 180;
export const formatBearingOffset = (offset: number) => `${offset > 0 ? "+" : ""}${offset}°`;

export const oldHouse = { x: -5850, z: 7290, yaw: -0.37 };
// 航拍布局保留老宅原轴线。场地镜像后，正立面方位按罗盘北顺时针计算。
export const siteRotation = oldHouse.yaw - radians(oldHouseBearing);
export const yawForBearing = (bearing: number) => radians(bearing) + siteRotation;
export const east = { x: -Math.cos(siteRotation), z: Math.sin(siteRotation) };
export const north = { x: -east.z, z: east.x };
export const eastCoordinate = ({ x, z }: Point) => x * east.x + z * east.z;
export type SitePose = Point & { yaw: number };

export function toSite(pose: SitePose, x: number, z: number): Point {
  const c = Math.cos(pose.yaw), s = Math.sin(pose.yaw);
  return { x: pose.x + c * x + s * z, z: pose.z - s * x + c * z };
}
