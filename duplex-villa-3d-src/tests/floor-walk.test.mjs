import assert from "node:assert/strict";
import test from "node:test";
import { BoxGeometry, Group, Mesh, PerspectiveCamera, Vector3 } from "three";
import { eyeHeight, WalkTerrain, walkDirection } from "../src/floor-walk.ts";
import { defaultDimensions, newDraft, resolveVilla } from "../src/layout.ts";
import { buildFloorModel } from "../src/model.ts";

test("漫游按水平朝向移动，斜向和直行速度一致", () => {
  const camera = new PerspectiveCamera();
  camera.lookAt(0, 1, -1);
  const straight = walkDirection(camera, new Set(["KeyW"]));
  const diagonal = walkDirection(camera, new Set(["ArrowUp", "KeyD"]));
  assert.deepEqual(straight.toArray(), [0, 0, -1]);
  assert.ok(diagonal.x > 0 && diagonal.z < 0);
  assert.equal(diagonal.y, 0);
  assert.ok(Math.abs(diagonal.length() - 1) < 1e-9);
});

test("漫游经过门洞，遇低栏杆停止并可沿栏杆侧移，楼板边缘有支撑限制", () => {
  const scene = new Group();
  function box(size, position, flag) {
    const mesh = new Mesh(new BoxGeometry(...size));
    mesh.position.set(...position);
    mesh.userData[flag] = true;
    scene.add(mesh);
  }
  box([6, 0.15, 6], [0, -0.075, 0], "walkSurface");
  for (const x of [-1.75, 1.75]) box([2.5, 2.4, 0.12], [x, 1.2, 0], "walkObstacle");
  box([6, 1.05, 0.08], [0, 0.525, 2], "walkObstacle");
  const terrain = new WalkTerrain(scene);
  const eye = new Vector3(0, eyeHeight, -1.5);
  terrain.advance(eye, new Vector3(0, 0, 5));
  assert.ok(eye.z > 1.65 && eye.z < 1.78, `栏杆前 z=${eye.z}`);
  terrain.advance(eye, new Vector3(4, 0, 0.5));
  assert.ok(eye.x > 2.8 && eye.x < 3.01, `楼板边 x=${eye.x}`);
  assert.ok(eye.z < 1.78, `沿栏杆侧移后 z=${eye.z}`);
});

for (const stairModel of ["double", "triple"]) {
  test(`漫游沿实际${stairModel === "double" ? "双跑" : "三跑"}楼梯上下三层`, () => {
    const draft = newDraft();
    for (const floor of draft.floors.slice(0, 2)) floor.stairs = { right: { model: stairModel } };
    const villa = resolveVilla(defaultDimensions, draft);
    const house = buildFloorModel(villa, "right", 0, { walk: true });
    const millimetres = new Group();
    millimetres.scale.setScalar(0.001);
    millimetres.add(house);
    const terrain = new WalkTerrain(house);
    const stair = villa.floors[0].stairs.find(stair => stair.unit === "right");
    const { x0, x1, z0, z1 } = stair.rect;
    const mid = (x0 + x1) / 2;
    const offset = (x1 - x0 - 165) / 4 + 80;
    const lower = mid - offset, upper = mid + offset;
    const approach = z0 - 650, landing = z1 - 565;
    const eye = house.localToWorld(new Vector3(lower, villa.floors[0].base, approach));
    eye.y += eyeHeight;
    const walkTo = (x, z) => {
      const point = house.localToWorld(new Vector3(x, 0, z));
      terrain.advance(eye, point.sub(eye).setY(0));
    };
    const expectFloor = index => {
      assert.ok(Math.abs(eye.y - eyeHeight - villa.floors[index].base / 1000) < 1e-5, `楼层 ${index + 1} 脚底 ${eye.y - eyeHeight}`);
    };
    for (const index of [1, 2]) {
      walkTo(lower, approach);
      walkTo(lower, landing);
      walkTo(upper, landing);
      walkTo(upper, approach);
      expectFloor(index);
    }
    for (const index of [1, 0]) {
      walkTo(upper, approach);
      walkTo(upper, landing);
      walkTo(lower, landing);
      walkTo(lower, approach);
      expectFloor(index);
    }
  });
}
