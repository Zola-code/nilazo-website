import * as THREE from "three";
import type { ServiceId } from "@/lib/content";
import { ball, box, ring, rod, screen, shadowed, slab, type Kit, type Model } from "./kit";
import { at, cloud, cyl, database, gear, puck, robot, tile, truck } from "./parts";
import * as tex from "./textures";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** A white sheet with an interface on its face. */
export function windowPanel(kit: Kit, map: THREE.Texture, w: number, h: number) {
  const g = new THREE.Group();
  g.add(slab(w, h, 0.09, 0.1, kit.white));
  g.add(screen(w - 0.09, h - 0.09, 0.07, map, 0.048));
  return g;
}

export function phone(kit: Kit, h = 1.9) {
  const g = new THREE.Group();
  const w = h * 0.5;
  g.add(slab(w, h, 0.13, 0.15, kit.steel));
  g.add(at(slab(w - 0.03, h - 0.03, 0.02, 0.14, kit.dark), 0, 0, 0.062));
  g.add(screen(w - 0.09, h - 0.09, 0.11, tex.shopTexture(), 0.075));
  return g;
}

export function bag(kit: Kit) {
  const g = new THREE.Group();
  g.add(box(0.72, 0.68, 0.34, 0.07, kit.orange));
  g.add(at(ring(0.17, 0.026, kit.steel, Math.PI), 0, 0.33, 0.1));
  g.add(at(ring(0.17, 0.026, kit.steel, Math.PI), 0, 0.33, -0.1));
  g.add(at(slab(0.3, 0.12, 0.02, 0.03, kit.white), 0, -0.02, 0.175));
  return g;
}

/*
 * One small diorama per service. Each stands on y = 0, faces +z and fits a
 * footprint of about 2.4 by 1.9, so it can sit on any platform.
 */
function website(kit: Kit): Model {
  const group = new THREE.Group();
  const main = at(windowPanel(kit, tex.siteTexture(), 1.95, 1.3), -0.1, 0.86, -0.25, -0.08, 0.12, 0);
  const foot = at(box(0.7, 0.06, 0.4, 0.03, kit.pale), -0.12, 0.03, -0.35);
  const stem = at(box(0.1, 0.3, 0.06, 0.02, kit.steel), -0.12, 0.16, -0.38);
  const ph = at(phone(kit, 0.92), 0.88, 0.5, 0.42, -0.12, -0.25, 0);
  const ico = at(tile(kit, 0.36, 0.36, tex.glyphTexture("globe"), 0.07), -0.92, 0.09, 0.62, -Math.PI / 2 + 0.25, 0, 0.25);
  const pen = at(tile(kit, 0.36, 0.36, tex.glyphTexture("pen", "#f58a2c", "#ffffff"), 0.07), -0.42, 0.09, 0.72, -Math.PI / 2 + 0.25, 0, 0.1);
  group.add(main, foot, stem, ph, ico, pen);
  return { group, update(t) { ph.position.y = 0.52 + Math.sin(t * 0.9) * 0.025; ph.rotation.y = -0.25 + Math.sin(t * 0.6) * 0.08; } };
}

function ecommerce(kit: Kit): Model {
  const group = new THREE.Group();
  const p = at(phone(kit, 1.6), -0.35, 0.84, -0.3, -0.06, 0.2, 0);
  const b = at(bag(kit), 0.45, 0.33, 0.05, 0, -0.3, 0);
  b.scale.setScalar(0.92);
  const tr = at(truck(kit), 0.35, 0, 0.72, 0, 0.12, 0);
  tr.scale.setScalar(0.62);
  const parcels = [[-1, 0.14, 0.3, 0.28], [-0.92, 0.39, 0.28, 0.22], [-0.68, 0.11, 0.62, 0.22]].map(([x, y, z, s], i) => {
    const c = at(box(s, s, s, 0.02, i === 1 ? kit.orange : kit.white), x, y, z, 0, i * 0.4, 0);
    c.add(box(s * 1.01, s * 1.01, s * 0.18, 0.003, i === 1 ? kit.amber : kit.pale));
    return c;
  });
  const heart = at(tile(kit, 0.4, 0.4, tex.glyphTexture("heart"), 0.07), 0.5, 0.98, -0.12, 0, -0.1, 0);
  group.add(p, b, tr, heart, ...parcels);
  return { group, update(t) { b.rotation.y = -0.3 + Math.sin(t * 0.6) * 0.15; heart.position.y = 0.98 + Math.sin(t * 0.9) * 0.04; tr.position.x = 0.35 + Math.sin(t * 0.3) * 0.12; } };
}

