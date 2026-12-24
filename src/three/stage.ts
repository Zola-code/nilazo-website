import * as THREE from "three";
import { createKit, disposeTree, studioEnv, type Kit, type Model, type Tier, type Tone } from "./kit";
import { fontsReady } from "./textures";

/**
 * Draws many small 3D scenes with a single WebGL context: each visible scene is
 * rendered in turn, then copied into its own 2D canvas.
 */
export const STAGE_ASPECT = 900 / 640;

type Item = {
  ctx: CanvasRenderingContext2D;
  scene: THREE.Scene;
  cam: THREE.PerspectiveCamera;
  model: Model;
  rig: THREE.Group;
  tilt: { x: number; y: number };
  hover: boolean;
  zoom: number;
  visible: boolean;
  drawn: boolean;
  onFirst?: () => void;
};
export type StageOptions = {
  build: (kit: Kit) => Model;
  tier: Tier;
  tone?: Tone;
  background: string;
  view?: { pos: [number, number, number]; look?: [number, number, number]; fov?: number };
  rotation?: [number, number, number];
  onFirst?: () => void;
};

let gl: THREE.WebGLRenderer | null = null;
let size = { w: 0, h: 0 };
const envs = new Map<Tone, THREE.Texture>();
const items = new Set<Item>();
let raf = 0;
let last = 0;
const t0 = typeof performance === "undefined" ? 0 : performance.now();

function renderer(tier: Tier) {
  if (gl) return gl;
  gl = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  size = tier === "high" ? { w: 1080, h: 768 } : { w: 675, h: 480 };
  gl.setPixelRatio(1);
  gl.setSize(size.w, size.h, false);
  gl.toneMapping = THREE.LinearToneMapping;
  gl.toneMappingExposure = 1;
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFShadowMap;
  return gl;
}

function frame(now: number) {
  raf = 0;
  const active = [...items].filter((i) => i.visible);
  if (!active.length || document.hidden) return;
  raf = requestAnimationFrame(frame);
  const slow = now - last > 31;
  if (slow) last = now;
  const t = Math.max(0, now - t0) / 1000;
  for (const i of active) if (i.hover || slow || !i.drawn) draw(i, t);
}

function draw(i: Item, t: number) {
  i.model.update(t);
  i.rig.rotation.y += (i.tilt.x * 0.45 - i.rig.rotation.y) * 0.08;
  i.rig.rotation.x += (i.tilt.y * 0.28 - i.rig.rotation.x) * 0.08;
  i.zoom += ((i.hover ? 1.07 : 1) - i.zoom) * 0.08;
  i.rig.scale.setScalar(i.zoom);
  gl!.render(i.scene, i.cam);
  i.ctx.drawImage(gl!.domElement, 0, 0, i.ctx.canvas.width, i.ctx.canvas.height);
  if (!i.drawn) {
    i.drawn = true;
    i.onFirst?.();
  }
}

const wake = () => {
  if (!raf) raf = requestAnimationFrame(frame);
};
if (typeof document !== "undefined") document.addEventListener("visibilitychange", wake);

export async function mountOnStage(canvas: HTMLCanvasElement, o: StageOptions) {
  await fontsReady();
  const r = renderer(o.tier);
  const tone = o.tone ?? "light";
  if (!envs.has(tone)) envs.set(tone, studioEnv(r, tone));
  canvas.width = size.w;
  canvas.height = size.h;
  const kit = createKit(o.tier, tone);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(o.background);
  scene.environment = envs.get(tone)!;
  scene.environmentIntensity = 0.62;
  const key = new THREE.DirectionalLight("#ffffff", 1.8);
  key.position.set(-3, 5, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 6;
  key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, far: 16 });
  scene.add(key, new THREE.HemisphereLight("#ffffff", "#d9d5d2", 0.85));
  const model = o.build(kit);
  const pose = new THREE.Group();
  pose.rotation.set(...(o.rotation ?? [0.1, -0.32, 0]));
  pose.add(model.group);
  const rig = new THREE.Group();
  rig.add(pose);
  scene.add(rig);
  const cam = new THREE.PerspectiveCamera(o.view?.fov ?? 30, STAGE_ASPECT, 0.1, 50);
  cam.position.set(...(o.view?.pos ?? [0, 0.15, 6]));
  cam.lookAt(...(o.view?.look ?? [0, 0, 0]));
  const item: Item = { ctx: canvas.getContext("2d")!, scene, cam, model, rig, tilt: { x: 0, y: 0 }, hover: false, zoom: 1, visible: false, drawn: false, onFirst: o.onFirst };
  items.add(item);
  return {
    setVisible(v: boolean) {
      item.visible = v;
      if (v) wake();
    },
    setHover(v: boolean, x = 0, y = 0) {
      item.hover = v;
      item.tilt = v ? { x, y } : { x: 0, y: 0 };
    },
    dispose() {
      items.delete(item);
      disposeTree(scene);
    },
  };
}
