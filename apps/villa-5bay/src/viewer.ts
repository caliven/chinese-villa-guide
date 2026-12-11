import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { AssemblyExplosion, ASSEMBLY_DURATION, type DuplexHouseAssembly } from "./assembly-explosion.ts";
import { eyeHeight, WalkTerrain, walkDirection, walkKeys } from "./floor-walk.ts";
import type { Point } from "./layout.ts";
import { floorNames } from "./layout.ts";
import { oldHouse, siteRotation, toSite, type SiteMode, type SitePose } from "./orientation";

type CameraPose = { position: [number, number, number]; target: [number, number, number]; zoom: number };

const up = new THREE.Vector3(0, 1, 0);
const floorViews = {
  aerial: [10, 15, -18],
  front: [0, 0.2, -34],
  overview: [0, 37, -0.03],
} satisfies Record<string, [number, number, number]>;
export type CameraName = keyof typeof floorViews;
export type FloorCameraName = "orbit" | "top";
export type WalkStart = Point & { y: number; directionX?: number; directionZ?: number };

export interface FloorEditor {
  select: (id: string | null) => void;
  draggable?: (id: string) => boolean;
  move?: (id: string, delta: Point, shift: boolean) => void;
  place?: (point: Point) => void;
}

type PointerOrigin = { pointerId: number; x: number; y: number };
type EditGesture = PointerOrigin & {
  editor: FloorEditor;
  id: string | null;
  place?: FloorEditor["place"];
  start?: THREE.Vector3;
  objects?: { object: THREE.Object3D; position: THREE.Vector3 }[];
  offset?: THREE.Vector3;
};
type Walking = {
  model: THREE.Group;
  terrain: WalkTerrain;
  position: THREE.Vector3;
  target: THREE.Vector3;
  fov: number;
  onExit?: () => void;
};

function disposeGeometry(model: THREE.Group) {
  const geometries = new Set<THREE.BufferGeometry>();
  model.traverse(object => {
    if (object instanceof THREE.Mesh || object instanceof THREE.Line) geometries.add(object.geometry);
    if (object instanceof THREE.Sprite && object.userData.sceneLabel) {
      object.material.map?.dispose();
      object.material.dispose();
    }
  });
  geometries.forEach(geometry => geometry.dispose());
}

export class VillaViewer {
  private renderer = new THREE.WebGLRenderer({ antialias: true });
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(38, 1, 0.05, 280);
  private controls = new OrbitControls(this.camera, this.renderer.domElement);
  private mmRoot = new THREE.Group();
  private model: THREE.Group | null = null;
  private sun = new THREE.DirectionalLight(0xffefd7, 3);
  private ambient = new THREE.HemisphereLight(0xf7fbff, 0x9b8d73, 2.1);
  private lamps = new THREE.Group();
  private lampPositions: THREE.Vector3[] = [];
  private night = false;
  private view: CameraName = "aerial";
  private focus = new THREE.Vector3();
  private floorPlane = new THREE.Plane(up);
  private editor: FloorEditor | null = null;
  private ray = new THREE.Raycaster();
  private selection: string | null = null;
  private selectionBox = new THREE.Box3Helper(new THREE.Box3(), 0xba6038);
  private gesture: EditGesture | null = null;
  private walk: Walking | null = null;
  private walkLook: PointerOrigin | null = null;
  private walkPressed = new Set<string>();
  private walkFrame = 0;
  private walkTime = 0;
  private siteMode: SiteMode = "proposed";
  private siteFront = new THREE.Vector3(0, 7, 3.5);
  private siteFrontBearing = 0;
  private screenNorth = new THREE.Vector3();
  private assembly?: AssemblyExplosion;
  private assemblyHomeCamera?: CameraPose;
  private assemblyCameraMotion?: { from: CameraPose; to: CameraPose; start: number };
  private assemblyFrame = 0;
  private assemblyMode = false;
  private assemblyExploded = false;
  private contextRoot: THREE.Object3D | null = null;

