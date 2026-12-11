import * as THREE from "three";

/** 样例／hostPages 示意几何，避免 villas/* 直接依赖 three。 */
export function stubHouseGroup() {
  const root = new THREE.Group();
  root.name = "stub-site";
  const ground = new THREE.Mesh(
    new THREE.BoxGeometry(12, 0.08, 9),
    new THREE.MeshStandardMaterial({ color: 0x8fa37a, roughness: 0.95 }),
  );
  ground.position.set(0, -0.04, 0);
  const house = new THREE.Mesh(
    new THREE.BoxGeometry(8, 3.6, 6),
    new THREE.MeshStandardMaterial({ color: 0xe8e2d4, roughness: 0.88 }),
  );
  house.position.set(0, 1.8, 0);
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(5.6, 1.6, 4),
    new THREE.MeshStandardMaterial({ color: 0x2a3d5c, roughness: 0.45 }),
  );
  roof.position.set(0, 4.4, 0);
  roof.rotation.y = Math.PI / 4;
  // placeholders 用米；ViewerShell mmRoot 会 ×0.001，这里改为毫米量级
  root.scale.setScalar(1000);
  root.add(ground, house, roof);
  return root;
}

export function anhuaHostPagesPlaceholder() {
  const root = new THREE.Group();
  root.name = "anhua-host-pages-placeholder";
  const main = new THREE.Mesh(
    new THREE.BoxGeometry(13.6, 3.6, 10),
    new THREE.MeshStandardMaterial({ color: 0xe8e2d4, roughness: 0.88 }),
  );
  main.position.set(4.8, 1.8, 5);
  const annex = new THREE.Mesh(
    new THREE.BoxGeometry(4, 3.6, 8),
    new THREE.MeshStandardMaterial({ color: 0xe0d8c8, roughness: 0.9 }),
  );
  annex.position.set(-5, 1.8, 4);
  root.scale.setScalar(1000);
  root.add(main, annex);
  return root;
}
