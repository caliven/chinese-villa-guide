/**
 * 自 villa-3d-src/src/assembly-explosion.ts 精简适配双排：
 * 操作模型一致（进入拆分 → 展开／合拢），装配件按双排分组。
 * 门厅柱／二层飘檐／三层檐口与三开间同口径：独立装配件，展开时向前拉开。
 */
import * as THREE from "three";
import {
  MID_BAY_EAVE_NAME,
  MID_BAY_EAVE_TILES_NAME,
  PORTICO_BEAM_NAME,
  PORTICO_COLUMN_NAMES,
  ROOF_FASCIA_NAME,
} from "./facade-massing.ts";

export const ASSEMBLY_DURATION = 850;

export interface DuplexHouseAssembly {
  group: THREE.Group;
  foundation: THREE.Group;
  levels: THREE.Group[];
  facade: THREE.Group;
  portico: THREE.Group;
  roofSlabs: THREE.Group;
  roofCovers: THREE.Group;
}

export interface AssemblyPart {
  name: string;
  roots: THREE.Object3D[];
  bounds: THREE.Box3;
  offset: THREE.Vector3;
  label?: THREE.Sprite;
  labelRight?: boolean;
}

function visibleSurfaceMeshes(root: THREE.Object3D) {
  const meshes: THREE.Mesh[] = [];
  root.traverseVisible(obj => {
    if (!(obj instanceof THREE.Mesh)) return;
    const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
    if (materials.some(material => material.visible && material.depthTest && material.depthWrite && material.opacity > 0))
      meshes.push(obj);
  });
  return meshes;
}

function assemblyTag(parent: THREE.Object3D, text: string, x: number, y: number, z: number) {
  if (typeof document === "undefined") return undefined;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  const font = '700 72px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.font = font;
  const width = Math.min(1680, Math.max(280, Math.ceil(ctx.measureText(text).width) + 84));
  const height = 128;
  canvas.width = width;
  canvas.height = height;
  ctx.font = font;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#121a24";
  ctx.strokeStyle = "#ffbf3c";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.roundRect(8, 8, width - 16, height - 16, 24);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#ffe566";
  ctx.fillText(text, width / 2, height / 2 + 2);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthTest: false, depthWrite: false }));
  sprite.position.set(x, y, z);
  // 与 villa tag(prominent) 同口径：毫米世界高度约 1220，宽按画布比例。
  const worldH = 1220;
  sprite.scale.set(worldH * (width / height), worldH, 1);
  sprite.center.set(1, 0.5);
  sprite.renderOrder = 12;
  parent.add(sprite);
  return sprite;
}

/** 只计算展示偏移；不改楼层标高与户型几何。 */
export class AssemblyExplosion {
  parts: AssemblyPart[] = [];
  progress = 0;
  private homes = new Map<THREE.Object3D, THREE.Vector3>();
  private localDirections = new Map<THREE.Object3D, THREE.Matrix3>();
  private labels = new THREE.Group();
  private motion?: { from: number; to: number; start: number; duration: number };

  private model: DuplexHouseAssembly;