  constructor(private host: HTMLElement, private cutaway = false, private onCompass?: (angle: number) => void) {
    this.scene.background = new THREE.Color(cutaway ? 0xf0ece4 : 0xdce5df);
    this.mmRoot.scale.setScalar(0.001);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = !cutaway;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.renderer.domElement.setAttribute("role", "img");
    this.renderer.domElement.setAttribute("aria-label", cutaway ? "三维户型剖看" : "五开间别墅场地三维模型");
    this.controls.minDistance = cutaway ? 3 : 8;
    this.controls.maxDistance = 185;
    this.controls.maxPolarAngle = Math.PI / 2;
    const sun = this.sun;
    sun.position.set(-17, 33, -24);
    if (!cutaway) sun.position.applyAxisAngle(up, siteRotation);
    sun.castShadow = true;
    sun.shadow.camera.left = -31;
    sun.shadow.camera.right = 31;
    sun.shadow.camera.top = 32;
    sun.shadow.camera.bottom = -32;
    sun.shadow.camera.far = 95;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.normalBias = 0.026;
    this.scene.add(this.ambient, sun, this.mmRoot);
    host.append(this.renderer.domElement);
    if (cutaway) this.bindFloorControls();
    this.controls.addEventListener("change", () => this.render());
    new ResizeObserver(() => this.resize()).observe(host);
    this.resize();
    this.setCamera("aerial");
  }

  setModel(model: THREE.Group) {
    if (this.model === model) return;
    this.cancelEdit();
    // 保留模式标志，等主流程 setAssemblyState 用新房屋分组重建爆炸器。
    const keepMode = this.assemblyMode;
    const keepExploded = this.assemblyExploded;
    this.clearAssembly(false);
    this.assemblyMode = keepMode;
    this.assemblyExploded = keepExploded;
    if (this.model) {
      this.mmRoot.remove(this.model);
      disposeGeometry(this.model);
    }
    this.model = model;
    if (this.walk) model.visible = false;
    this.mmRoot.add(model);
    this.contextRoot = model.getObjectByName("航拍场地关系示意") ?? null;
    this.renderer.shadowMap.needsUpdate = true;
    this.updateSelection();
    if (!this.walk && this.night) this.updateLamps();
    this.render();
  }

  /** 与 villa 一致：拆分模式／展开合拢。仅场地模型（非剖看）可用。 */
  setAssemblyState(next: { mode?: boolean; exploded?: boolean }, animate = true) {
    if (this.cutaway) return;
    const wasMode = this.assemblyMode;
    const wasExploded = this.assemblyExploded;
    if (next.mode !== undefined) this.assemblyMode = next.mode;
    if (next.exploded !== undefined) this.assemblyExploded = next.exploded;
    if (this.assemblyExploded) this.assemblyMode = true;
    if (this.siteMode === "existing") {
      this.assemblyMode = false;
      this.assemblyExploded = false;
    }

    const house = this.model?.getObjectByName("新宅主体") as THREE.Group | undefined;
    const data = house?.userData.assembly as DuplexHouseAssembly | undefined;
    if (!this.assemblyMode || !data) {
      this.clearAssembly(true);
      if (this.assemblyHomeCamera && wasMode) this.restoreCameraPose(this.assemblyHomeCamera);
      this.assemblyHomeCamera = undefined;
      this.applyAssemblyVisibility();
      this.render();
      return;
    }

    if (!this.assembly) {
      this.assembly = new AssemblyExplosion(data, [...floorNames]);
      if (wasExploded) this.assembly.apply(1);
    }

    const now = performance.now();
    const preferMotion = animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.assembly.setExpanded(this.assemblyExploded, preferMotion, now);
    this.assembly.apply();
    this.applyAssemblyVisibility();

    if (this.assemblyMode !== wasMode) {
      const from = this.cameraPose();
      if (this.assemblyMode) {
        this.assemblyHomeCamera ??= from;
        this.fitAssemblyCamera();
        const to = this.cameraPose();
        this.restoreCameraPose(preferMotion ? from : to);
        this.assemblyCameraMotion = preferMotion ? { from, to, start: now } : undefined;
      } else {
        const to = this.assemblyHomeCamera ?? from;
        this.restoreCameraPose(preferMotion ? from : to);
        this.assemblyCameraMotion = preferMotion ? { from, to, start: now } : undefined;
        if (!preferMotion) this.assemblyHomeCamera = undefined;
      }
    } else if (this.assemblyExploded !== wasExploded) {
      this.assemblyCameraMotion = undefined;
    }
    this.startAssemblyLoop();
    this.render();
  }

