import { offsetFromOldHouseBearing, oldHouseBearing } from "./orientation.ts";

// 测绘来源：原始资料 / 尺寸图 / 古楼别墅-平面尺寸.pdf。长度单位 mm。
export const rearBankAngle = 88;

export const siteFields = {
  houseBearingOffset: { label: "新宅朝向偏移（°）", value: 190 - oldHouseBearing, min: -180, max: 180 },
  westGap: { label: "新宅西侧邻房最小间距", value: 2000, min: 0, max: 8000 },
  houseRearGap: { label: "新宅屋后预留净距", value: 1000, min: 300, max: 6000 },
  plotRearWidth: { label: "宅基地后边宽", value: 28500, min: 6000, max: 60000 },
  plotWestDepth: { label: "宅基地西侧沿墙进深", value: 18430, min: 6000, max: 60000 },
  plotEastDepth: { label: "宅基地东侧进深上限", value: 28862, min: 6000, max: 60000 },
  houseWidth: { label: "老宅面宽", value: 14500, min: 5000, max: 24000 },
  houseDepth: { label: "老宅进深", value: 8230, min: 4000, max: 15000 },
  plotWidth: { label: "测绘范围后边宽", value: 17800, min: 6000, max: 30000 },
  courtEast: { label: "前坪东侧进深", value: 10500, min: 1000, max: 18000 },
  courtWest: { label: "前坪西侧进深", value: 4000, min: 1000, max: 18000 },
  courtStraight: { label: "东侧临路直段", value: 2600, min: 0, max: 7000 },
  rearDepth: { label: "老宅后段进深", value: 6200, min: 500, max: 12000 },
  houseHeight: { label: "老宅高度（估）", value: 6350, min: 2500, max: 12000 },
  rearGap: { label: "东邻后檐至自然坡脚留空", value: 1100, min: 300, max: 5000 },
  // 上排一楼须高于新宅屋脊：默认屋脊约 13060，高处院坪＝临路边台地＋本值。
  rearRise: { label: "高处院坪高差", value: 15000, min: 2800, max: 22000 },
  rearRun: { label: "上排院坝进深调整", value: 4200, min: 1500, max: 10000 },
  rearWallHeight: { label: "坡顶挡墙高度", value: 1650, min: 300, max: 4500 },
  rearWallThickness: { label: "挡墙压顶宽", value: 180, min: 80, max: 500 },
};

export type SiteSettings = Record<keyof typeof siteFields, number>;
export const siteKeys = Object.keys(siteFields) as (keyof SiteSettings)[];
export const plotKeys = ["plotRearWidth", "plotWestDepth", "plotEastDepth"] as const;
export const rearKeys = ["rearGap", "rearRise", "rearRun", "rearWallHeight", "rearWallThickness"] as const;
export const defaultSite = Object.fromEntries(siteKeys.map(key => [key, siteFields[key].value])) as SiteSettings;

export function parseSite(value: unknown): SiteSettings {
  if (value === undefined) return { ...defaultSite };
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("场地尺寸格式无效。");
  const props = value as Record<string, unknown>;
  const site = { ...defaultSite };
  for (const key of siteKeys) {
    if (!Object.hasOwn(props, key)) continue;
    const input = props[key];
    const { label, min, max } = siteFields[key];
    if (typeof input !== "number" || !Number.isSafeInteger(input) || input < min || input > max) {
      const unit = key === "houseBearingOffset" ? "°" : " mm";
      throw new Error(`${label}须为 ${min}–${max}${unit} 的整数。`);
    }
    site[key] = input;
  }
  if (!Object.hasOwn(props, "houseBearingOffset")) {
    if (Object.hasOwn(props, "houseSouthOffset")) {
      const offset = props.houseSouthOffset;
      const { min, max } = siteFields.houseBearingOffset;
      if (typeof offset !== "number" || !Number.isSafeInteger(offset) || offset < min || offset > max) {
        throw new Error(`旧版新宅朝向偏移须为 ${min}–${max}° 的整数。`);
      }
      site.houseBearingOffset = offsetFromOldHouseBearing(180 + offset);
    } else if (Object.hasOwn(props, "houseBearing")) {
      const bearing = props.houseBearing;
      if (typeof bearing !== "number" || !Number.isSafeInteger(bearing) || bearing < 0 || bearing >= 360) {
        throw new Error("旧版新宅罗盘朝向须为 0–359° 的整数。");
      }
      site.houseBearingOffset = offsetFromOldHouseBearing(bearing);
    }
  }
  if (site.plotWidth < site.houseWidth || site.courtStraight >= site.plotWidth) {
    throw new Error("测绘范围后边宽须不小于老宅面宽，并大于东侧直段长度。");
  }
  if (site.courtEast < site.courtWest) throw new Error("前坪东侧进深须不小于西侧进深。");
  if (site.rearWallHeight >= site.rearRise) throw new Error("坡顶挡墙高度须小于高处院坪高差。");
  return site;
}

export function surveyRuns(site: SiteSettings) {
  return {
    east: site.courtEast + site.houseDepth,
    diagonal: Math.round(Math.hypot(site.plotWidth - site.courtStraight, site.courtEast - site.courtWest) / 10) * 10,
  };
}
