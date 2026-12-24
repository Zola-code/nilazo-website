"use client";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { brand } from "@/lib/brand";
import { services, type ServiceId } from "@/lib/content";
import SceneCanvas, { usePointer, type SceneProps } from "./SceneCanvas";
import { disposeTree, type Kit } from "./kit";
import { halo, lightLine, platform, puck } from "./parts";
import { serviceModels } from "./models";
import { sculpture } from "./sculpture";

const SPOTS: Record<ServiceId, [number, number]> = {
  website: [-3.7, 0],
  ecommerce: [-2.35, 2.35],
  management: [-2.05, -2.45],
  marketing: [2.35, 2.35],
  ai: [2.05, -2.45],
  software: [3.7, 0],
};

type Props = SceneProps & { selected: ServiceId | null; onSelect: (id: ServiceId | null) => void; labels: React.RefObject<Record<string, HTMLElement | null>> };

export default function EcosystemScene({ selected, onSelect, labels, ...p }: Props) {
  return (
    <SceneCanvas {...p} tone="light" background={brand.paper} camera={[0, 7.4, 10.6]} fov={30}>
      {(kit) => <Hub kit={kit} selected={selected} onSelect={onSelect} labels={labels} />}
    </SceneCanvas>
  );
}

function Hub({ kit, selected, onSelect, labels }: { kit: Kit } & Pick<Props, "selected" | "onSelect" | "labels">) {
  const { size } = useThree();
  const pointer = usePointer();
  const look = useRef(new THREE.Vector3());
  const wantLook = useMemo(() => new THREE.Vector3(), []);
  const wantPos = useMemo(() => new THREE.Vector3(), []);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const hub = useMemo(() => sculpture(kit), [kit]);

  const pad = useMemo(() => {
    const g = puck(kit, 1.15);
    const h = halo(4.6);
    h.position.y = 0.008;
    g.add(h);
    return g;
  }, [kit]);

  const nodes = useMemo(
    () => services.map((s) => {
      const [x, z] = SPOTS[s.id];
      const group = new THREE.Group();
      group.position.set(x, 0, z);
      const glow = halo(3.6);
      glow.position.y = 0.01;
      const glowMat = glow.material as THREE.MeshBasicMaterial;
      const model = serviceModels[s.id](kit);
      model.group.position.y = 0.26;
      model.group.rotation.y = x < 0 ? 0.2 : -0.2;
      group.add(glow, platform(kit, 2.3, 1.8), model.group);
      model.group.scale.setScalar(0.86);
      return { id: s.id, connects: s.connects, group, glowMat, model, glow: 0, dim: 0 };
    }), [kit]);

  const roads = useMemo(
    () => services.map((s) => {
      const [x, z] = SPOTS[s.id];
      const e = Math.sign(x) * 0.55;
      return { id: s.id, lit: 1, ...lightLine(Math.abs(z) < 0.5 ? [[0, z], [x, z]] : [[e, 0], [e, z], [x, z]]) };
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

  useEffect(() => () => { disposeTree(hub.group); nodes.forEach((n) => disposeTree(n.group)); }, [hub, nodes]);

  useFrame(({ clock, camera }, dt) => {
    const t = clock.elapsedTime;
    hub.update(t);
    hub.group.rotation.y = Math.sin(t * 0.25) * 0.35;
    const sel = nodes.find((n) => n.id === selected);
    nodes.forEach((n) => {
      n.model.update(t);
      const on = n.id === selected;
      const linked = !sel || on || sel.connects.includes(n.id);
      n.glow = THREE.MathUtils.damp(n.glow, on ? 1 : 0, 6, dt);
      n.dim = THREE.MathUtils.damp(n.dim, linked ? 0 : 1, 6, dt);
      n.glowMat.opacity = 0.28 + n.glow * 0.72 - n.dim * 0.28;
      n.group.position.y = n.glow * 0.16 - n.dim * 0.12;
      n.group.scale.setScalar(1 + n.glow * 0.08 - n.dim * 0.14);
    });
    roads.forEach((r) => {
      const on = !sel || r.id === selected || sel.connects.includes(r.id);
      r.lit = THREE.MathUtils.damp(r.lit, on ? 1 : 0, 5, dt);
      r.setLit(r.lit);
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
      wantPos.set(pointer.current.x * 0.7, 7.4 * far - pointer.current.y * 0.4, 10.6 * far);
    }
    const k = 1 - Math.exp(-dt * 2.6);
    camera.position.lerp(wantPos, k);
    look.current.lerp(wantLook, k);
    camera.lookAt(look.current);

    for (const n of nodes) {
      const el = labels.current?.[n.id];
      if (!el) continue;
      tmp.copy(n.group.position).add({ x: 0, y: 0.02, z: 1.02 } as THREE.Vector3).project(camera);
      el.style.transform = `translate(-50%,0) translate(${((tmp.x + 1) / 2) * size.width}px,${((1 - tmp.y) / 2) * size.height}px)`;
      el.style.opacity = String(1 - n.dim);
    }
  });

  return (
    <>
      <directionalLight position={[-5, 9, 5]} intensity={1.8} castShadow shadow-mapSize={[2048, 2048]} shadow-normalBias={0.04} shadow-radius={6}>
        <orthographicCamera attach="shadow-camera" args={[-7.5, 7.5, 7, -7, 0.1, 30]} />
      </directionalLight>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow onClick={() => onSelect(null)}>
        <planeGeometry args={[80, 80]} />
        <shadowMaterial color="#3a3a44" opacity={0.24} />
      </mesh>
      {roads.map((r) => <primitive key={r.id} object={r.group} />)}
      {bridges.map((b) => <mesh key={b.key} ref={(m) => { b.mesh = m; }} geometry={b.geometry} material={kit.glow} castShadow visible={false} />)}
      <instancedMesh ref={packets} args={[undefined, undefined, 12]} material={kit.white} castShadow frustumCulled={false}>
        <boxGeometry args={[0.15, 0.15, 0.15]} />
      </instancedMesh>
      <group>
        <primitive object={pad} />
        <primitive object={hub.group} position={[0.1, 1.02, 0]} scale={0.64} />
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
