import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { brand } from "@/lib/brand";

export type Tier = "high" | "low";
export type Tone = "light" | "blue";
export type Model = { group: THREE.Group; update: (t: number) => void };
export type Kit = ReturnType<typeof createKit>;

/** Shared materials for one scene. "blue" is the single-colour palette of the city. */
export function createKit(tier: Tier, tone: Tone = "light") {
  const blue = tone === "blue";
  const std = (color: string, roughness: number, metalness: number, extra: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
  const glow = (k: number) => std(brand.orange, 0.45, 0, { emissive: new THREE.Color(brand.orange), emissiveIntensity: k });
  // Transmission needs an extra render pass, so low tier fakes it
  const glass = new THREE.MeshPhysicalMaterial(
    tier === "high"
      ? { color: "#ffffff", roughness: 0.08, transmission: 1, thickness: 0.3, ior: 1.32, attenuationColor: new THREE.Color("#ffd9b5"), attenuationDistance: 3, envMapIntensity: 1.1 }
      : { color: "#ffffff", roughness: 0.1, metalness: 0.05, transparent: true, opacity: 0.38, envMapIntensity: 1.5, depthWrite: false },
  );
  return {
    tier,
    tone,
    glass,
    white: std(blue ? "#ccd8e9" : "#f3f3f5", 0.55, 0),
    pale: std(blue ? "#a9bad3" : "#d9dade", 0.55, 0.05),
    grey: std(blue ? "#7f93b1" : "#a4a6ae", 0.5, 0.2),
    dark: std(blue ? "#42526c" : "#3d3e45", 0.5, 0.2),
    steel: std(blue ? "#b8c7dd" : "#c9cbd2", 0.24, 0.85),
    orange: std(brand.orange, 0.42, 0.02),
    amber: std("#ffc48a", 0.5, 0),
    glow: glow(0.55),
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
  s.background = new THREE.Color(tone === "blue" ? "#8fa3c0" : "#b4b5ba");
  const card = (color: string, k: number, w: number, h: number, p: [number, number, number]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(...p);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  card("#ffffff", 5, 7, 3, [0, 7, 1]);
  card("#ffffff", 3, 1.2, 7, [-6, 1, 4]);
  card("#ffffff", 2, 6, 0.7, [2, -1, 8]);
  card("#6d6e74", 1, 3, 7, [7, 0, 1]);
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
