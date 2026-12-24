"use client";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { brand } from "@/lib/brand";
import { services, type ServiceId } from "@/lib/content";
import SceneCanvas, { usePointer, type SceneProps } from "./SceneCanvas";
import { disposeTree, slab, type Kit } from "./kit";
import { serviceModels } from "./models";
import { sculpture } from "./sculpture";

const SPOTS: Record<ServiceId, [number, number]> = {
  website: [-3.3, -0.1],
  ecommerce: [-2.05, 2],
  management: [-1.75, -2.2],
  marketing: [2.05, 2],
  ai: [1.75, -2.2],
  software: [3.3, -0.1],
};

type Props = SceneProps & { selected: ServiceId | null; onSelect: (id: ServiceId | null) => void; labels: React.RefObject<Record<string, HTMLElement | null>> };

export default function EcosystemScene({ selected, onSelect, labels, ...p }: Props) {
  return (
    <SceneCanvas {...p} tone="light" background={brand.studio} camera={[0, 6.6, 9.4]} fov={30}>
      {(kit) => <City kit={kit} selected={selected} onSelect={onSelect} labels={labels} />}
    </SceneCanvas>
  );
}

/** A flat ribbon with rounded corners laid on the floor. */
function ribbon(points: [number, number][], width: number, radius = 0.4) {
  const v = points.map(([x, z]) => new THREE.Vector2(x, z));
  const path = new THREE.Path();
  path.moveTo(v[0].x, v[0].y);
  for (let i = 1; i < v.length - 1; i++) {
    const a = v[i].clone().add(v[i - 1].clone().sub(v[i]).normalize().multiplyScalar(Math.min(radius, v[i].distanceTo(v[i - 1]) / 2)));
    const b = v[i].clone().add(v[i + 1].clone().sub(v[i]).normalize().multiplyScalar(Math.min(radius, v[i].distanceTo(v[i + 1]) / 2)));
    path.lineTo(a.x, a.y);
    path.quadraticCurveTo(v[i].x, v[i].y, b.x, b.y);
  }
  const l = v[v.length - 1];
  path.lineTo(l.x, l.y);
  const n = 90;
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= n; i++) {
    const q = path.getPointAt(i / n);
    const t = path.getTangentAt(i / n);
    pos.push(q.x - t.y * (width / 2), 0, q.y + t.x * (width / 2), q.x + t.y * (width / 2), 0, q.y - t.x * (width / 2));
    if (i < n) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return { geometry: g, path };
}

