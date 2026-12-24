import * as THREE from "three";
import type { ServiceId } from "@/lib/content";
import { ball, box, rod, ring, screen, shadowed, slab, type Kit, type Model } from "./kit";
import * as tex from "./textures";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const at = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => {
  o.position.set(x, y, z);
  o.rotation.set(rx, ry, rz);
  return o;
};

/** A glass sheet with an interface floating on its face. */
export function windowPanel(kit: Kit, map: THREE.Texture, w: number, h: number) {
  const g = new THREE.Group();
  g.add(slab(w, h, 0.07, 0.09, kit.glass));
  g.add(screen(w - 0.09, h - 0.09, 0.06, map, 0.04));
  return g;
}

export function phone(kit: Kit, h = 1.9) {
  const g = new THREE.Group();
  const w = h * 0.5;
  g.add(slab(w, h, 0.13, 0.15, kit.steel));
  g.add(at(slab(w - 0.03, h - 0.03, 0.02, 0.14, kit.matte), 0, 0, 0.062));
  g.add(screen(w - 0.09, h - 0.09, 0.11, tex.shopTexture(), 0.075));
  return g;
}

export function bag(kit: Kit) {
  const g = new THREE.Group();
  g.add(box(0.72, 0.68, 0.34, 0.07, kit.violet));
  g.add(at(ring(0.17, 0.026, kit.steel, Math.PI), 0, 0.33, 0.1));
  g.add(at(ring(0.17, 0.026, kit.steel, Math.PI), 0, 0.33, -0.1));
  g.add(at(slab(0.3, 0.12, 0.02, 0.03, kit.white), 0, -0.02, 0.175));
  return g;
}

function website(kit: Kit): Model {
  const group = new THREE.Group();
  const back = at(windowPanel(kit, tex.codeTexture(), 1.9, 1.26), 0.42, 0.42, -0.7);
  const front = at(windowPanel(kit, tex.siteTexture(), 2.3, 1.52), -0.12, 0, 0);
  const card = at(slab(0.62, 0.62, 0.06, 0.09, kit.violet), 1.12, -0.58, 0.42);
  card.add(screen(0.5, 0.5, 0.06, tex.glyphTexture("bolt", "#7856FF", "#ffffff"), 0.04));
  const cursor = new THREE.Shape([[0, 0], [0, -0.36], [0.09, -0.28], [0.15, -0.41], [0.21, -0.38], [0.15, -0.26], [0.27, -0.25]].map(([x, y]) => new THREE.Vector2(x, y)));
  const cur = at(shadowed(new THREE.Mesh(new THREE.ExtrudeGeometry(cursor, { depth: 0.05, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }), kit.white)), -0.62, -0.42, 0.34);
  group.add(back, front, card, cur);
  return {
    group,
    update(t) {
      back.position.y = 0.42 + Math.sin(t * 0.7) * 0.04;
      card.position.y = -0.58 + Math.sin(t * 0.9 + 1) * 0.05;
      cur.position.x = -0.62 + Math.sin(t * 0.5) * 0.07;
      cur.position.y = -0.42 + Math.cos(t * 0.6) * 0.05;
    },
  };
}

function ecommerce(kit: Kit): Model {
  const group = new THREE.Group();
  const p = at(phone(kit, 2.1), 0, 0, 0);
  const b = at(bag(kit), 0.86, -0.5, 0.5, 0, -0.35, 0);
  const tiles = (["heart", "bag", "check"] as const).map((k, i) => {
    const s = at(slab(0.52, 0.52, 0.06, 0.1, kit.white), [-0.86, 0.84, -0.82][i], [0.5, 0.52, -0.52][i], [0.34, 0.1, 0.5][i]);
    s.add(screen(0.44, 0.44, 0.08, tex.glyphTexture(k, "#ffffff", ["#7856FF", "#14151a", "#1aa9bb"][i]), 0.035));
    return s;
  });
  const parcel = at(box(0.36, 0.3, 0.36, 0.03, kit.cyan), -1.24, -0.86, 0.1, 0, 0.5, 0);
  group.add(p, b, parcel, ...tiles);
  return {
    group,
    update(t) {
      b.rotation.y = -0.35 + Math.sin(t * 0.6) * 0.2;
      b.position.y = -0.5 + Math.sin(t * 0.8) * 0.05;
      tiles.forEach((s, i) => (s.position.y = [0.5, 0.52, -0.52][i] + Math.sin(t * 0.8 + i * 2) * 0.05));
      parcel.rotation.y = 0.5 + t * 0.15;
    },
  };
}

