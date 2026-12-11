/**
 * 自 villa-3d-src/src/primitives.ts 精简复制的外观材质。
 * 仅供 duplex 使用；不反向依赖、不修改 villa-3d。
 */
import * as THREE from "three";
import { MM_PER_M } from "./units.ts";

export const palette = {
  wall: 0xe6dfd0,
  trim: 0xf2ebdf,
  stone: 0x777872,
  roof: 0x343d3c,
  dark: 0x273331,
  timber: 0x654c36,
  grass: 0x697951,
  paving: 0xb5b3a5,
  gold: 0xa99670,
};

function seeded(seed: number) {
  return () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

const hasDom = typeof document !== "undefined";

function sandCoat() {
  if (!hasDom) return undefined;
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const ctx = c.getContext("2d")!;
  const rand = seeded(90210);
  ctx.fillStyle = "#e4e0d7";
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 22000; i++) {
    const n = rand();
    const x = rand() * 512;
    const y = rand() * 512;
    const black = n > 0.82;
    const gray = !black && n > 0.62;
    ctx.fillStyle = black
      ? `rgba(69,68,64,${0.12 + n * 0.14})`
      : gray
        ? `rgba(140,138,130,${0.14 + n * 0.18})`
        : `rgba(255,253,248,${0.14 + n * 0.22})`;
    const s = black ? 1.2 : gray ? 1 : 0.8;
    ctx.fillRect(x, y, s, s);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  t.repeat.set(1 / MM_PER_M, 1 / MM_PER_M);
  return t;
}

function courtyardConcreteMap() {
  if (!hasDom) return undefined;
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const pixels = ctx.createImageData(size, size);
  const rand = seeded(83514), cycle = Math.PI * 2 / size;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = x * cycle, v = y * cycle;
    const mottling = Math.sin(u + Math.cos(v)) * 2.8
      + Math.cos(2 * v + Math.sin(2 * u)) * 2.1
      + Math.sin(4 * u - 3 * v) * 1.2;
    const tone = Math.round(174 + mottling + (rand() - 0.5) * 5);
    const index = (y * size + x) * 4;
    pixels.data[index] = tone;
    pixels.data[index + 1] = tone;
    pixels.data[index + 2] = tone - 1;
    pixels.data[index + 3] = 255;
  }
  ctx.putImageData(pixels, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1 / 3200, 1 / 3200);
  texture.anisotropy = 16;
  return texture;
}

function terraceTileMap(kind: "terrace" | "courtyard" = "terrace") {
  if (!hasDom) return undefined;
  const size = 1024, cell = size / 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const outdoor = kind === "courtyard", gap = outdoor ? 1.7 : 1.3;
  const rand = seeded(outdoor ? 76138 : 64271);
  ctx.fillStyle = outdoor ? "#858884" : "#aaa79d";
  ctx.fillRect(0, 0, size, size);
  for (let row = 0; row < 4; row++) for (let col = 0; col < 4; col++) {
    const x = col * cell, y = row * cell, tone = Math.round(rand() * (outdoor ? 10 : 7));
    ctx.fillStyle = outdoor
      ? `rgb(${177 + tone},${179 + tone},${174 + tone})`
      : `rgb(${201 + tone},${198 + tone},${187 + tone})`;
    ctx.fillRect(x + gap, y + gap, cell - gap, cell - gap);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x + gap, y + gap, cell - gap, cell - gap);
    ctx.clip();
    for (let i = 0; i < 10; i++) {
      const cx = x + rand() * cell, cy = y + rand() * cell, radius = 22 + rand() * 95;
      const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      gradient.addColorStop(0, i % 2 ? "rgba(110,111,102,0.055)" : "rgba(251,249,239,0.12)");
      gradient.addColorStop(1, "rgba(200,198,187,0)");
      ctx.fillStyle = gradient;
      ctx.fillRect(x, y, cell, cell);
    }
    for (let i = 0; i < 1800; i++) {
      ctx.fillStyle = rand() > 0.5 ? "rgba(255,253,243,0.10)" : "rgba(85,88,81,0.055)";
      ctx.fillRect(x + rand() * cell, y + rand() * cell, 0.8, 0.8);
    }
    ctx.restore();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1 / 2400, 1 / 2400);
  texture.anisotropy = 16;
  return texture;
}

function surface(kind: "stone" | "grass" | "wall" | "wood") {
  if (!hasDom) return undefined;
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d")!;
  const rand = seeded(7349 + kind.length * 97);
  ctx.fillStyle =
    kind === "grass" ? "#82916a"
      : kind === "wood" ? "#887059"
        : kind === "stone" ? "#a5a598"
          : "#f0ebe0";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 7000; i++) {
    const n = rand(), x = rand() * 256, y = rand() * 256;
    ctx.fillStyle = n > 0.5 ? `rgba(255,255,240,${n * 0.13})` : `rgba(28,37,20,${n * 0.18})`;
    ctx.fillRect(x, y, 1.2, 1.2);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.repeat.set(1 / MM_PER_M, 1 / MM_PER_M);
  return t;
}

