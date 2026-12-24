import * as THREE from "three";
import { ball, ring, rod, type Kit, type Model } from "./kit";

/**
 * The Nilazo mark as architecture: the N as glass beams, its two rings as
 * floating metal, and the signal line that breaks out of them.
 * Proportions are taken from the logo artwork, with the outer ring at radius 1.
 */
export function sculpture(kit: Kit): Model {
  const group = new THREE.Group();
  const v = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);
  const n = new THREE.Group();
  const beam = 0.115;
  n.add(rod(v(-1.5, 0.75), v(-1.5, -1.08), beam, kit.glass));
  n.add(rod(v(-1.5, 0.75), v(-0.36, -0.42), beam, kit.glass));
  n.add(rod(v(-1.5, -1.08), v(-0.78, -0.4), beam, kit.glass));
  n.add(rod(v(-0.41, 1.02, -0.26), v(-0.41, -1.04, -0.26), beam * 0.9, kit.glass));
  // Metal cores inside the glass catch the light and keep the N readable
  const core = 0.022;
  n.add(rod(v(-1.5, 0.75), v(-1.5, -1.08), core, kit.violetGlow));
  n.add(rod(v(-1.5, 0.75), v(-0.36, -0.42), core, kit.violetGlow));
  n.add(rod(v(-1.5, -1.08), v(-0.78, -0.4), core, kit.steel));
  n.add(rod(v(-0.41, 1.02, -0.26), v(-0.41, -1.04, -0.26), core, kit.cyanGlow));
  const topNode = ball(0.2, kit.steel);
  topNode.position.set(-0.41, 1.04, -0.26);
  const lowNode = ball(0.2, kit.graphite);
  lowNode.position.set(-0.41, -1.06, -0.26);
  n.add(topNode, lowNode);

  // Gapped rings, as in the mark
  const inner = new THREE.Group();
  const innerRing = ring(0.59, 0.1, kit.violet, Math.PI * 1.62);
  innerRing.rotation.z = -Math.PI * 0.8;
  inner.add(innerRing);
  const outer = new THREE.Group();
  const a = ring(1, 0.09, kit.steel, Math.PI * 0.95);
  a.rotation.z = -Math.PI * 0.72;
  const b = ring(1, 0.09, kit.graphite, Math.PI * 0.62);
  b.rotation.z = Math.PI * 0.38;
  const c = ring(1.2, 0.012, kit.cyan);
  outer.add(a, b, c);
  outer.position.z = -0.12;

  const heart = ball(0.22, kit.violetGlow);
  const signal = new THREE.Group();
  signal.add(rod(v(0, 0, 0.1), v(0.95, 0.95, 0.34), 0.07, kit.cyan));
  const tip = ball(0.2, kit.cyanGlow);
  tip.position.set(0.97, 0.97, 0.34);
  signal.add(tip);

  group.add(n, inner, outer, heart, signal);
  group.traverse((o) => (o.castShadow = true));
  return {
    group,
    update(t) {
      outer.rotation.set(Math.sin(t * 0.32) * 0.2, Math.cos(t * 0.27) * 0.26, 0);
      inner.rotation.set(Math.cos(t * 0.35) * 0.14, Math.sin(t * 0.3) * 0.2, 0);
      heart.scale.setScalar(1 + Math.sin(t * 1.3) * 0.04);
      signal.position.z = Math.sin(t * 0.6) * 0.04;
    },
  };
}