  getAssemblyState() {
    return { mode: this.assemblyMode, exploded: this.assemblyExploded };
  }

  frameFloor(centerX: number, depth: number, y = 0) {
    this.focus.set(-centerX * 0.001, y * 0.001, depth * 0.0005);
    this.floorPlane.constant = -this.focus.y;
    if (this.walk) return;
    this.setCamera();
  }

  setFloorCamera(mode: FloorCameraName) {
    this.stopWalk();
    this.setCamera(mode === "top" ? "overview" : "aerial");
  }

  setNight(on: boolean) {
    if (!this.cutaway || this.night === on) return;
    this.night = on;
    this.scene.background = new THREE.Color(on ? 0x1a2334 : 0xf0ece4);
    this.sun.intensity = on ? 0.12 : 3;
    this.ambient.intensity = on ? 0.45 : 2.1;
    this.ambient.color.setHex(on ? 0x8b9fc4 : 0xf7fbff);
    this.ambient.groundColor.setHex(on ? 0x282331 : 0x9b8d73);
    this.updateLamps();
    this.render();
  }

  saveImage(filename = "五开间别墅-三维户型.png") {
    return new Promise<boolean>(resolve => {
      if (!this.host.clientWidth || !this.host.clientHeight) { resolve(false); return; }
      this.render();
      this.renderer.domElement.toBlob(blob => {
        if (!blob) { resolve(false); return; }
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = filename;
        document.body.append(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        resolve(true);
      }, "image/png");
    });
  }

  setFloorEditor(editor: FloorEditor | null) {
    this.cancelEdit();
    this.editor = editor;
    this.render();
  }

  setSelection(id: string | null) {
    this.selection = id;
    this.updateSelection();
    this.render();
  }

  floorPoint(clientX: number, clientY: number): Point | null {
    const point = this.getRay({ clientX, clientY })?.ray.intersectPlane(this.floorPlane, new THREE.Vector3());
    return point ? { x: Math.round(-point.x * 1000), z: Math.round(point.z * 1000) } : null;
  }

  focusSelection() {
    const box = this.selectionBox.box;
    if (box.isEmpty()) return;
    const center = box.getCenter(new THREE.Vector3());
    const distance = Math.max(3, box.getSize(new THREE.Vector3()).length() * 2);
    const direction = this.camera.position.clone().sub(this.controls.target).normalize();
    this.controls.target.copy(center);
    this.camera.position.copy(center).addScaledVector(direction, distance);
    this.controls.update();
    this.render();
  }

  isWalking() { return this.walk !== null; }

  startWalk(model: THREE.Group, start: WalkStart, onExit?: () => void) {
    this.stopWalk();
    this.mmRoot.add(model);
    const terrain = new WalkTerrain(model);
    const foot = model.localToWorld(new THREE.Vector3(start.x, start.y, start.z));
    const height = terrain.supportHeight(foot);
    if (height === undefined) {
      this.mmRoot.remove(model);
      disposeGeometry(model);
      return false;
    }
    this.cancelEdit();
    if (this.model) this.model.visible = false;
    this.walk = {
      model, terrain, onExit, position: this.camera.position.clone(),
      target: this.controls.target.clone(), fov: this.camera.fov,
    };
    this.renderer.shadowMap.needsUpdate = true;
    this.controls.enabled = false;
    this.camera.fov = 65;
    this.camera.updateProjectionMatrix();
    this.camera.position.set(foot.x, height + eyeHeight, foot.z);
    const direction = new THREE.Vector3(start.directionX ?? 0, 0, start.directionZ ?? 1);
    if (!direction.lengthSq()) direction.z = 1;
    direction.transformDirection(model.matrixWorld);
    this.camera.lookAt(this.camera.position.clone().add(direction));
    const canvas = this.renderer.domElement;
    canvas.focus({ preventScroll: true });
    canvas.style.cursor = "grab";
    this.updateSelection();
    this.updateLamps();
    this.render();
    return true;
  }

  stopWalk() {
    const walk = this.walk;
    if (!walk) return;
    this.walk = null;
    this.stopLook();
    this.walkPressed.clear();
    cancelAnimationFrame(this.walkFrame);
    this.walkFrame = 0;
    this.mmRoot.remove(walk.model);
    disposeGeometry(walk.model);
    if (this.model) this.model.visible = true;
    this.renderer.shadowMap.needsUpdate = true;
    this.controls.enabled = true;
    this.camera.fov = walk.fov;
    this.camera.updateProjectionMatrix();
    this.camera.position.copy(walk.position);
    this.controls.target.copy(walk.target);
    this.controls.update();
    this.updateSelection();
    this.updateLamps();
    this.render();
    walk.onExit?.();
  }

  frameSite(mode: SiteMode, pose: SitePose, oldDepth: number, oldHeight: number) {
    const existing = mode === "existing";
    const point = existing ? toSite(oldHouse, 0, 3500 - oldDepth / 2) : toSite(pose, 0, 3500);
    const target = new THREE.Vector3(-point.x / 1000, existing ? 1.82 + oldHeight / 2000 : 7, point.z / 1000);
    const bearing = (existing ? oldHouse.yaw : pose.yaw) - siteRotation;
    if (mode === this.siteMode && this.siteFront.equals(target) && this.siteFrontBearing === bearing) return;
    this.siteMode = mode;
    this.siteFront.copy(target);
    this.siteFrontBearing = bearing;
    if (this.view === "front") this.setCamera();
  }

  setCamera(view = this.view) {
    this.view = view;
    const target = this.controls.target;
    const offset = this.camera.position;
    const scale = Math.max(1, 1.35 / this.camera.aspect);
    const front = !this.cutaway && view === "front";
    // 正立面从河侧邻房前方取景，窄窗口用视野补偿，避免相机后退到邻房背后。
    this.camera.fov = front ? THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(29)) * scale)) : 38;
    this.camera.updateProjectionMatrix();
    if (this.cutaway) {
      target.copy(this.focus);
      offset.set(...floorViews[view]).multiplyScalar(scale);
      this.fitCutaway(offset, target);
    } else if (front) {
      const bearing = this.siteFrontBearing;
      target.copy(this.siteFront).applyAxisAngle(up, siteRotation);
      offset.set(20 * Math.sin(bearing), this.siteMode === "existing" ? 2.4 : 8, -20 * Math.cos(bearing));
    } else {
      target.set(0, 3, view === "overview" ? 9 : 3.5).applyAxisAngle(up, siteRotation);
      if (view === "overview") offset.set(0, 137, 0.04);
      else offset.set(29, 33, -46).applyAxisAngle(up, siteRotation);
    }
    offset.multiplyScalar(front || this.cutaway ? 1 : scale).add(target);
    this.controls.update();
    this.render();
  }

  private fitCutaway(offset: THREE.Vector3, target: THREE.Vector3) {
    if (!this.model) return;
    const bounds = new THREE.Box3().setFromObject(this.model);
    if (bounds.isEmpty()) return;
    target.y = (bounds.min.y + bounds.max.y) / 2;
    const back = offset.clone().normalize();
    const right = new THREE.Vector3().crossVectors(up, back).normalize();
    const cameraUp = new THREE.Vector3().crossVectors(back, right);
    const vertical = 0.83 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    const horizontal = vertical * this.camera.aspect;
    const corner = new THREE.Vector3();
    let distance = 0;
    for (const x of [bounds.min.x, bounds.max.x]) {
      for (const y of [bounds.min.y, bounds.max.y]) {
        for (const z of [bounds.min.z, bounds.max.z]) {
          corner.set(x, y, z).sub(target);
          const projected = Math.max(Math.abs(corner.dot(right)) / horizontal, Math.abs(corner.dot(cameraUp)) / vertical);
          distance = Math.max(distance, corner.dot(back) + projected);
        }
      }
    }
    offset.copy(back).multiplyScalar(distance + 0.35);
  }

  private bindFloorControls() {
    const canvas = this.renderer.domElement;
    canvas.tabIndex = 0;
    this.lamps.visible = this.selectionBox.visible = false;
    (this.selectionBox.material as THREE.LineBasicMaterial).depthTest = false;
    this.selectionBox.renderOrder = 10;
    this.scene.add(this.lamps, this.selectionBox);
    canvas.addEventListener("pointerdown", event => this.pointerDown(event), { capture: true });
    canvas.addEventListener("pointermove", event => this.pointerMove(event));
    canvas.addEventListener("pointerup", event => this.pointerUp(event), { capture: true });
    for (const type of ["pointercancel", "lostpointercapture"] as const) {
      canvas.addEventListener(type, event => {
        if (this.walkLook?.pointerId === event.pointerId) this.stopLook();
        if (this.gesture?.pointerId === event.pointerId) {
          this.cancelEdit();
          this.render();
        }
      });
    }
    window.addEventListener("keydown", event => this.handleWalkKey(event), { capture: true });
    window.addEventListener("keyup", event => this.walkPressed.delete(event.code));
    window.addEventListener("blur", () => {
      this.walkPressed.clear();
      this.stopLook();
      this.cancelEdit();
      this.render();
    });
  }

  private getRay(event: Pick<PointerEvent, "clientX" | "clientY">) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const y = 1 - ((event.clientY - rect.top) / rect.height) * 2;
    this.camera.updateMatrixWorld();
    this.ray.setFromCamera(new THREE.Vector2(x, y), this.camera);
    return this.ray;
  }

  private editIdAt(ray: THREE.Raycaster) {
    if (!this.model) return null;
    this.model.updateWorldMatrix(true, true);
    const meshes: THREE.Mesh[] = [];
    this.model.traverseVisible(object => { if (object instanceof THREE.Mesh) meshes.push(object); });
    for (const { object } of ray.intersectObjects(meshes, false)) {
      let current: THREE.Object3D | null = object;
      while (current) {
        if (current.userData.nonEditable === true) break;
        const id = current.userData.editId;
        if (typeof id === "string") return id;
        current = current.parent;
      }
    }
    return null;
  }

  private selectionObjects(id: string) {
    const matches: THREE.Object3D[] = [];
    const visit = (object: THREE.Object3D) => {
      if (!object.visible || object.userData.nonEditable === true) return;
      if (object.userData.editId === id) matches.push(object);
      else object.children.forEach(visit);
    };
    if (this.model) visit(this.model);
    return matches;
  }

  private updateSelection(id = this.selection) {
    const box = this.selectionBox.box.makeEmpty();
    if (!this.walk && id) {
      for (const object of this.selectionObjects(id)) box.expandByObject(object);
    }
    this.selectionBox.visible = !box.isEmpty();
  }

  private pointerDown(event: PointerEvent) {
    if (event.button !== 0 || !event.isPrimary) return;
    const origin = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
    const canvas = this.renderer.domElement;
    if (this.walk) {
      this.walkLook = origin;
      canvas.setPointerCapture(event.pointerId);
      canvas.style.cursor = "grabbing";
      return;
    }
    if (!this.editor) return;
    const ray = this.getRay(event);
    if (!ray) return;
    const id = this.editor.place ? null : this.editIdAt(ray);
    const gesture: EditGesture = { ...origin, id, editor: this.editor, place: this.editor.place };
    if (id && this.editor.move && this.editor.draggable?.(id)) {
      const start = ray.ray.intersectPlane(this.floorPlane, new THREE.Vector3());
      if (start) {
        gesture.start = start;
        gesture.objects = this.selectionObjects(id).map(object => ({ object, position: object.position.clone() }));
      }
    }
    this.gesture = gesture;
    if (gesture.place || gesture.objects) {
      event.stopImmediatePropagation();
      canvas.setPointerCapture(event.pointerId);
    }
  }

  private pointerMove(event: PointerEvent) {
    if (this.walkLook?.pointerId === event.pointerId) {
      const { x, y } = this.walkLook;
      const look = new THREE.Euler().setFromQuaternion(this.camera.quaternion, "YXZ");
      look.y -= (event.clientX - x) * 0.003;
      look.x = THREE.MathUtils.clamp(look.x - (event.clientY - y) * 0.003, -1.5, 1.5);
      this.camera.quaternion.setFromEuler(look);
      this.walkLook.x = event.clientX;
      this.walkLook.y = event.clientY;
      this.render();
      return;
    }
    const gesture = this.gesture;
    if (gesture?.pointerId !== event.pointerId || !gesture.start || !gesture.objects) return;
    if (!gesture.offset && Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) < 4) return;
    const end = this.getRay(event)?.ray.intersectPlane(this.floorPlane, new THREE.Vector3());
    if (!end) return;
    gesture.offset = end.clone().sub(gesture.start);
    for (const { object, position } of gesture.objects) {
      if (!object.parent) continue;
      const parentOffset = object.parent.worldToLocal(end.clone()).sub(object.parent.worldToLocal(gesture.start.clone()));
      object.position.copy(position).add(parentOffset);
    }
    this.renderer.domElement.style.cursor = "grabbing";
    this.renderer.shadowMap.needsUpdate = true;
    this.updateSelection(gesture.id);
    this.render();
  }

  private pointerUp(event: PointerEvent) {
    if (this.walkLook?.pointerId === event.pointerId) {
      this.stopLook();
      return;
    }
    const gesture = this.gesture;
    if (gesture?.pointerId !== event.pointerId) return;
    const distance = Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y);
    if (gesture.objects && distance >= 4) this.pointerMove(event);
    this.cancelEdit();
    if (gesture.offset && gesture.id && this.model) {
      const offset = this.model.worldToLocal(gesture.offset.clone()).sub(this.model.worldToLocal(new THREE.Vector3()));
      const delta = { x: Math.round(offset.x), z: Math.round(offset.z) };
      if (delta.x || delta.z) gesture.editor.move?.(gesture.id, delta, event.shiftKey);
    } else if (distance < 4) {
      if (gesture.place && this.model) {
        const point = this.getRay(event)?.ray.intersectPlane(this.floorPlane, new THREE.Vector3());
        if (point) {
          this.model.worldToLocal(point);
          gesture.place({ x: Math.round(point.x), z: Math.round(point.z) });
        }
      } else gesture.editor.select(gesture.id);
    }
    this.render();
  }

  private releasePointer(pointerId: number) {
    const canvas = this.renderer.domElement;
    if (canvas.hasPointerCapture(pointerId)) canvas.releasePointerCapture(pointerId);
  }

  private cancelEdit() {
    const gesture = this.gesture;
    if (!gesture) return;
    this.gesture = null;
    for (const { object, position } of gesture.objects ?? []) object.position.copy(position);
    if (gesture.offset) this.renderer.shadowMap.needsUpdate = true;
    if (gesture.place || gesture.objects) this.releasePointer(gesture.pointerId);
    this.renderer.domElement.style.cursor = "";
    this.updateSelection();
  }

  private stopLook() {
    const look = this.walkLook;
    this.walkLook = null;
    if (look) this.releasePointer(look.pointerId);
    this.renderer.domElement.style.cursor = this.walk ? "grab" : "";
  }

  private handleWalkKey(event: KeyboardEvent) {
    if (!this.walk || !this.host.clientHeight) return;
    if (event.code === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      this.stopWalk();
      return;
    }
    const target = event.target;
    if (target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
    if (event.altKey || event.ctrlKey || event.metaKey || !walkKeys.has(event.code)) return;
    event.preventDefault();
    event.stopPropagation();
    this.walkPressed.add(event.code);
    if (this.walkFrame) return;
    this.walkTime = performance.now();
    this.walkFrame = requestAnimationFrame(time => this.advanceWalk(time));
  }

  private advanceWalk(time: number) {
    this.walkFrame = 0;
    if (!this.walk || !this.walkPressed.size || document.hidden || !this.host.clientHeight) {
      this.walkPressed.clear();
      return;
    }
    const elapsed = THREE.MathUtils.clamp((time - this.walkTime) / 1000, 0, 0.05);
    this.walkTime = time;
    const direction = walkDirection(this.camera, this.walkPressed);
    if (direction.lengthSq()) {
      const fast = this.walkPressed.has("ShiftLeft") || this.walkPressed.has("ShiftRight");
      this.walk.terrain.advance(this.camera.position, direction.multiplyScalar(elapsed * (fast ? 2.65 : 1.45)));
      this.render();
    }
    this.walkFrame = requestAnimationFrame(next => this.advanceWalk(next));
  }

  private updateLamps() {
    this.lamps.clear();
    this.lampPositions = [];
    this.lamps.visible = this.night;
    const model = this.walk?.model ?? this.model;
    if (!this.night || !model) return;
    model.traverseVisible(object => {
      if (object.userData.floorLight !== true) return;
      const position = object.getWorldPosition(new THREE.Vector3());
      if (this.lampPositions.every(other => other.distanceToSquared(position) > 0.36)) this.lampPositions.push(position);
    });
    const count = Math.min(this.lampPositions.length, this.walk ? 10 : 24);
    for (let index = 0; index < count; index++) {
      const light = new THREE.PointLight(0xffd4a1, this.walk ? 17 : 24, 5.8, 2);
      light.position.copy(this.lampPositions[Math.floor(index * this.lampPositions.length / count)]);
      this.lamps.add(light);
    }
  }

  private cameraPose(): CameraPose {
    return {
      position: this.camera.position.toArray() as [number, number, number],
      target: this.controls.target.toArray() as [number, number, number],
      zoom: this.camera.zoom,
    };
  }

  private restoreCameraPose(pose: CameraPose) {
    const damping = this.controls.enableDamping;
    this.controls.enableDamping = false;
    this.camera.position.fromArray(pose.position);
    this.camera.zoom = pose.zoom;
    this.camera.updateProjectionMatrix();
    this.controls.target.fromArray(pose.target);
    this.controls.update();
    this.controls.enableDamping = damping;
  }

  private applyAssemblyVisibility() {
    if (this.contextRoot) this.contextRoot.visible = !this.assemblyMode;
    if (this.sun) {
      const wantShadow = !this.assemblyMode;
      if (this.sun.castShadow !== wantShadow) {
        this.sun.castShadow = wantShadow;
        this.renderer.shadowMap.needsUpdate = true;
      }
    }
  }

  private fitAssemblyCamera(direction = new THREE.Vector3(0.7, 0.65, -1).normalize()) {
    if (!this.assembly) return;
    this.mmRoot.updateMatrixWorld(true);
    const bounds = this.assembly.expandedBounds().applyMatrix4(this.mmRoot.matrixWorld);
    if (bounds.isEmpty()) return;
    const center = bounds.getCenter(new THREE.Vector3());
    const size = bounds.getSize(new THREE.Vector3());
    const radius = Math.max(size.x, size.y, size.z) * 0.55;
    const distance = Math.max(18, radius / Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)));
    this.controls.target.copy(center);
    this.camera.position.copy(center).addScaledVector(direction, distance);
    this.controls.update();
    for (let attempt = 0; attempt < 4; attempt++) {
      this.camera.updateMatrixWorld(true);
      this.assembly.updateLabels(this.camera, 1);
      const points = this.assembly.framingPoints().map(point => point.clone().applyMatrix4(this.mmRoot.matrixWorld));
      if (!points.length) break;
      const projected = points.map(point => point.clone().project(this.camera));
      const left = Math.min(...projected.map(p => p.x)), right = Math.max(...projected.map(p => p.x));
      const bottom = Math.min(...projected.map(p => p.y)), top = Math.max(...projected.map(p => p.y));
      const dist = this.camera.position.distanceTo(this.controls.target);
      const halfHeight = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) * dist;
      const shift = new THREE.Vector3(1, 0, 0).applyQuaternion(this.camera.quaternion)
        .multiplyScalar((left + right) / 2 * halfHeight * this.camera.aspect)
        .addScaledVector(new THREE.Vector3(0, 1, 0).applyQuaternion(this.camera.quaternion), (bottom + top) / 2 * halfHeight);
      this.controls.target.add(shift);
      this.camera.position.add(shift).sub(this.controls.target)
        .multiplyScalar(Math.max((right - left) / 1.68, (top - bottom) / 1.42) * 1.02)
        .add(this.controls.target);
      this.controls.update();
    }
    this.assembly.updateLabels(this.camera);
  }

  private startAssemblyLoop() {
    if (this.assemblyFrame || this.cutaway) return;
    const tick = (time: number) => {
      this.assemblyFrame = 0;
      let busy = false;
      if (this.assembly?.update(time)) busy = true;
      if (this.assemblyCameraMotion) {
        const { from, to, start } = this.assemblyCameraMotion;
        const t = Math.min(1, Math.max(0, (time - start) / ASSEMBLY_DURATION));
        const ease = t * t * (3 - 2 * t);
        this.camera.position.fromArray(from.position.map((v, i) => THREE.MathUtils.lerp(v, to.position[i], ease)) as [number, number, number]);
        this.controls.target.fromArray(from.target.map((v, i) => THREE.MathUtils.lerp(v, to.target[i], ease)) as [number, number, number]);
        this.camera.zoom = THREE.MathUtils.lerp(from.zoom, to.zoom, ease);
        this.camera.updateProjectionMatrix();
        this.controls.update();
        if (t === 1) {
          this.assemblyCameraMotion = undefined;
          if (!this.assemblyMode) this.assemblyHomeCamera = undefined;
        } else busy = true;
      }
      if (this.assembly && this.assembly.progress > 0.08) this.assembly.updateLabels(this.camera);
      if (!this.assemblyMode && this.assembly?.progress === 0 && !this.assemblyCameraMotion) this.assemblyHomeCamera = undefined;
      this.render();
      if (busy || this.assemblyCameraMotion || (this.assembly && this.assembly.progress > 0 && this.assembly.progress < 1)) {
        this.assemblyFrame = requestAnimationFrame(tick);
      }
    };
    this.assemblyFrame = requestAnimationFrame(tick);
  }

  private clearAssembly(disposeParts: boolean) {
    if (this.assemblyFrame) {
      cancelAnimationFrame(this.assemblyFrame);
      this.assemblyFrame = 0;
    }
    if (disposeParts) {
      this.assembly?.dispose();
      this.assembly = undefined;
      this.assemblyMode = false;
      this.assemblyExploded = false;
    } else {
      this.assembly?.dispose();
      this.assembly = undefined;
    }
    this.assemblyCameraMotion = undefined;
    this.applyAssemblyVisibility();
  }

  private resize() {
    const { clientWidth: width, clientHeight: height } = this.host;
    if (!width || !height) return;
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    requestAnimationFrame(() => this.render());
  }

  private render() {
    if (!this.host.clientHeight) return;
    if (this.walk && this.night && this.lamps.children.length) {
      const eye = this.camera.position;
      this.lampPositions.sort((a, b) => a.distanceToSquared(eye) - b.distanceToSquared(eye));
      this.lamps.children.forEach((lamp, index) => lamp.position.copy(this.lampPositions[index]));
    }
    this.renderer.render(this.scene, this.camera);
    if (this.onCompass) {
      const north = this.screenNorth.set(0, 0, -1).transformDirection(this.camera.matrixWorldInverse);
      this.onCompass(THREE.MathUtils.radToDeg(Math.atan2(north.x, north.y)));
    }
  }
}