export function architecturalGlass(lowE = false) {
  return new THREE.MeshPhysicalMaterial({
    name: lowE ? "Low-E 玻璃" : "普通玻璃",
    color: lowE ? 0xd7ebe4 : 0x668684,
    metalness: lowE ? 0.28 : 0.08,
    roughness: lowE ? 0.05 : 0.16,
    transmission: lowE ? 0.72 : 0.64,
    ior: lowE ? 1.8 : 1.5,
    envMapIntensity: lowE ? 1.5 : 1,
    transparent: false,
    opacity: 1,
    depthWrite: true,
    side: THREE.FrontSide,
  });
}

export function finishLayer(material: THREE.MeshStandardMaterial, layer: number) {
  material.polygonOffset = true;
  material.polygonOffsetFactor = -layer;
  material.polygonOffsetUnits = -layer;
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <logdepthbuf_fragment>",
      `#include <logdepthbuf_fragment>
#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
  gl_FragDepth = max(0.0, gl_FragDepth - ${layer.toFixed(1)} * 0.0000005);
#endif`,
    );
  };
  material.customProgramCacheKey = () => `finish-layer-${layer}`;
  return material;
}

let cached: Mats | null = null;

export function materials(): Mats {
  if (cached) return cached;
  const wallMap = surface("wall");
  const stoneMap = surface("stone");
  const grassMap = surface("grass");
  const woodMap = surface("wood");
  const std = (color: number, map?: THREE.Texture) => {
    const material = new THREE.MeshStandardMaterial({ color, roughness: 0.87 });
    if (map) material.map = map;
    return material;
  };
  const sandMap = sandCoat();
  const lowE = architecturalGlass(true);
  const courtyardConcrete = new THREE.MeshStandardMaterial({
    name: "普通灰色水泥院坪",
    color: hasDom ? 0xffffff : 0xaeaeaa,
    roughness: 0.98,
    metalness: 0,
    envMapIntensity: 0.12,
  });
  const courtyardConcreteTex = courtyardConcreteMap();
  if (courtyardConcreteTex) courtyardConcrete.map = courtyardConcreteTex;
  const courtyardTile = new THREE.MeshStandardMaterial({
    name: "600毫米灰色哑光仿石院坪砖",
    color: hasDom ? 0xffffff : 0xb1b3ae,
    roughness: 0.92,
    metalness: 0,
    envMapIntensity: 0.15,
  });
  const courtyardTileTex = terraceTileMap("courtyard");
  if (courtyardTileTex) courtyardTile.map = courtyardTileTex;
  cached = {
    wall: std(palette.wall, wallMap),
    trim: finishLayer(std(palette.trim), 3),
    stone: finishLayer(std(palette.stone, stoneMap), 2),
    paving: finishLayer(std(palette.paving, wallMap), 1),
    courtyard: finishLayer(courtyardConcrete.clone(), 1),
    neighborCourtyard: finishLayer(courtyardConcrete.clone(), 1),
    courtyardConcrete,
    courtyardTile,
    roof: std(palette.roof),
    villaRoof: new THREE.MeshPhysicalMaterial({
      name: "墨蓝色琉璃瓦",
      color: 0x222b45,
      roughness: 0.38,
      metalness: 0,
      clearcoat: 0.32,
      clearcoatRoughness: 0.32,
      envMapIntensity: 0.7,
    }),
    villaRoofJoint: new THREE.MeshStandardMaterial({ name: "墨蓝釉瓦搭接阴线", color: 0x1c2337, roughness: 0.58 }),
    roofGutter: new THREE.MeshStandardMaterial({
      name: "自然水泥灰天沟",
      color: 0xa6a8a5,
      roughness: 0.96,
      metalness: 0,
      envMapIntensity: 0.12,
    }),
    relief: new THREE.MeshStandardMaterial({ name: "细石雕线饰", color: 0x858477, roughness: 0.82 }),
    dressedStone: new THREE.MeshStandardMaterial({ name: "整块细磨暖灰柱饰石", color: 0x77786f, roughness: 0.7 }),
    carvedStone: new THREE.MeshStandardMaterial({ name: "参考图浅色雕花柱石", color: 0xe8e4db, roughness: 0.77 }),
    carvingDark: new THREE.MeshStandardMaterial({ name: "雕花柱深咖嵌底", color: 0x302a27, roughness: 0.82 }),
    terrace: finishLayer((() => {
      const terraceMat = new THREE.MeshStandardMaterial({
        name: "600毫米浅暖灰仿石露台砖",
        color: hasDom ? 0xffffff : 0xc9c6bb,
        roughness: 0.88,
        metalness: 0,
        envMapIntensity: 0.18,
      });
      const tex = terraceTileMap();
      if (tex) terraceMat.map = tex;
      return terraceMat;
    })(), 4),
    terraceEdge: finishLayer(new THREE.MeshStandardMaterial({ name: "露台暖灰收边石", color: 0x96968b, roughness: 0.84 }), 5),
    dark: std(palette.dark),
    wood: std(palette.timber, woodMap),
    grass: std(palette.grass, grassMap),
    metal: new THREE.MeshStandardMaterial({ color: 0x34403c, metalness: 0.6, roughness: 0.38 }),
    glass: lowE,
    lowE,
    inside: std(0xf5efe2),
    concrete: finishLayer(new THREE.MeshStandardMaterial({
      name: "结构水泥楼板",
      color: 0xa6a8a5,
      roughness: 0.96,
      metalness: 0,
      envMapIntensity: 0.12,
    }), -2),
    floor: finishLayer(std(0xccb995, wallMap), 3),
    bronze: new THREE.MeshStandardMaterial({ color: 0x6e5138, metalness: 0.62, roughness: 0.38 }),
    sand: (() => {
      const sandMat = new THREE.MeshStandardMaterial({
        color: hasDom ? 0xffffff : 0xe4e0d7,
        roughness: 0.94,
      });
      if (sandMap) sandMat.map = sandMap;
      return sandMat;
    })(),
    british: finishLayer((() => {
      const britishMat = new THREE.MeshStandardMaterial({
        name: "英国棕水包砂",
        color: 0x494039,
        roughness: 0.94,
      });
      if (sandMap) britishMat.map = sandMap;
      return britishMat;
    })(), 3),
  };
  return cached;
}

