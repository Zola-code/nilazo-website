import * as THREE from "three";
import { ball, box, ring, rod, screen, shadowed, slab, type Kit, type Model } from "./kit";
import * as tex from "./textures";

/** Building blocks for the white dioramas: platforms, machines, tiles and the orange lines between them. */
export const at = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => {
  o.position.set(x, y, z);
  o.rotation.set(rx, ry, rz);
  return o;
};
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const cyl = (r1: number, r2: number, h: number, mat: THREE.Material, seg = 56) => shadowed(new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat));

/** Two-step rounded platform. Its top surface sits at y = 0.26. */
export function platform(kit: Kit, w: number, d: number, r = 0.32) {
  const g = new THREE.Group();
  const lay = (ww: number, dd: number, h: number, y: number, rr: number) => {
    const s = slab(ww, dd, h, rr, kit.white);
    s.rotation.x = -Math.PI / 2;
    s.position.y = y;
    g.add(s);
  };
  lay(w, d, 0.15, 0.075, r);
  lay(w * 0.965, d * 0.96, 0.1, 0.21, r * 0.94);
  return g;
}

/** Round pad with a glowing seam. Top surface at y = 0.2 for a pad of radius 1. */
export function puck(kit: Kit, r: number, lit = true) {
  const g = new THREE.Group();
  g.add(at(cyl(r, r * 1.02, 0.12, kit.white, 80), 0, 0.06, 0), at(cyl(r * 0.93, r * 0.95, 0.08, kit.white, 80), 0, 0.16, 0));
  if (lit) g.add(at(ring(r * 0.7, 0.018, kit.glow), 0, 0.2, 0, Math.PI / 2));
  return g;
}

export function halo(size: number) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: tex.haloTexture(), transparent: true, depthWrite: false, toneMapped: false }));
  m.rotation.x = -Math.PI / 2;
  return m;
}

/** Follows points on the floor with rounded corners. */
export function route(points: [number, number][], radius = 0.4) {
  const v = points.map(([x, z]) => new THREE.Vector2(x, z));
  const path = new THREE.Path();
  path.moveTo(v[0].x, v[0].y);
  for (let i = 1; i < v.length - 1; i++) {
    const corner = (o: THREE.Vector2) => v[i].clone().add(o.clone().sub(v[i]).normalize().multiplyScalar(Math.min(radius, v[i].distanceTo(o) / 2)));
    const a = corner(v[i - 1]);
    const b = corner(v[i + 1]);
    path.lineTo(a.x, a.y);
    path.quadraticCurveTo(v[i].x, v[i].y, b.x, b.y);
  }
  path.lineTo(v[v.length - 1].x, v[v.length - 1].y);
  return path;
}