export function aiCore(kit: Kit, r = 0.62): Model {
  const group = new THREE.Group();
  const shell = shadowed(new THREE.Mesh(new THREE.IcosahedronGeometry(r, kit.tier === "high" ? 1 : 1), kit.glass));
  const heart = new THREE.Mesh(new THREE.IcosahedronGeometry(r * 0.48, 0), kit.violetGlow);
  const orbits = [0, 1, 2].map((i) => {
    const o = new THREE.Group();
    o.add(ring(r * (1.38 + i * 0.26), 0.011, i === 1 ? kit.cyan : kit.steel));
    o.add(at(ball(0.06, i === 1 ? kit.cyanGlow : kit.steel), r * (1.38 + i * 0.26), 0, 0));
    o.rotation.set(1.2 + i * 0.35, i * 0.7, 0);
    return o;
  });
  group.add(shell, heart, ...orbits);
  return {
    group,
    update(t) {
      shell.rotation.set(t * 0.12, t * 0.18, 0);
      heart.rotation.set(-t * 0.3, t * 0.4, 0);
      heart.scale.setScalar(1 + Math.sin(t * 1.4) * 0.05);
      orbits.forEach((o, i) => (o.rotation.z = t * (0.25 + i * 0.09) * (i % 2 ? -1 : 1)));
    },
  };
}

function ai(kit: Kit): Model {
  const core = aiCore(kit, 0.62);
  const group = new THREE.Group();
  const chat = at(windowPanel(kit, tex.chatTexture(), 1.02, 1.22), 1.02, 0.12, -0.42, 0, -0.3, 0);
  core.group.position.set(-0.36, 0, 0.1);
  group.add(core.group, chat);
  return {
    group,
    update(t) {
      core.update(t);
      chat.position.y = 0.12 + Math.sin(t * 0.7) * 0.05;
    },
  };
}

function marketing(kit: Kit): Model {
  const group = new THREE.Group();
  const panel = at(windowPanel(kit, tex.chartTexture(), 1.9, 1.26), 0.3, 0.3, -0.55);
  const heights = [0.35, 0.6, 0.88, 1.22];
  const bars = heights.map((h, i) => {
    const m = box(0.24, h, 0.24, 0.05, i === 3 ? kit.violet : i === 2 ? kit.cyan : kit.pale);
    m.geometry.translate(0, h / 2, 0);
    return at(m, 0.12 + i * 0.32, -0.92, 0.36);
  });
  const horn = new THREE.Group();
  const pts = [[0.1, -0.36], [0.13, -0.3], [0.17, 0], [0.3, 0.3], [0.44, 0.44], [0.47, 0.46], [0.44, 0.42], [0.26, 0.26], [0.1, 0]].map(([x, y]) => new THREE.Vector2(x, y));
  const cone = shadowed(new THREE.Mesh(new THREE.LatheGeometry(pts, 48), new THREE.MeshStandardMaterial({ color: "#f4f4f7", roughness: 0.4, side: THREE.DoubleSide })));
  const collar = at(ring(0.46, 0.028, kit.violet), 0, 0.455, 0, Math.PI / 2, 0, 0);
  horn.add(cone, collar, at(ball(0.13, kit.violet), 0, -0.36, 0), at(box(0.09, 0.3, 0.09, 0.03, kit.graphite), 0.2, -0.2, 0, 0, 0, 0.9));
  at(horn, -0.82, -0.12, 0.5, 0.25, 0, 0.85);
  const waves = [0.62, 0.8].map((r) => {
    const w = ring(r, 0.014, kit.cyan, 1.1);
    return at(w, -0.82, -0.12, 0.5, 0, 0, Math.PI * 0.58);
  });
  group.add(panel, horn, ...bars, ...waves);
  return {
    group,
    update(t) {
      bars.forEach((b, i) => (b.scale.y = 1 + Math.sin(t * 0.9 + i * 0.7) * 0.05));
      horn.rotation.z = 0.85 + Math.sin(t * 0.8) * 0.05;
      waves.forEach((w, i) => w.scale.setScalar(1 + ((t * 0.25 + i * 0.5) % 1) * 0.12));
    },
  };
}