export type Mats = {
  wall: THREE.MeshStandardMaterial;
  trim: THREE.MeshStandardMaterial;
  stone: THREE.MeshStandardMaterial;
  paving: THREE.MeshStandardMaterial;
  courtyard: THREE.MeshStandardMaterial;
  neighborCourtyard: THREE.MeshStandardMaterial;
  courtyardConcrete: THREE.MeshStandardMaterial;
  courtyardTile: THREE.MeshStandardMaterial;
  roof: THREE.MeshStandardMaterial;
  villaRoof: THREE.MeshPhysicalMaterial;
  villaRoofJoint: THREE.MeshStandardMaterial;
  roofGutter: THREE.MeshStandardMaterial;
  relief: THREE.MeshStandardMaterial;
  dressedStone: THREE.MeshStandardMaterial;
  carvedStone: THREE.MeshStandardMaterial;
  carvingDark: THREE.MeshStandardMaterial;
  terrace: THREE.MeshStandardMaterial;
  terraceEdge: THREE.MeshStandardMaterial;
  dark: THREE.MeshStandardMaterial;
  wood: THREE.MeshStandardMaterial;
  grass: THREE.MeshStandardMaterial;
  metal: THREE.MeshStandardMaterial;
  glass: THREE.MeshPhysicalMaterial;
  lowE: THREE.MeshPhysicalMaterial;
  inside: THREE.MeshStandardMaterial;
  concrete: THREE.MeshStandardMaterial;
  floor: THREE.MeshStandardMaterial;
  bronze: THREE.MeshStandardMaterial;
  sand: THREE.MeshStandardMaterial;
  british: THREE.MeshStandardMaterial;
};

/** villa 风格盒体：UV 按毫米面尺寸展开。几何一律 clone，避免图纸 dispose 释放共享 BufferGeometry。 */
const unitBox = new THREE.BoxGeometry(1, 1, 1);
export function appearanceBox(
  parent: THREE.Object3D,
  x: number, y: number, z: number,
  w: number, h: number, d: number,
  material: THREE.Material,
  shadow = true,
) {
  if (w <= 0 || h <= 0 || d <= 0) return undefined;
  const geo = unitBox.clone();
  if ((material as THREE.MeshStandardMaterial).map) {
    const uv = geo.getAttribute("uv"), normals = geo.getAttribute("normal");
    for (let i = 0; i < uv.count; i++) {
      const a = Math.abs(normals.getX(i)) > 0.5 ? d : w;
      const b = Math.abs(normals.getY(i)) > 0.5 ? d : h;
      uv.setXY(i, uv.getX(i) * a, uv.getY(i) * b);
    }
  }
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  const glass = (material as THREE.MeshPhysicalMaterial).transmission > 0;
  m.castShadow = shadow && !glass;
  m.receiveShadow = !glass;
  parent.add(m);
  return m;
}

/** 勒脚贴面相对外墙净空与厚度（mm），对齐 villa foundation。 */
export const PLINTH_WALL_CLEARANCE = 10;
export const PLINTH_VENEER = 18;