export function ribbon(path: THREE.Path, width: number, n = 90) {
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const h = width / 2;
  for (let i = 0; i <= n; i++) {
    const q = path.getPointAt(i / n);
    const t = path.getTangentAt(i / n);
    pos.push(q.x - t.y * h, 0, q.y + t.x * h, q.x + t.y * h, 0, q.y - t.x * h);
    uv.push(0, i / n, 1, i / n);
    if (i < n) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** A glowing orange line on the floor. `dim` runs from 1 (lit) to 0 (grey). */
export function lightLine(points: [number, number][], radius = 0.4) {
  const path = route(points, radius);
  const group = new THREE.Group();
  const core = new THREE.MeshBasicMaterial({ color: "#ff9a3d", toneMapped: false });
  const beam = new THREE.MeshBasicMaterial({ map: tex.beamTexture(), transparent: true, depthWrite: false, toneMapped: false });
  const a = new THREE.Mesh(ribbon(path, 0.05), core);
  a.position.y = 0.022;
  const b = new THREE.Mesh(ribbon(path, 0.52), beam);
  b.position.y = 0.012;
  group.add(a, b);
  const lit = new THREE.Color("#ff9a3d");
  const off = new THREE.Color("#c3c4ca");
  return {
    path,
    group,
    setLit(k: number) {
      core.color.copy(off).lerp(lit, k);
      beam.opacity = k;
    },
  };
}

/** A white card standing or lying in space with artwork on its face. */
export function tile(kit: Kit, w: number, h: number, map: THREE.Texture, d = 0.09) {
  const g = new THREE.Group();
  g.add(slab(w, h, d, Math.min(w, h) * 0.17, kit.white));
  g.add(screen(w * 0.9, h * 0.86, Math.min(w, h) * 0.1, map, d / 2 + 0.003));
  return g;
}

export function arm(kit: Kit, colour: THREE.Material): Model {
  const group = new THREE.Group();
  group.add(at(cyl(0.22, 0.26, 0.14, kit.dark, 32), 0, 0.07, 0));
  const turn = new THREE.Group();
  turn.position.y = 0.14;
  turn.add(at(cyl(0.16, 0.19, 0.2, colour, 32), 0, 0.1, 0));
  const joint = (r: number) => {
    const c = cyl(r, r, r * 1.9, kit.dark, 26);
    c.rotation.x = Math.PI / 2;
    return c;
  };
  const upper = new THREE.Group();
  upper.position.y = 0.24;
  upper.add(joint(0.1), rod(V(0, 0.04, 0), V(0, 0.52, 0), 0.075, colour));
  const fore = new THREE.Group();
  fore.position.y = 0.56;
  fore.add(joint(0.085), rod(V(0.03, 0.01, 0), V(0.44, 0.08, 0), 0.06, colour));
  const wrist = new THREE.Group();
  wrist.position.set(0.48, 0.09, 0);
  wrist.add(joint(0.06), at(box(0.07, 0.12, 0.07, 0.015, kit.dark), 0, -0.1, 0));
  [-1, 1].forEach((s) => wrist.add(at(box(0.025, 0.12, 0.05, 0.008, kit.steel), s * 0.045, -0.2, 0)));
  fore.add(wrist);
  upper.add(fore);
  turn.add(upper);
  group.add(turn);
  return {
    group,
    update(t) {
      const s = Math.sin(t * 0.9);
      turn.rotation.y = s * 0.55;
      upper.rotation.z = -0.18 + Math.cos(t * 0.9) * 0.14;
      fore.rotation.z = -0.32 - Math.cos(t * 0.9) * 0.2;
      wrist.rotation.z = 0.5 + Math.cos(t * 0.9) * 0.06;
    },
  };
}

/** Roller conveyor along x with parcels moving towards +x. */
export function conveyor(kit: Kit, len: number): Model {
  const group = new THREE.Group();
  [-1, 1].forEach((s) => group.add(at(box(len, 0.11, 0.05, 0.012, kit.white), 0, 0.4, s * 0.27)));
  const n = Math.floor(len / 0.11);
  const rollers = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.034, 0.034, 0.5, 10), kit.grey, n);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), Math.PI / 2);
  for (let i = 0; i < n; i++) rollers.setMatrixAt(i, m.compose(V(-len / 2 + (i + 0.5) * (len / n), 0.42, 0), q, V(1, 1, 1)));
  rollers.receiveShadow = true;
  group.add(rollers);
  for (let x = -len / 2 + 0.12; x < len / 2; x += 0.72) [-1, 1].forEach((s) => group.add(at(box(0.05, 0.36, 0.05, 0.01, kit.pale), x, 0.18, s * 0.25)));
  const count = Math.max(2, Math.round(len / 0.85));
  const parcels = Array.from({ length: count }, (_, i) => {
    const p = new THREE.Group();
    p.add(box(0.28, 0.2, 0.28, 0.02, i % 3 === 1 ? kit.orange : kit.white));
    p.add(at(box(0.285, 0.204, 0.05, 0.004, i % 3 === 1 ? kit.amber : kit.pale), 0, 0, 0));
    group.add(p);
    return p;
  });
  return {
    group,
    update(t) {
      parcels.forEach((p, i) => {
        const u = (t * 0.05 + i / count) % 1;
        p.position.set(-len / 2 + 0.12 + u * (len - 0.24), 0.555, 0);
        p.scale.setScalar(Math.min(1, u * 9, (1 - u) * 9) + 0.001);
      });
    },
  };
}