function City({ kit, selected, onSelect, labels }: { kit: Kit } & Pick<Props, "selected" | "onSelect" | "labels">) {
  const { size } = useThree();
  const pointer = usePointer();
  const look = useRef(new THREE.Vector3());
  const wantLook = useMemo(() => new THREE.Vector3(), []);
  const wantPos = useMemo(() => new THREE.Vector3(), []);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const hub = useMemo(() => sculpture(kit), [kit]);

  const nodes = useMemo(
    () => services.map((s) => {
      const [x, z] = SPOTS[s.id];
      const group = new THREE.Group();
      group.position.set(x, 0, z);
      const base = slab(1.75, 1.45, 0.14, 0.18, kit.graphite);
      base.rotation.x = -Math.PI / 2;
      base.position.y = 0.16;
      const rimMat = new THREE.MeshStandardMaterial({ color: "#8f92a0", emissive: brand.violet, emissiveIntensity: 0, roughness: 0.4 });
      const rim = slab(1.83, 1.53, 0.05, 0.2, rimMat);
      rim.rotation.x = -Math.PI / 2;
      rim.position.y = 0.09;
      const model = serviceModels[s.id](kit);
      model.group.scale.setScalar(0.56);
      model.group.position.y = 0.95;
      model.group.rotation.y = x < 0 ? 0.28 : -0.28;
      group.add(base, rim, model.group);
      return { id: s.id, connects: s.connects, group, rimMat, model, glow: 0, dim: 0 };
    }), [kit]);

  const roads = useMemo(
    () => services.map((s) => {
      const [x, z] = SPOTS[s.id];
      const pts: [number, number][] = Math.abs(z) < 0.5 ? [[0, z], [x, z]] : [[x > 0 ? 0.62 : -0.62, 0], [x > 0 ? 0.62 : -0.62, z], [x, z]];
      const r = ribbon(pts, 0.13);
      const mat = new THREE.MeshStandardMaterial({ color: brand.violet, roughness: 0.45 });
      return { id: s.id, ...r, mat };
    }), []);

  const bridges = useMemo(() => {
    const seen = new Set<string>();
    return services.flatMap((s) => s.connects.flatMap((c) => {
      const key = [s.id, c].sort().join("|");
      if (seen.has(key)) return [];
      seen.add(key);
      const a = new THREE.Vector3(SPOTS[s.id][0], 0.75, SPOTS[s.id][1]);
      const b = new THREE.Vector3(SPOTS[c][0], 0.75, SPOTS[c][1]);
      const mid = a.clone().lerp(b, 0.5).setY(1.3 + a.distanceTo(b) * 0.26);
      const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
      const geometry = new THREE.TubeGeometry(curve, 48, 0.026, 8);
      return [{ key, ends: [s.id, c] as ServiceId[], geometry, count: geometry.index!.count, grow: 0, mesh: null as THREE.Mesh | null }];
    }));
  }, []);
  const packets = useRef<THREE.InstancedMesh>(null!);
  const m4 = useMemo(() => new THREE.Matrix4(), []);
  const grey = useMemo(() => new THREE.Color("#b4b6c0"), []);
  const violet = useMemo(() => new THREE.Color(brand.violet), []);

  useEffect(() => () => { disposeTree(hub.group); nodes.forEach((n) => disposeTree(n.group)); }, [hub, nodes]);

  useFrame(({ clock, camera }, dt) => {
    const t = clock.elapsedTime;
    hub.update(t);
    hub.group.rotation.y = Math.sin(t * 0.25) * 0.35;
    const sel = nodes.find((n) => n.id === selected);
    nodes.forEach((n, i) => {
      n.model.update(t);
      const on = n.id === selected;
      const linked = !sel || on || sel.connects.includes(n.id);
      n.glow = THREE.MathUtils.damp(n.glow, on ? 1 : 0, 6, dt);
      n.dim = THREE.MathUtils.damp(n.dim, linked ? 0 : 1, 6, dt);
      n.rimMat.emissiveIntensity = n.glow * 1.6;
      n.rimMat.color.copy(grey).lerp(violet, n.glow);
      n.group.position.y = n.glow * 0.16 - n.dim * 0.12;
      n.group.scale.setScalar(1 + n.glow * 0.08 - n.dim * 0.14);
      n.model.group.position.y = 0.95 + Math.sin(t * 0.8 + i) * 0.03;
    });
    roads.forEach((r) => {
      const on = !sel || r.id === selected || sel.connects.includes(r.id);
      r.mat.color.lerp(on ? violet : grey, 1 - Math.exp(-dt * 5));
    });
    bridges.forEach((b) => {
      const on = !!sel && b.ends.includes(sel.id) && b.ends.some((e) => sel.connects.includes(e));
      b.grow = THREE.MathUtils.damp(b.grow, on ? 1 : 0, on ? 3.2 : 9, dt);
      b.geometry.setDrawRange(0, Math.floor((b.count * b.grow) / 6) * 6);
      if (b.mesh) b.mesh.visible = b.grow > 0.01;
    });
    for (let i = 0; i < 12; i++) {
      const r = roads[i % 6];
      const u = (t * 0.13 + i * 0.29) % 1;
      const q = r.path.getPointAt(i % 2 ? u : 1 - u);
      packets.current.setMatrixAt(i, m4.makeTranslation(q.x, 0.1, q.y));
    }
    packets.current.instanceMatrix.needsUpdate = true;

    // Camera
    const aspect = size.width / size.height;
    const far = aspect > 1.45 ? 1 : aspect > 1 ? 1.2 : 1.75;
    if (sel) {
      const [x, z] = SPOTS[sel.id];
      wantLook.set(x * 0.92, 0.55, z * 0.86);
      wantPos.set(x * 1.35 + Math.sign(x) * 0.8, 3.6 * Math.sqrt(far), z + 5.9 * Math.sqrt(far));
    } else {
      wantLook.set(0, 0.15, 0.1);
      wantPos.set(pointer.current.x * 0.7, 6.6 * far - pointer.current.y * 0.4, 9.4 * far);
    }
    const k = 1 - Math.exp(-dt * 2.6);
    camera.position.lerp(wantPos, k);
    look.current.lerp(wantLook, k);
    camera.lookAt(look.current);

    for (const n of nodes) {
      const el = labels.current?.[n.id];
      if (!el) continue;
      tmp.copy(n.group.position).add({ x: 0, y: 0.02, z: 0.98 } as THREE.Vector3).project(camera);
      el.style.transform = `translate(-50%,0) translate(${((tmp.x + 1) / 2) * size.width}px,${((1 - tmp.y) / 2) * size.height}px)`;
      el.style.opacity = String(1 - n.dim);
    }
  });

  return (
    <>
      <directionalLight position={[-5, 9, 5]} intensity={2.5} castShadow shadow-mapSize={[2048, 2048]} shadow-normalBias={0.04} shadow-radius={6}>
        <orthographicCamera attach="shadow-camera" args={[-6.5, 6.5, 6, -6, 0.1, 30]} />
      </directionalLight>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow onClick={() => onSelect(null)}>
        <planeGeometry args={[80, 80]} />
        <shadowMaterial opacity={0.26} />
      </mesh>
      {roads.map((r) => <mesh key={r.id} geometry={r.geometry} material={r.mat} position-y={0.02} receiveShadow />)}
      {bridges.map((b) => <mesh key={b.key} ref={(m) => { b.mesh = m; }} geometry={b.geometry} material={kit.violetGlow} castShadow visible={false} />)}
      <instancedMesh ref={packets} args={[undefined, undefined, 12]} material={kit.white} castShadow frustumCulled={false}>
        <boxGeometry args={[0.15, 0.15, 0.15]} />
      </instancedMesh>
      <group>
        <mesh position-y={0.12} castShadow receiveShadow material={kit.graphite}><cylinderGeometry args={[1.12, 1.12, 0.24, 80]} /></mesh>
        <mesh position-y={0.28} castShadow receiveShadow material={kit.white}><cylinderGeometry args={[0.9, 0.9, 0.1, 80]} /></mesh>
        <primitive object={hub.group} position={[0.1, 1.28, 0]} scale={0.66} />
      </group>
      {nodes.map((n) => (
        <primitive
          key={n.id}
          object={n.group}
          onClick={(e: { stopPropagation: () => void }) => { e.stopPropagation(); onSelect(n.id); }}
          onPointerOver={(e: { stopPropagation: () => void }) => { e.stopPropagation(); document.body.style.cursor = "pointer"; }}
          onPointerOut={() => { document.body.style.cursor = ""; }}
        />
      ))}
    </>
  );
}
