import * as THREE from "three";
import { box, shadowed, type Kit, type Model } from "./kit";
import { at, cyl, route, ribbon, truck } from "./parts";
import { windowsTexture } from "./textures";

/** A single-colour industrial city: the businesses all of this is for. */
export function city(kit: Kit): Model {
  const group = new THREE.Group();
  const add = (...o: THREE.Object3D[]) => group.add(...o);
  const facade = new Map<string, THREE.MeshStandardMaterial>();
  const wall = (c: number, r: number) => {
    const k = `${c}x${r}`;
    if (!facade.has(k)) facade.set(k, new THREE.MeshStandardMaterial({ map: windowsTexture(c, r), roughness: 0.6 }));
    return facade.get(k)!;
  };
  const building = (x: number, z: number, w: number, h: number, d: number) => {
    const g = new THREE.Group();
    const fx = wall(Math.max(2, Math.round(d / 0.16)), Math.max(2, Math.round(h / 0.18)));
    const fz = wall(Math.max(2, Math.round(w / 0.16)), Math.max(2, Math.round(h / 0.18)));
    g.add(at(shadowed(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [fx, fx, kit.white, kit.white, fz, fz])), 0, h / 2, 0));
    g.add(at(box(w + 0.05, 0.05, d + 0.05, 0.01, kit.white), 0, h + 0.01, 0));
    for (let i = 0; i < 3; i++) g.add(at(box(0.12 + (i % 2) * 0.1, 0.09, 0.14, 0.01, i === 1 ? kit.white : kit.pale), -w * 0.28 + i * w * 0.27, h + 0.07, (i - 1) * d * 0.2));
    add(at(g, x, 0, z));
  };
  const asphalt = new THREE.MeshStandardMaterial({ color: "#52647f", roughness: 0.85 });
  const paint = new THREE.MeshBasicMaterial({ color: "#dfe7f2" });
  const main = route([[-9, 1.1], [-1.4, 1.1], [-1.4, -1.2], [3, -1.2], [3, 1.5], [9, 1.5]], 0.5);
  const loop = route([[-9, -1.6], [-1.4, -1.6], [-1.4, -4.8], [9, -4.8]], 0.5);
  [main, loop].forEach((p, i) => {
    const r = new THREE.Mesh(ribbon(p, 0.62, 160), asphalt);
    r.position.y = 0.012 + i * 0.002;
    r.receiveShadow = true;
    add(r);
    const n = Math.floor(p.getLength() / 0.34);
    const dash = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.17, 0.018).rotateX(-Math.PI / 2), paint, n);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) / n;
      const a = p.getPointAt(u);
      const t = p.getTangentAt(u);
      dash.setMatrixAt(k, m.compose(new THREE.Vector3(a.x, 0.022, a.y), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(-t.y, t.x)), new THREE.Vector3(1, 1, 1)));
    }
    add(dash);
  });
  // Yards under the main plots
  ([[0.85, 0.35, 3.2, 1.9], [-3.6, -0.25, 3.5, 1.7], [0.9, -3, 3.6, 2.4], [5.4, -1.8, 3.6, 4.6], [-3.4, 2.7, 3.4, 1.8]] as const).forEach(([x, z, w, d]) => {
    const y = box(w, 0.03, d, 0.01, kit.pale);
    add(at(y, x, 0.005, z));
  });
  // Barrel-roofed hall
  const hall = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 2.4, 40, 1, false, 0, Math.PI), kit.white));
  hall.rotation.set(0, 0, Math.PI / 2);
  add(at(box(2.4, 0.55, 1.24, 0.02, kit.white), 0.75, 0.28, 0.3), hall);
  hall.position.set(0.75, 0.55, 0.3);
  hall.rotation.set(Math.PI / 2, 0, Math.PI / 2);
  for (let i = 0; i < 7; i++) add(at(box(0.05, 0.36, 0.03, 0.005, kit.grey), -0.2 + i * 0.32, 0.26, 0.93));
  building(-4.5, -0.5, 1.2, 1.1, 0.9);
  building(-3.1, -0.3, 1.1, 0.75, 1.1);
  building(0.1, -3.2, 1, 1.9, 1);
  building(1.4, -2.9, 1.2, 1.2, 1.3);
  building(5, -0.8, 1.5, 0.9, 1.2);
  building(6.3, -2.8, 1.2, 2.2, 1.2);
  building(4.7, -3, 1.1, 1.5, 1.2);
  building(-3.9, 2.7, 1.9, 0.6, 1);
  building(4.4, 3, 1.7, 0.65, 1);
  building(-5.6, -3.6, 1.5, 1.3, 1.2);
  // Chimneys, cooling tanks and pipes
  const stack = (x: number, z: number, h: number, r: number) => {
    add(at(cyl(r * 0.72, r, h, kit.white, 36), x, h / 2, z), at(cyl(r * 1.25, r * 1.35, 0.16, kit.white, 36), x, 0.08, z));
    [0.45, 0.72, 0.98].forEach((k) => add(at(cyl(r * (1.05 - 0.28 * k), r * (1.05 - 0.28 * k), 0.05, kit.pale, 36), x, h * k, z)));
  };
  stack(-2.3, -3.3, 3.5, 0.32);
  stack(2.5, -3.6, 1.9, 0.14);
  stack(2.85, -3.3, 1.7, 0.14);
  [0, 1, 2].forEach((i) => {
    const tank = shadowed(new THREE.Mesh(new THREE.CapsuleGeometry(0.21, 0.72, 10, 24), kit.white));
    add(at(tank, 6.9, 0.32, 0.1 + i * 0.52, 0, 0, Math.PI / 2));
  });
  add(at(shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.62, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), kit.white)), -7, 0.3, -0.4), at(cyl(0.62, 0.62, 0.3, kit.white), -7, 0.15, -0.4));
  // Wind turbines
  const rotors = ([[3.6, -6.2, 3.5], [-0.6, -6.6, 2.9], [6.8, -6.4, 3.1]] as const).map(([x, z, h]) => {
    add(at(cyl(0.035, 0.075, h, kit.white, 20), x, h / 2, z), at(box(0.13, 0.13, 0.34, 0.05, kit.white), x, h, z));
    const r = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const s = new THREE.Shape();
      s.moveTo(-0.03, 0);
      s.quadraticCurveTo(-0.11, 0.35, -0.012, 1.45);
      s.lineTo(0.012, 1.45);
      s.quadraticCurveTo(0.05, 0.4, 0.03, 0);
      const b = shadowed(new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: false }), kit.white));
      b.rotation.z = (i / 3) * Math.PI * 2;
      r.add(b);
    }
    add(at(r, x, h, z + 0.2));
    return r;
  });
  // Pylons and their cables
  const steel = new THREE.LineBasicMaterial({ color: "#eef3fa" });
  const line: number[] = [];
  const seg = (...p: number[]) => line.push(...p);
  const poles = [[-5.6, 0.45], [-3.7, 0.55], [-1.9, -0.1], [-1.95, -2.2]];
  poles.forEach(([x, z], i) => {
    const H = 1.45;
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      seg(x + sx * 0.13, 0, z + sz * 0.13, x + sx * 0.02, H, z + sz * 0.02);
      for (let k = 0; k < 6; k++) {
        const w = (j: number) => 0.13 - (0.11 * j) / 6;
        seg(x + sx * w(k), (H * k) / 6, z + sz * w(k), x - sz * w(k + 1), (H * (k + 1)) / 6, z + sx * w(k + 1));
      }
    }
    [0.95, 1.2].forEach((y) => {
      seg(x - 0.26, y, z, x + 0.26, y, z);
      const n = poles[i + 1];
      if (n) for (const s of [-0.25, 0.25]) for (let k = 0; k < 8; k++) {
        const p = (u: number) => [x + s + (n[0] - x) * u, y - Math.sin(u * Math.PI) * 0.16, z + (n[1] - z) * u];
        seg(...p(k / 8), ...p((k + 1) / 8));
      }
    });
  });
  const wire = new THREE.BufferGeometry();
  wire.setAttribute("position", new THREE.Float32BufferAttribute(line, 3));
  add(new THREE.LineSegments(wire, steel));
  // Trees
  const spots: [number, number, number][] = [];
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  ([[-2.35, 2.7, 0.5, 0.8, 9], [-0.2, 2.5, 1.6, 0.5, 20], [2.6, 3, 0.7, 0.6, 10], [6.4, 2.9, 1, 0.6, 14], [-5.9, 2.8, 0.8, 0.7, 14], [2.2, 0.4, 0.2, 0.7, 6], [-6, -1, 0.5, 0.2, 5]] as const).forEach(([x, z, w, d, n]) => {
    for (let i = 0; i < n; i++) spots.push([x + (rnd() * 2 - 1) * w, z + (rnd() * 2 - 1) * d, 0.13 + rnd() * 0.12]);
  });
  const leaves = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: "#8fa4c2", roughness: 0.9, flatShading: true }), spots.length * 3);
  const m = new THREE.Matrix4();
  spots.forEach(([x, z, r], i) => {
    for (let k = 0; k < 3; k++) leaves.setMatrixAt(i * 3 + k, m.makeScale(r * (1 - k * 0.2), r * (1 - k * 0.2), r * (1 - k * 0.2)).setPosition(x + (k - 1) * r * 0.55, r * (0.95 + k * 0.62), z + (k % 2) * r * 0.45));
  });
  leaves.castShadow = leaves.receiveShadow = true;
  add(leaves);
  const trucks = [0, 1, 2].map(() => {
    const t = truck(kit);
    t.scale.setScalar(0.42);
    add(t);
    return t;
  });
  return {
    group,
    update(t) {
      rotors.forEach((r, i) => (r.rotation.z = t * (0.55 + i * 0.1) + i));
      trucks.forEach((k, i) => {
        const p = i === 2 ? loop : main;
        const u = (t * 0.016 + i * 0.47) % 1;
        const a = p.getPointAt(u);
        const d = p.getTangentAt(u);
        k.position.set(a.x - d.y * 0.14, 0.02, a.y + d.x * 0.14);
        k.rotation.y = Math.atan2(-d.y, d.x);
      });
    },
  };
}
