import * as THREE from "three";

export const eyeHeight = 1.6;
const bodyRadius = 0.22;
const maxStep = 0.32;
const treadSeam = 0.008;
const down = new THREE.Vector3(0, -1, 0);

export const walkKeys = new Set([
  "KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowLeft", "ArrowDown", "ArrowRight", "ShiftLeft", "ShiftRight",
]);

export function walkDirection(camera: THREE.Camera, keys: ReadonlySet<string>) {
  const forward = camera.getWorldDirection(new THREE.Vector3());
  forward.y = 0;
  forward.normalize();
  const right = new THREE.Vector3(-forward.z, 0, forward.x);
  const direction = new THREE.Vector3();
  if (keys.has("KeyW") || keys.has("ArrowUp")) direction.add(forward);
  if (keys.has("KeyS") || keys.has("ArrowDown")) direction.sub(forward);
  if (keys.has("KeyD") || keys.has("ArrowRight")) direction.add(right);
  if (keys.has("KeyA") || keys.has("ArrowLeft")) direction.sub(right);
  return direction.normalize();
}

export class WalkTerrain {
  private ray = new THREE.Raycaster();
  private surfaces: THREE.Mesh[] = [];
  private obstacles: THREE.Mesh[] = [];

  constructor(model: THREE.Object3D) {
    model.updateWorldMatrix(true, true);
    model.traverseVisible(object => {
      if (!(object instanceof THREE.Mesh)) return;
      if (object.userData.walkSurface === true) this.surfaces.push(object);
      if (object.userData.walkObstacle === true) this.obstacles.push(object);
    });
  }

  supportHeight(foot: THREE.Vector3) {
    const origin = foot.clone();
    origin.y += maxStep;
    this.ray.set(origin, down);
    this.ray.far = maxStep * 2;
    return this.ray.intersectObjects(this.surfaces, false).find(hit => {
      return hit.face && hit.face.normal.clone().transformDirection(hit.object.matrixWorld).y > 0.7;
    })?.point.y;
  }

  advance(eye: THREE.Vector3, displacement: THREE.Vector3) {
    const substeps = Math.ceil(Math.hypot(displacement.x, displacement.z) / 0.09);
    for (let i = 0; i < substeps; i++) {
      this.advanceAxis(eye, "x", displacement.x / substeps);
      this.advanceAxis(eye, "z", displacement.z / substeps);
    }
  }

  private advanceAxis(eye: THREE.Vector3, axis: "x" | "z", distance: number) {
    if (Math.abs(distance) < 1e-7) return;
    const foot = eye.clone().addScaledVector(down, eyeHeight);
    const direction = Math.sign(distance);
    const length = this.availableTravel(foot, axis, direction, Math.abs(distance));
    if (length < 1e-7) return;
    const next = foot.clone();
    next[axis] += direction * length;
    let height = this.supportHeight(next);
    if (height === undefined) {
      // 踏步之间有细缝，脚尖尚未跨过时可继续从靠近的一侧取支撑。
      const near = next.clone();
      near[axis] -= direction * treadSeam;
      height = this.supportHeight(near);
    }
    if (height !== undefined) {
      eye[axis] = next[axis];
      eye.y = height + eyeHeight;
    }
  }

  private availableTravel(foot: THREE.Vector3, axis: "x" | "z", sign: number, length: number) {
    const crossAxis = axis === "x" ? "z" : "x";
    const direction = new THREE.Vector3();
    direction[axis] = sign;
    for (const offset of [-0.15, 0, 0.15]) {
      const clearance = Math.sqrt(bodyRadius ** 2 - offset ** 2);
      const origin = foot.clone();
      origin[crossAxis] += offset;
      for (const height of [0.36, 0.88, eyeHeight]) {
        origin.y = foot.y + height;
        this.ray.set(origin, direction);
        this.ray.far = length + clearance;
        const hit = this.ray.intersectObjects(this.obstacles, false)[0];
        if (hit) length = Math.min(length, Math.max(0, hit.distance - clearance));
      }
    }
    return length;
  }
}
