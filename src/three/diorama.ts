import * as THREE from "three";
import { box, slab, type Kit, type Model } from "./kit";

/** A miniature container yard for the logistics demonstration project. */
export function yard(kit: Kit): Model {
  const group = new THREE.Group();
  const base = slab(4.6, 3.2, 0.12, 0.18, kit.white);
  base.rotation.x = -Math.PI / 2;
  base.position.y = -0.06;
  group.add(base);
  const colours = [kit.violet, kit.graphite, kit.cyan, kit.pale];
  const container = (x: number, y: number, z: number, c: number, ry = 0) => {
    const g = new THREE.Group();
    g.add(box(0.72, 0.26, 0.28, 0.012, colours[c % 4]));
    for (let i = 0; i < 9; i++) {
      const rib = box(0.024, 0.22, 0.296, 0.006, colours[c % 4]);
      rib.position.x = -0.32 + i * 0.08;
      g.add(rib);
    }
    g.position.set(x, y + 0.13, z);
    g.rotation.y = ry;
    group.add(g);
  };
  const stack = (x: number, z: number, rows: number, tiers: number[], seed: number) => {
    for (let r = 0; r < rows; r++) for (let k = 0; k < tiers[r]; k++) container(x, k * 0.265, z + r * 0.3, seed + r * 2 + k * 3);
  };
  stack(-1.6, -1.2, 3, [3, 3, 2], 0);
  stack(-0.7, -1.2, 3, [2, 3, 1], 1);
  stack(-1.65, 0.62, 3, [2, 1, 1], 2);
  stack(1.7, 0.75, 2, [2, 1], 3);
  const shed = new THREE.Group();
  shed.add(box(1.5, 0.5, 0.9, 0.02, kit.pale));
  const roof = box(1.56, 0.05, 0.96, 0.02, kit.graphite);
  roof.position.y = 0.27;
  shed.add(roof);
  for (let i = 0; i < 4; i++) {
    const d = box(0.24, 0.28, 0.03, 0.01, i === 1 ? kit.violet : kit.matte);
    d.position.set(-0.52 + i * 0.35, -0.1, 0.45);
    shed.add(d);
  }
  shed.position.set(1.15, 0.25, -0.95);
  group.add(shed);
  const route = new THREE.CatmullRomCurve3(
    [[-0.9, 0.1], [0.4, 0.06], [2, 0.05], [2.05, 0.4], [0.9, 0.45], [0.85, 1.3], [-0.5, 1.35], [-0.95, 0.9]].map(([x, z]) => new THREE.Vector3(x, 0.012, z)), true, "catmullrom", 0.3);
  const line = new THREE.Mesh(new THREE.TubeGeometry(route, 160, 0.012, 6, true), kit.violetGlow);
  group.add(line);
  const trucks = [0, 1, 2].map((i) => {
    const t = new THREE.Group();
    const cab = box(0.15, 0.2, 0.2, 0.03, kit.white);
    cab.position.set(0.26, 0.14, 0);
    const load = box(0.4, 0.24, 0.21, 0.015, colours[i]);
    load.position.set(-0.05, 0.18, 0);
    const bed = box(0.62, 0.04, 0.2, 0.01, kit.matte);
    bed.position.set(0.02, 0.05, 0);
    t.add(cab, load, bed);
    group.add(t);
    return t;
  });
  const look = new THREE.Vector3();
  return {
    group,
    update(time) {
      trucks.forEach((t, i) => {
        const u = (time * 0.022 + i / 3) % 1;
        route.getPointAt(u, t.position);
        route.getTangentAt(u, look);
        t.rotation.y = Math.atan2(-look.z, look.x);
      });
    },
  };
}