  constructor(model: DuplexHouseAssembly, floorNames: string[], withLabels = true) {
    this.model = model;
    model.group.updateWorldMatrix(true, true);
    const inverse = model.group.matrixWorld.clone().invert();
    const independent = new Set<THREE.Object3D>();
    model.group.traverse(root => { if (root.userData.assemblyPart) independent.add(root); });

    const add = (name: string, roots: THREE.Object3D[], offset: THREE.Vector3, labelRight = false) => {
      const bounds = new THREE.Box3();
      const labelBounds = new THREE.Box3();
      for (const root of roots) {
        this.homes.set(root, root.position.clone());
        this.localDirections.set(root, new THREE.Matrix3().setFromMatrix4(
          root.parent!.matrixWorld.clone().invert().multiply(model.group.matrixWorld)));
        const visible = root.visible;
        root.visible = true;
        for (const mesh of visibleSurfaceMeshes(root)) {
          let nested = false;
          for (let parent: THREE.Object3D | null = mesh; parent && parent !== root; parent = parent.parent)
            if (independent.has(parent)) { nested = true; break; }
          if (nested) continue;
          if (mesh instanceof THREE.InstancedMesh) mesh.computeBoundingBox();
          else mesh.geometry.computeBoundingBox();
          const box = mesh instanceof THREE.InstancedMesh ? mesh.boundingBox : mesh.geometry.boundingBox;
          if (box) bounds.union(box.clone().applyMatrix4(inverse.clone().multiply(mesh.matrixWorld)));
        }
        root.visible = visible;
        if (root === roots[0]) labelBounds.copy(bounds);
      }
      if (bounds.isEmpty()) return undefined;
      const part: AssemblyPart = { name, roots, bounds, offset, labelRight };
      if (withLabels) {
        const anchor = labelBounds.isEmpty() ? bounds : labelBounds;
        part.label = assemblyTag(this.labels, name, anchor.max.x + 800, anchor.max.y + 450, anchor.min.z - 550);
        if (part.label) part.label.userData.home = part.label.position.clone();
      }
      this.parts.push(part);
      return part;
    };

    let top = -Infinity, lastOffset = 0;
    const foundation = add("地基", [model.foundation], new THREE.Vector3());
    if (foundation) top = foundation.bounds.max.y;
    model.levels.forEach((root, i) => {
      const attachments = i === 0 ? [model.facade] : [];
      const part = add(floorNames[i] ?? `${i + 1}层`, [root, ...attachments], new THREE.Vector3());
      if (!part) return;
      lastOffset = Math.max(0, top + 2400 - part.bounds.min.y);
      part.offset.y = lastOffset;
      top = part.bounds.max.y + lastOffset;
    });

    // 二层飘檐结构／瓦面／三层檐口：嵌在外立面下的独立件，展开时向前拉（同三开间飘檐）。
    const midEave = model.group.getObjectByName(MID_BAY_EAVE_NAME);
    if (midEave) {
      const part = add(MID_BAY_EAVE_NAME, [midEave], new THREE.Vector3(0, lastOffset, -5000));
      if (part) top = Math.max(top, part.bounds.max.y + part.offset.y);
    }
    const midTiles = model.group.getObjectByName(MID_BAY_EAVE_TILES_NAME);
    if (midTiles) {
      const part = add(MID_BAY_EAVE_TILES_NAME, [midTiles], new THREE.Vector3(0, lastOffset, -5000));
      if (part) {
        const below = this.parts.find(p => p.name === MID_BAY_EAVE_NAME);
        if (below) part.offset.y = Math.max(lastOffset,
          below.bounds.max.y + below.offset.y + 700 - part.bounds.min.y);
        top = Math.max(top, part.bounds.max.y + part.offset.y);
      }
    }
    const roofFascia = model.group.getObjectByName(ROOF_FASCIA_NAME);
    if (roofFascia) {
      const part = add(ROOF_FASCIA_NAME, [roofFascia], new THREE.Vector3(0, lastOffset, -5000));
      if (part) {
        const below = this.parts.find(p => p.name === MID_BAY_EAVE_TILES_NAME)
          ?? this.parts.find(p => p.name === MID_BAY_EAVE_NAME);
        if (below) part.offset.y = Math.max(lastOffset,
          below.bounds.max.y + below.offset.y + 900 - part.bounds.min.y);
        top = Math.max(top, part.bounds.max.y + part.offset.y);
      }
    }

    const slabs = add("屋面楼板与檐口", [model.roofSlabs], new THREE.Vector3());
    if (slabs) {
      slabs.offset.y = Math.max(0, top + 2000 - slabs.bounds.min.y);
      top = slabs.bounds.max.y + slabs.offset.y;
    }
    const covers = add("屋面瓦片", [model.roofCovers], new THREE.Vector3());
    if (covers) {
      const below = slabs ? slabs.bounds.max.y + slabs.offset.y : top;
      covers.offset.y = Math.max(slabs?.offset.y ?? 0, below + 2000 - covers.bounds.min.y);
    }

    // 四根门厅柱＋横梁：各自向前拉开（同三开门厅柱廊拆分）。
    for (const name of PORTICO_COLUMN_NAMES) {
      const col = model.group.getObjectByName(name) ?? model.portico?.getObjectByName(name);
      if (col) add(name, [col], new THREE.Vector3(0, 0, -7000));
    }
    const beam = model.group.getObjectByName(PORTICO_BEAM_NAME)
      ?? model.portico?.getObjectByName(PORTICO_BEAM_NAME);
    if (beam) add(PORTICO_BEAM_NAME, [beam], new THREE.Vector3(0, 0, -7000));

    this.labels.name = "拆分构件名称";
    model.group.add(this.labels);
    this.apply(0);
  }

  setExpanded(expanded: boolean, animate: boolean, now: number) {
    this.update(now);
    const to = expanded ? 1 : 0;
    if (!animate || this.progress === to) {
      this.motion = undefined;
      this.apply(to);
    } else if (this.motion?.to !== to && this.progress !== to) {
      this.motion = { from: this.progress, to, start: now, duration: ASSEMBLY_DURATION * Math.abs(to - this.progress) };
    }
  }

  update(now: number) {
    if (!this.motion) return false;
    const { from, to, start, duration } = this.motion;
    const t = Math.min(1, Math.max(0, (now - start) / duration));
    this.apply(THREE.MathUtils.lerp(from, to, t * t * (3 - 2 * t)));
    if (t === 1) this.motion = undefined;
    return true;
  }