function ai(kit: Kit): Model {
  const group = new THREE.Group();
  const pad = at(puck(kit, 0.62), -0.42, 0, 0.18);
  const bot = robot(kit);
  at(bot.group, -0.42, 0.18, 0.18);
  const chat = at(windowPanel(kit, tex.chatTexture(), 0.95, 1.14), 0.68, 0.82, -0.35, 0, -0.22, 0);
  const tiles = (["mail", "chat", "chart"] as const).map((k, i) => at(tile(kit, 0.34, 0.34, tex.glyphTexture(k), 0.07), 0.4 + i * 0.42, 0.06, 0.62, -Math.PI / 2, 0, 0));
  const wires = [0, 1].map((i) => rod(V(0.58 + i * 0.42, 0.06, 0.62), V(0.64 + i * 0.42, 0.06, 0.62), 0.014, kit.glow));
  group.add(pad, bot.group, chat, rod(V(0.12, 0.05, 0.42), V(0.24, 0.05, 0.56), 0.014, kit.glow), ...tiles, ...wires);
  return { group, update(t) { bot.update(t); chat.position.y = 0.82 + Math.sin(t * 0.7) * 0.03; } };
}

function marketing(kit: Kit): Model {
  const group = new THREE.Group();
  const panel = at(windowPanel(kit, tex.chartTexture(), 1.55, 1.03), 0.28, 0.82, -0.5, -0.04, -0.08, 0);
  const bars = [0.24, 0.42, 0.62, 0.86].map((h, i) => {
    const m = box(0.2, h, 0.2, 0.035, i === 3 ? kit.orange : i === 2 ? kit.grey : kit.pale);
    m.geometry.translate(0, h / 2, 0);
    return at(m, 0.08 + i * 0.28, 0, 0.35);
  });
  const horn = new THREE.Group();
  const pts = [[0.1, -0.36], [0.13, -0.3], [0.17, 0], [0.3, 0.3], [0.44, 0.44], [0.47, 0.46], [0.44, 0.42], [0.26, 0.26], [0.1, 0]].map(([x, y]) => new THREE.Vector2(x, y));
  const cone = shadowed(new THREE.Mesh(new THREE.LatheGeometry(pts, 48), new THREE.MeshStandardMaterial({ color: "#f3f3f5", roughness: 0.5, side: THREE.DoubleSide })));
  horn.add(cone, at(ring(0.46, 0.032, kit.orange), 0, 0.455, 0, Math.PI / 2, 0, 0), at(ball(0.13, kit.orange), 0, -0.36, 0), at(box(0.09, 0.3, 0.09, 0.03, kit.grey), 0.2, -0.2, 0, 0, 0, 0.9));
  at(horn, -0.68, 0.55, 0.3, 0.35, 0, 0.75);
  const stand = rod(V(-0.62, 0.02, 0.25), V(-0.62, 0.38, 0.25), 0.05, kit.steel);
  group.add(panel, horn, stand, at(cyl(0.24, 0.26, 0.07, kit.white), -0.62, 0.035, 0.25), ...bars);
  return { group, update(t) { bars.forEach((b, i) => (b.scale.y = 1 + Math.sin(t * 0.9 + i * 0.7) * 0.06)); horn.rotation.z = 0.75 + Math.sin(t * 0.8) * 0.06; } };
}