/** Workshop with a rolled-up door and a warm interior. The door faces +z. */
export function workshop(kit: Kit, w = 2.6, h = 1.7, d = 1.9) {
  const g = new THREE.Group();
  const door = w * 0.56;
  const doorH = h * 0.68;
  const side = (w - door) / 2;
  g.add(at(box(side, h, 0.1, 0.01, kit.white), -w / 2 + side / 2, h / 2, d / 2), at(box(side, h, 0.1, 0.01, kit.white), w / 2 - side / 2, h / 2, d / 2));
  g.add(at(box(door, h - doorH, 0.1, 0.01, kit.white), 0, doorH + (h - doorH) / 2, d / 2));
  g.add(at(box(0.1, h, d, 0.01, kit.white), -w / 2 + 0.05, h / 2, 0), at(box(0.1, h, d, 0.01, kit.white), w / 2 - 0.05, h / 2, 0), at(box(w, h, 0.1, 0.01, kit.white), 0, h / 2, -d / 2));
  const inside = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.2, h - 0.1), new THREE.MeshBasicMaterial({ color: "#ffc285", toneMapped: false }));
  inside.position.set(0, h / 2, -d / 2 + 0.35);
  g.add(inside);
  for (let i = 0; i < 3; i++) g.add(at(box(door - 0.04, 0.09, 0.05, 0.01, kit.pale), 0, doorH - 0.02 - i * 0.1, d / 2 - 0.05));
  [-1, 1].forEach((s) => g.add(at(box(0.05, doorH, 0.14, 0.01, kit.pale), s * (door / 2), doorH / 2, d / 2)));
  g.add(at(box(w + 0.12, 0.12, d + 0.14, 0.02, kit.white), 0, h + 0.05, 0));
  const ribs = Math.floor(w / 0.13);
  const rib = new THREE.InstancedMesh(new THREE.BoxGeometry(0.03, 0.03, d - 0.06), kit.pale, ribs);
  const m = new THREE.Matrix4();
  for (let i = 0; i < ribs; i++) rib.setMatrixAt(i, m.makeTranslation(-w / 2 + 0.08 + (i * (w - 0.16)) / (ribs - 1), h + 0.12, 0));
  rib.castShadow = rib.receiveShadow = true;
  g.add(rib);
  g.add(at(box(0.4, 0.2, 0.34, 0.02, kit.pale), -w * 0.24, h + 0.22, -0.2), at(box(0.28, 0.26, 0.5, 0.02, kit.white), w * 0.2, h + 0.24, 0.1), at(cyl(0.11, 0.11, 0.5, kit.pale, 24), w * 0.36, h + 0.35, -0.5));
  [0, 1].forEach((i) => g.add(at(box(0.2, 0.26, 0.03, 0.01, kit.grey), w / 2 - side / 2, h * 0.62 - i * 0.38, d / 2 + 0.05)));
  return g;
}

export function truck(kit: Kit, load: THREE.Material = kit.white) {
  const g = new THREE.Group();
  g.add(at(box(1.05, 0.58, 0.5, 0.025, load), -0.16, 0.48, 0), at(box(0.3, 0.42, 0.46, 0.06, kit.white), 0.56, 0.38, 0), at(box(0.04, 0.16, 0.38, 0.01, kit.dark), 0.7, 0.46, 0), at(box(1.4, 0.07, 0.42, 0.01, kit.dark), 0, 0.17, 0));
  for (const x of [-0.5, -0.24, 0.52]) for (const z of [-0.21, 0.21]) g.add(at(cyl(0.105, 0.105, 0.08, kit.dark, 22), x, 0.105, z, Math.PI / 2));
  g.add(at(box(1.06, 0.05, 0.51, 0.01, kit.orange), -0.16, 0.3, 0));
  return g;
}

/** The assistant. Faces +z. */
export function robot(kit: Kit): Model {
  const group = new THREE.Group();
  group.add(at(cyl(0.12, 0.2, 0.22, kit.white, 32), 0, 0.11, 0));
  const head = new THREE.Group();
  head.position.y = 0.6;
  const skull = ball(0.42, kit.white);
  skull.scale.set(1.08, 0.94, 1);
  const visor = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.4, 40, 20, Math.PI * 0.18, Math.PI * 0.64, Math.PI * 0.34, Math.PI * 0.3), kit.dark));
  visor.scale.set(1.12, 1, 1.09);
  const eyes = [-1, 1].map((s) => {
    const e = ball(0.052, kit.glow);
    e.scale.set(0.8, 1.35, 0.4);
    return at(e, s * 0.13, 0.035, 0.428);
  });
  [-1, 1].forEach((s) => head.add(at(cyl(0.14, 0.14, 0.09, kit.white, 32), s * 0.45, 0, 0, 0, 0, Math.PI / 2), at(cyl(0.07, 0.07, 0.1, kit.orange, 24), s * 0.455, 0, 0, 0, 0, Math.PI / 2)));
  head.add(skull, visor, ...eyes);
  group.add(head);
  return {
    group,
    update(t) {
      head.rotation.set(Math.sin(t * 0.7) * 0.06, Math.sin(t * 0.5) * 0.32, 0);
      head.position.y = 0.6 + Math.sin(t * 1.1) * 0.015;
      const blink = t % 4.2 < 0.13 ? 0.15 : 1.35;
      eyes.forEach((e) => (e.scale.y = blink));
    },
  };
}

