/**
 * 真实 Three.js ViewerShell：宿主场地页专用。
 */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import type {
  BuiltScene,
  ViewerShellHost,
  ViewerShellPose,
  ViewerShellToggles,
} from "../../../packages/villa-shell/src/viewer-shell.ts";

export class ThreeViewerShellHost implements ViewerShellHost {
  readonly mmScale = 0.001;
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private mmRoot = new THREE.Group();
  private model: THREE.Object3D | null = null;
  private exploded = false;
  private toggles: ViewerShellToggles = {};
  private raf = 0;
  private disposed = false;

  constructor(private readonly viewport: HTMLElement) {
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      logarithmicDepthBuffer: true,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.camera = new THREE.PerspectiveCamera(38, 1, 0.05, 400);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.mmRoot.scale.setScalar(this.mmScale);
    this.scene.add(this.mmRoot);
    this.scene.add(new THREE.HemisphereLight(0xf7fbff, 0x9b8d73, 2.1));
    const sun = new THREE.DirectionalLight(0xffefd7, 2.6);
    sun.position.set(40, 60, -20);
    this.scene.add(sun);
    this.scene.background = new THREE.Color(0xd9e4ef);
    this.viewport.replaceChildren(this.renderer.domElement);
    this.resize();
    this.frame({ position: [18, 22, -28], target: [0, 2, 0] });
    const loop = () => {
      if (this.disposed) return;
      this.raf = requestAnimationFrame(loop);
      this.controls.update();
      this.renderer.render(this.scene, this.camera);
    };
    loop();
    window.addEventListener("resize", this.onResize);
  }

  private onResize = () => this.resize();

  resize() {
    const w = Math.max(1, this.viewport.clientWidth);
    const h = Math.max(1, this.viewport.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  setModel(root: unknown) {
    if (this.model) {
      this.mmRoot.remove(this.model);
      this.model = null;
    }
    if (root && root instanceof THREE.Object3D) {
      this.model = root;
      this.mmRoot.add(root);
    }
  }

  clearModel() {
    this.setModel(null);
  }

  setExploded(on: boolean) {
    this.exploded = on;
    if (this.model) {
      this.model.position.y = on ? 1800 : 0;
    }
  }

  frame(pose?: ViewerShellPose) {
    if (!pose) return;
    this.camera.position.set(pose.position[0], pose.position[1], pose.position[2]);
    this.controls.target.set(pose.target[0], pose.target[1], pose.target[2]);
    this.controls.update();
  }

  setToggles(toggles: ViewerShellToggles) {
    this.toggles = { ...this.toggles, ...toggles };
    if (typeof toggles.explode === "boolean") this.setExploded(toggles.explode);
  }

  accept(scene: BuiltScene) {
    this.setModel(scene.root);
    if (scene.frame) this.frame(scene.frame);
  }

  get state() {
    return { exploded: this.exploded, toggles: this.toggles };
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    window.removeEventListener("resize", this.onResize);
    this.controls.dispose();
    this.renderer.dispose();
    this.viewport.replaceChildren();
  }
}