function management(kit: Kit): Model {
  const group = new THREE.Group();
  const leds: THREE.Mesh[] = [];
  const units = [0, 1, 2].map((i) => {
    const u = new THREE.Group();
    u.add(box(1.7, 0.42, 1.05, 0.07, kit.graphite));
    u.add(at(slab(1.5, 0.24, 0.02, 0.04, kit.matte), 0, 0, 0.525));
    for (let j = 0; j < 7; j++) u.add(at(box(0.045, 0.14, 0.02, 0.01, kit.steel), -0.58 + j * 0.1, 0, 0.54));
    [0, 1].forEach((j) => {
      const l = at(ball(0.032, j ? kit.cyanGlow : kit.violetGlow), 0.46 + j * 0.14, 0, 0.545);
      leds.push(l);
      u.add(l);
    });
    u.position.set(0.18, 0.52 - i * 0.52, -0.2);
    return u;
  });
  const s = new THREE.Shape();
  s.moveTo(0, 0.62);
  s.bezierCurveTo(0.22, 0.48, 0.38, 0.44, 0.52, 0.42);
  s.bezierCurveTo(0.54, -0.1, 0.36, -0.44, 0, -0.64);
  s.bezierCurveTo(-0.36, -0.44, -0.54, -0.1, -0.52, 0.42);
  s.bezierCurveTo(-0.38, 0.44, -0.22, 0.48, 0, 0.62);
  const shield = new THREE.Group();
  const face = shadowed(new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4, curveSegments: 24 }), kit.glass));
  const tick = new THREE.Group();
  tick.add(rod(V(-0.2, 0, 0), V(-0.05, -0.16, 0), 0.05, kit.violetGlow), rod(V(-0.05, -0.16, 0), V(0.24, 0.17, 0), 0.05, kit.violetGlow));
  tick.position.z = 0.2;
  shield.add(face, tick);
  at(shield, -0.72, -0.22, 0.72, 0, 0.18, 0);
  const halo = at(ring(1.42, 0.016, kit.cyan, Math.PI * 1.45), 0.1, 0, -0.2, 1.25, 0.1, 0);
  group.add(...units, shield, halo);
  return {
    group,
    update(t) {
      leds.forEach((l, i) => l.scale.setScalar(0.8 + Math.max(0, Math.sin(t * 2.4 + i * 1.7)) * 0.45));
      shield.position.y = -0.22 + Math.sin(t * 0.8) * 0.05;
      halo.rotation.z = t * 0.25;
    },
  };
}

function software(kit: Kit): Model {
  const group = new THREE.Group();
  const cubes = new THREE.Group();
  const parts: { m: THREE.Mesh; p: THREE.Vector3 }[] = [];
  const mats = [kit.graphite, kit.glass, kit.violet, kit.steel, kit.glass, kit.graphite, kit.cyan, kit.glass];
  let i = 0;
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) {
    const m = box(0.5, 0.5, 0.5, 0.06, mats[i++]);
    const p = V(x, y, z).multiplyScalar(0.27);
    parts.push({ m, p });
    cubes.add(m);
  }
  cubes.rotation.set(0.45, 0.7, 0);
  cubes.position.set(-0.52, -0.1, 0.35);
  const panel = at(windowPanel(kit, tex.codeTexture(), 1.9, 1.26), 0.42, 0.28, -0.6);
  group.add(panel, cubes);
  return {
    group,
    update(t) {
      const k = 1.06 + (Math.sin(t * 0.7) * 0.5 + 0.5) * 0.3;
      parts.forEach(({ m, p }) => m.position.copy(p).multiplyScalar(k));
      cubes.rotation.y = 0.7 + t * 0.16;
      panel.position.y = 0.28 + Math.sin(t * 0.6) * 0.03;
    },
  };
}

/** Parcels of work travelling a loop: the automation satellite in the hero. */
export function automation(kit: Kit): Model {
  const group = new THREE.Group();
  const path = new THREE.CatmullRomCurve3([V(-0.8, 0.3, 0), V(-0.3, 0.5, 0.1), V(0.4, 0.42, 0), V(0.82, 0, -0.05), V(0.4, -0.42, 0), V(-0.3, -0.5, 0.1), V(-0.82, -0.2, 0)], true);
  group.add(shadowed(new THREE.Mesh(new THREE.TubeGeometry(path, 120, 0.035, 12, true), kit.violet)));
  const gear = new THREE.Group();
  gear.add(at(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.12, 40), kit.steel)), 0, 0, 0, Math.PI / 2));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    gear.add(at(box(0.1, 0.12, 0.12, 0.02, kit.steel), Math.cos(a) * 0.27, Math.sin(a) * 0.27, 0, 0, 0, a - Math.PI / 2));
  }
  gear.add(at(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.14, 30), kit.matte)), 0, 0, 0, Math.PI / 2));
  const movers = [0, 1, 2, 3].map((i) => box(0.17, 0.17, 0.17, 0.035, [kit.cyan, kit.white, kit.glass, kit.white][i]));
  group.add(gear, ...movers);
  return {
    group,
    update(t) {
      gear.rotation.z = t * 0.3;
      movers.forEach((m, i) => {
        path.getPointAt((t * 0.05 + i / 4) % 1, m.position);
        m.rotation.set(0, t * 0.3 + i, 0);
      });
    },
  };
}

export const serviceModels: Record<ServiceId, (kit: Kit) => Model> = { website, ecommerce, ai, marketing, management, software };