export function database(kit: Kit) {
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    g.add(at(cyl(0.3, 0.3, 0.17, i === 1 ? kit.pale : kit.white), 0, 0.09 + i * 0.21, 0));
    if (i < 2) g.add(at(cyl(0.285, 0.285, 0.05, kit.glow), 0, 0.195 + i * 0.21, 0));
  }
  return g;
}
export function cloud(kit: Kit) {
  const g = new THREE.Group();
  ([[-0.24, 0.2, 0.17], [0, 0.29, 0.25], [0.25, 0.21, 0.18], [0.05, 0.17, 0.17]] as const).forEach(([x, y, r]) => {
    const b = ball(r, kit.white);
    b.scale.z = 0.72;
    g.add(at(b, x, y, 0));
  });
  g.add(at(box(0.62, 0.17, 0.25, 0.085, kit.white), 0, 0.11, 0));
  return g;
}
export function gear(kit: Kit, r = 0.3, mat: THREE.Material = kit.grey) {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  const n = 10;
  for (let i = 0; i < n; i++) {
    ([[0, 0.8], [0.12, 1], [0.38, 1], [0.5, 0.8]] as const).forEach(([o, k], j) => {
      const a = ((i + o) / n) * Math.PI * 2;
      s[i || j ? "lineTo" : "moveTo"](Math.cos(a) * r * k, Math.sin(a) * r * k);
    });
  }
  s.closePath();
  const hole = new THREE.Path();
  hole.absarc(0, 0, r * 0.4, 0, Math.PI * 2, true);
  s.holes.push(hole);
  const m = shadowed(new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: r * 0.35, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 30 }), mat));
  m.rotation.x = -Math.PI / 2;
  g.add(m);
  return g;
}

/** Large dashboard with real depth: raised cards, a donut and bars. */
export function reliefDashboard(kit: Kit): Model {
  const group = new THREE.Group();
  group.add(slab(3.3, 2.2, 0.13, 0.15, kit.white));
  const face = 0.065;
  group.add(at(slab(0.34, 0.44, 0.04, 0.06, kit.orange), -1.42, 0.83, face + 0.02), at(ball(0.075, kit.white), -1.42, 0.83, face + 0.03));
  for (let i = 0; i < 5; i++) group.add(at(box(0.19, 0.045, 0.02, 0.01, kit.pale), -1.42, 0.4 - i * 0.22, face + 0.01));
  group.add(at(box(0.75, 0.07, 0.02, 0.01, kit.grey), -0.75, 0.93, face + 0.01));
  for (let i = 0; i < 3; i++) group.add(at(ball(0.035, i === 1 ? kit.grey : kit.orange), 1.28 + i * 0.12, 0.95, face));
  for (let i = 0; i < 4; i++) {
    const x = -0.82 + i * 0.68;
    const c = at(slab(0.6, 0.78, 0.06, 0.07, kit.white), x, 0.38, face + 0.035);
    c.add(at(ball(0.05, i === 2 ? kit.glow : kit.orange), -0.19, 0.27, 0.03), at(box(0.24, 0.035, 0.012, 0.005, kit.grey), 0.05, 0.27, 0.034));
    [0.3, 0.38, 0.22].forEach((w, j) => c.add(at(box(w, 0.028, 0.012, 0.005, kit.pale), -0.23 + w / 2, 0.12 - j * 0.1, 0.034)));
    c.add(at(box([0.34, 0.2, 0.42, 0.28][i], 0.04, 0.014, 0.006, kit.glow), -0.23 + [0.34, 0.2, 0.42, 0.28][i] / 2, -0.27, 0.036));
    group.add(c);
  }
  const chart = at(slab(1.28, 0.86, 0.06, 0.08, kit.white), -0.48, -0.54, face + 0.035);
  const pts = [-0.24, -0.1, -0.16, 0.06, -0.02, 0.16, 0.26].map((y, i) => V(-0.48 + i * 0.16, y, 0.05));
  pts.forEach((p, i) => {
    chart.add(at(ball(0.027, kit.glow), p.x, p.y, p.z));
    if (i) chart.add(rod(pts[i - 1], p, 0.009, kit.orange));
  });
  const donut = at(slab(1.28, 0.86, 0.06, 0.08, kit.white), 0.88, -0.54, face + 0.035);
  const wheel = new THREE.Group();
  wheel.add(ring(0.23, 0.065, kit.orange, Math.PI * 0.95), at(ring(0.23, 0.062, kit.pale, Math.PI * 0.98), 0, 0, 0, 0, 0, Math.PI));
  at(wheel, -0.28, 0, 0.06);
  donut.add(wheel);
  const bars = [0.2, 0.34, 0.26, 0.46].map((h, i) => {
    const b = box(0.075, h, 0.05, 0.012, i === 3 ? kit.glow : kit.grey);
    b.geometry.translate(0, h / 2, 0);
    return at(b, 0.18 + i * 0.12, -0.25, 0.05);
  });
  donut.add(...bars);
  group.add(chart, donut);
  return {
    group,
    update(t) {
      wheel.rotation.z = Math.sin(t * 0.4) * 0.5;
      bars.forEach((b, i) => (b.scale.y = 1 + Math.sin(t * 0.9 + i) * 0.12));
    },
  };
}
