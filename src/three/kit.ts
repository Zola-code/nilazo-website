import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { brand } from "@/lib/brand";

export type Tier = "high" | "low";
export type Tone = "dark" | "light";
export type Model = { group: THREE.Group; update: (t: number) => void };
export type Kit = ReturnType<typeof createKit>;

/** Shared materials for one scene. Transmission needs an extra render pass, so low tier fakes it. */
export function createKit(tier: Tier, tone: Tone = "dark") {
  const light = tone === "light";
  const glass = new THREE.MeshPhysicalMaterial(
    tier === "high"
      ? { color: light ? "#eef0ff" : "#dfe4ff", roughness: 0.06, metalness: 0, transmission: 1, thickness: 0.35, ior: 1.38, attenuationColor: new THREE.Color(light ? "#c9c2ff" : "#9d8bff"), attenuationDistance: 2.2, specularIntensity: 1, envMapIntensity: 1.3 }
      : { color: light ? "#dcdffb" : "#aeb4e6", roughness: 0.08, metalness: 0.1, transparent: true, opacity: light ? 0.42 : 0.24, envMapIntensity: 1.6, depthWrite: false },
  );
  const frosted = new THREE.MeshPhysicalMaterial(
    tier === "high"
      ? { color: "#ffffff", roughness: 0.42, transmission: 0.92, thickness: 0.3, ior: 1.3, envMapIntensity: 1 }
      : { color: light ? "#ffffff" : "#8d92b8", roughness: 0.5, transparent: true, opacity: light ? 0.6 : 0.3, depthWrite: false },
  );
  const std = (color: string, roughness: number, metalness: number, extra: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
  return {
    tier,
    tone,
    glass,
    frosted,
    graphite: std(light ? "#23252d" : "#2a2d36", 0.38, 0.72),
    matte: std(light ? "#2b2d36" : "#1d1f26", 0.62, 0.25),
    steel: std("#d5d8e2", 0.2, 1),
    white: std("#f4f4f7", 0.45, 0),
    pale: std("#c9cad3", 0.55, 0.05),
    violet: std(brand.violet, 0.32, 0.12),
    violetGlow: std(brand.violet, 0.4, 0, { emissive: new THREE.Color(brand.violet), emissiveIntensity: light ? 0.35 : 0.9 }),
    cyan: std(brand.cyan, 0.32, 0.1),
    cyanGlow: std(brand.cyan, 0.4, 0, { emissive: new THREE.Color(brand.cyan), emissiveIntensity: light ? 0.3 : 0.85 }),
  };
}

export function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  r = Math.min(r, w / 2, h / 2);
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

/** A thin rounded slab facing +z, centred on the origin. */
export function slab(w: number, h: number, d: number, r: number, mat: THREE.Material) {
  const bevel = Math.min(d * 0.3, 0.02);
  const g = new THREE.ExtrudeGeometry(roundedRect(w - bevel * 2, h - bevel * 2, r), {
    depth: d - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 10,
  });
  g.translate(0, 0, -d / 2 + bevel);
  return shadowed(new THREE.Mesh(g, mat));
}

export function screen(w: number, h: number, r: number, map: THREE.Texture, z: number, opts: { opacity?: number } = {}) {
  const g = new THREE.ShapeGeometry(roundedRect(w, h, r), 10);
  const p = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  const m = new THREE.MeshBasicMaterial({ map, toneMapped: false, transparent: (opts.opacity ?? 1) < 1, opacity: opts.opacity ?? 1 });
  const mesh = new THREE.Mesh(g, m);
  mesh.position.z = z;
  return mesh;
}

export const box = (w: number, h: number, d: number, r: number, mat: THREE.Material) =>
  shadowed(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), mat));

export const ball = (r: number, mat: THREE.Material) => shadowed(new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28), mat));

export const ring = (r: number, tube: number, mat: THREE.Material, arc = Math.PI * 2) =>
  shadowed(new THREE.Mesh(new THREE.TorusGeometry(r, tube, 18, 120, arc), mat));

export function rod(a: THREE.Vector3, b: THREE.Vector3, r: number, mat: THREE.Material) {
  const m = shadowed(new THREE.Mesh(new THREE.CapsuleGeometry(r, a.distanceTo(b), 6, 18), mat));
  m.position.copy(a).lerp(b, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  return m;
}

export function shadowed<T extends THREE.Mesh>(m: T) {
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/** Studio lighting rendered to an environment map, so glass and metal have something to reflect. */
export function studioEnv(gl: THREE.WebGLRenderer, tone: Tone) {
  const s = new THREE.Scene();
  const light = tone === "light";
  s.background = new THREE.Color(light ? "#b9bac2" : "#1d1f29");
  const card = (color: string, k: number, w: number, h: number, p: [number, number, number]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(...p);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  card("#ffffff", light ? 5 : 7, 7, 3, [0, 7, 1]);
  card("#ffffff", light ? 3 : 4, 1.2, 7, [-6, 1, 4]);
  card("#b9a8ff", light ? 1.6 : 3.4, 2.4, 7, [7, 0, 1]);
  card("#ffffff", light ? 1.5 : 1.6, 9, 5, [0, 2, 9]);
  card("#b8eef5", light ? 1.2 : 2.6, 1, 6, [-6, -1, -4]);
  card("#ffffff", light ? 2 : 2.2, 6, 0.7, [2, -1, 8]);
  const pm = new THREE.PMREMGenerator(gl);
  const rt = pm.fromScene(s, 0.03);
  pm.dispose();
  return rt.texture;
}

export function disposeTree(root: THREE.Object3D) {
  const seen = new Set<{ dispose: () => void }>();
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.geometry) seen.add(m.geometry);
    for (const mat of m.material ? (Array.isArray(m.material) ? m.material : [m.material]) : []) {
      seen.add(mat);
      const map = (mat as THREE.MeshBasicMaterial).map;
      if (map) seen.add(map);
    }
  });
  seen.forEach((d) => d.dispose());
}

export const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