  apply(progress = this.progress) {
    this.progress = progress;
    this.restoreHome();
    const owners = new Map(this.parts.flatMap(part => part.roots.map(root => [root, part] as const)));
    for (const part of this.parts) {
      for (const root of part.roots) {
        const delta = part.offset.clone();
        for (let parent = root.parent; parent; parent = parent.parent) {
          const owner = owners.get(parent);
          if (owner) { delta.sub(owner.offset); break; }
        }
        root.position.addScaledVector(delta.applyMatrix3(this.localDirections.get(root)!), progress);
      }
      if (part.label) {
        part.label.position.copy(part.label.userData.home).addScaledVector(part.offset, progress);
        part.label.visible = progress > 0.08 && this.partVisible(part);
      }
    }
    this.labels.visible = progress > 0.08;
  }

  restoreHome() {
    for (const [root, home] of this.homes) root.position.copy(home);
  }

  private partVisible(part: AssemblyPart) {
    return part.roots.some(root => {
      for (let parent: THREE.Object3D | null = root; parent; parent = parent.parent)
        if (!parent.visible) return false;
      return true;
    });
  }

  updateLabels(camera: THREE.Camera, progress = this.progress) {
    this.model.group.updateWorldMatrix(true, false);
    camera.updateWorldMatrix(true, false);
    const world = this.model.group.matrixWorld;
    const inverse = world.clone().invert();
    const visible = this.parts.filter(part => this.partVisible(part));
    if (!visible.length) return;
    const projections = visible.map(part => {
      const box = part.bounds.clone().translate(part.offset.clone().multiplyScalar(progress));
      const points: THREE.Vector3[] = [];
      for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z])
        points.push(new THREE.Vector3(x, y, z).applyMatrix4(world).project(camera));
      return {
        part, box,
        left: Math.min(...points.map(p => p.x)),
        right: Math.max(...points.map(p => p.x)),
        middle: (Math.min(...points.map(p => p.y)) + Math.max(...points.map(p => p.y))) / 2,
      };
    });
    const all = new THREE.Box3();
    for (const item of projections) all.union(item.box);
    const center = all.getCenter(new THREE.Vector3()).applyMatrix4(world);
    const depth = center.clone().project(camera).z;
    const distance = Math.max(1, -center.clone().applyMatrix4(camera.matrixWorldInverse).z);
    const scale = new THREE.Vector3().setFromMatrixScale(world);
    const gap = Math.max(0.025, 1200 * Math.abs(scale.x) * camera.projectionMatrix.elements[0] / distance);
    const left = Math.min(...projections.map(p => p.left)) - gap;
    const right = Math.max(...projections.map(p => p.right)) + gap;
    const screenRight = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion).transformDirection(inverse);
    const screenUp = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion).transformDirection(inverse);
    for (const { part, middle } of projections) {
      const label = part.label;
      if (!label) continue;
      label.center.set(part.labelRight ? 0 : 1, 0.5);
      const position = new THREE.Vector3(part.labelRight ? right : left, middle, depth).unproject(camera).applyMatrix4(inverse);
      label.position.copy(position);
      label.userData.home = position.clone().addScaledVector(part.offset, -progress);
      const frameCorners: THREE.Vector3[] = [];
      for (const x of [-label.center.x, 1 - label.center.x]) for (const y of [-0.5, 0.5])
        frameCorners.push(position.clone().addScaledVector(screenRight, x * label.scale.x)
          .addScaledVector(screenUp, y * label.scale.y).addScaledVector(part.offset, 1 - progress));
      label.userData.frameCorners = frameCorners;
    }
  }

  expandedBounds() {
    const bounds = new THREE.Box3();
    for (const point of this.framingPoints()) bounds.expandByPoint(point);
    return bounds;
  }

  framingPoints() {
    const points: THREE.Vector3[] = [];
    const corners = (box: THREE.Box3) => {
      for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z])
        points.push(new THREE.Vector3(x, y, z));
    };
    for (const part of this.parts) if (this.partVisible(part)) {
      corners(part.bounds.clone().translate(part.offset));
      if (part.label) {
        if (part.label.userData.frameCorners) points.push(...part.label.userData.frameCorners);
        else corners(new THREE.Box3().setFromCenterAndSize(
          part.label.userData.home.clone().add(part.offset),
          new THREE.Vector3(part.label.scale.x, part.label.scale.y, part.label.scale.x)));
      }
    }
    return points;
  }

  dispose() {
    this.restoreHome();
    this.motion = undefined;
    this.labels.removeFromParent();
    this.labels.traverse(object => {
      if (object instanceof THREE.Sprite) {
        object.material.map?.dispose();
        object.material.dispose();
      }
    });
  }
}