function management(kit: Kit): Model {
  const group = new THREE.Group();
  const leds: THREE.Mesh[] = [];
  const units = [0, 1, 2].map((i) => {
    const u = new THREE.Group();
    u.add(box(1.2, 0.34, 0.8, 0.06, kit.white), at(slab(1.06, 0.2, 0.02, 0.04, kit.pale), 0, 0, 0.4));
    for (let j = 0; j < 6; j++) u.add(at(box(0.035, 0.11, 0.02, 0.008, kit.grey), -0.42 + j * 0.08, 0, 0.412));
    [0, 1].forEach((j) => {
      const l = at(ball(0.028, j ? kit.glow : kit.grey), 0.32 + j * 0.11, 0, 0.415);
      if (j) leds.push(l);
      u.add(l);
    });
    return at(u, -0.15, 0.18 + i * 0.39, -0.3);
  });
  const s = new THREE.Shape();
  s.moveTo(0, 0.62);
  s.bezierCurveTo(0.22, 0.48, 0.38, 0.44, 0.52, 0.42);
  s.bezierCurveTo(0.54, -0.1, 0.36, -0.44, 0, -0.64);
  s.bezierCurveTo(-0.36, -0.44, -0.54, -0.1, -0.52, 0.42);
  s.bezierCurveTo(-0.38, 0.44, -0.22, 0.48, 0, 0.62);
  const shield = new THREE.Group();
  shield.add(shadowed(new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4, curveSegments: 24 }), kit.orange)));
  const tick = new THREE.Group();
  tick.add(rod(V(-0.2, 0, 0), V(-0.05, -0.16, 0), 0.05, kit.white), rod(V(-0.05, -0.16, 0), V(0.24, 0.17, 0), 0.05, kit.white));
  tick.position.z = 0.15;
  shield.add(tick);
  shield.scale.setScalar(0.62);
  at(shield, -0.72, 0.62, 0.42, 0, 0.18, 0);
  const cg = at(cloud(kit), 0.86, 0.2, 0.42, 0, -0.2, 0);
  const pad = at(puck(kit, 0.42), 0.86, 0, 0.42);
  const g = gear(kit, 0.24, kit.grey);
  at(g, 0.05, 0.02, 0.62);
  group.add(...units, shield, pad, cg, g, at(rod(V(0, 0, 0), V(0.24, 0, 0), 0.014, kit.glow), 0.37, 0.05, 0.58, 0, 0, Math.PI / 2));
  return {
    group,
    update(t) {
      leds.forEach((l, i) => l.scale.setScalar(0.8 + Math.max(0, Math.sin(t * 2.4 + i * 1.7)) * 0.5));
      shield.position.y = 0.62 + Math.sin(t * 0.8) * 0.035;
      g.rotation.y = t * 0.3;
    },
  };
}

function software(kit: Kit): Model {
  const group = new THREE.Group();
  const panel = at(windowPanel(kit, tex.codeTexture(), 1.6, 1.06), 0.3, 0.84, -0.5, -0.04, -0.1, 0);
  const cubes = new THREE.Group();
  const parts: { m: THREE.Mesh; p: THREE.Vector3 }[] = [];
  const mats = [kit.white, kit.glass, kit.orange, kit.steel, kit.glass, kit.white, kit.grey, kit.white];
  let i = 0;
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) {
    const m = box(0.34, 0.34, 0.34, 0.045, mats[i++]);
    const p = V(x, y, z).multiplyScalar(0.185);
    parts.push({ m, p });
    cubes.add(m);
  }
  at(cubes, -0.62, 0.62, 0.3, 0.35, 0.7, 0);
  const db = at(database(kit), 0.8, 0.04, 0.42);
  db.scale.setScalar(0.82);
  group.add(panel, cubes, at(puck(kit, 0.5), -0.62, 0, 0.3), db, rod(V(-0.08, 0.05, 0.38), V(0.52, 0.05, 0.42), 0.014, kit.glow));
  return {
    group,
    update(t) {
      const k = 1.04 + (Math.sin(t * 0.7) * 0.5 + 0.5) * 0.26;
      parts.forEach(({ m, p }) => m.position.copy(p).multiplyScalar(k));
      cubes.rotation.y = 0.7 + t * 0.16;
    },
  };
}

export const serviceModels: Record<ServiceId, (kit: Kit) => Model> = { website, ecommerce, ai, marketing, management, software };
