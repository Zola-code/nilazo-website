"use client";
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { brand } from "@/lib/brand";
import SceneCanvas, { usePointer, type SceneProps } from "./SceneCanvas";
import { disposeTree, shadowed, type Kit, type Model } from "./kit";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { automation, serviceModels } from "./models";
import { sculpture } from "./sculpture";
import { dotTexture } from "./textures";

const Effects = lazy(() => import("./Effects"));

type Sat = { key: string; label: string; build: (k: Kit) => Model; pos: [number, number, number]; scale: number; rot: [number, number, number] };
const satellites: Sat[] = [
  { key: "website", label: "Websites", build: serviceModels.website, pos: [-1.5, 1.92, -1.1], scale: 0.52, rot: [0.08, 0.35, 0] },
  { key: "software", label: "Software development", build: serviceModels.software, pos: [0.85, 2.12, -1.5], scale: 0.42, rot: [0.15, -0.1, 0] },
  { key: "ai", label: "AI intelligence", build: serviceModels.ai, pos: [2.35, 1.12, -0.5], scale: 0.46, rot: [0, -0.35, 0] },
  { key: "automation", label: "Business automation", build: automation, pos: [2.3, -0.62, 0.5], scale: 0.58, rot: [0.2, -0.4, 0] },
  { key: "ecommerce", label: "E-commerce", build: serviceModels.ecommerce, pos: [0.95, -1.72, 0.7], scale: 0.5, rot: [0.05, -0.3, 0] },
  { key: "marketing", label: "Digital marketing", build: serviceModels.marketing, pos: [-1.45, -1.72, 0.35], scale: 0.46, rot: [0.08, 0.4, 0] },
];

export default function HeroScene({ onHover, source, ...p }: SceneProps & { onHover: (label: string | null) => void; source: React.RefObject<HTMLElement | null> }) {
  return (
    <SceneCanvas {...p} background={brand.charcoal} camera={[0, 0.2, 11]} fov={30} eventSource={source}>
      {(kit) => (
        <>
          <World kit={kit} onHover={onHover} />
          {p.tier === "high" && (
            <Suspense fallback={null}>
              <Effects focus={10.6} />
            </Suspense>
          )}
        </>
      )}
    </SceneCanvas>
  );
}

function World({ kit, onHover }: { kit: Kit; onHover: (l: string | null) => void }) {
  const root = useRef<THREE.Group>(null!);
  const inner = useRef<THREE.Group>(null!);
  const pointer = usePointer();
  const { camera, size } = useThree();
  const centre = useMemo(() => sculpture(kit), [kit]);
  const sats = useMemo(() => satellites.map((s) => ({ ...s, model: s.build(kit) })), [kit]);
  const wide = size.width > 900;
  const start = useRef<number | null>(null);
  useEffect(() => () => [centre, ...sats.map((s) => s.model)].forEach((m) => disposeTree(m.group)), [centre, sats]);

  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime;
    start.current ??= t;
    const e = 1 - Math.pow(1 - Math.min(1, (t - start.current) / 2.2), 4);
    centre.update(t);
    centre.group.rotation.y = 0.18 + Math.sin(t * 0.22) * 0.14 - (1 - e) * 1.2;
    centre.group.position.y = Math.sin(t * 0.5) * 0.06;
    const k = 1 - Math.exp(-dt * 3);
    inner.current.rotation.y += (pointer.current.x * 0.2 - inner.current.rotation.y) * k;
    inner.current.rotation.x += (-pointer.current.y * 0.1 - inner.current.rotation.x) * k;
    // Fit the composition: right-hand half on desktop, full width on phones
    const cam = camera as THREE.PerspectiveCamera;
    const h = 2 * Math.tan((cam.fov * Math.PI) / 360) * 11;
    const w = h * cam.aspect;
    const fit = wide ? Math.min(w * 0.53 / 6, h / 5.9) : Math.min(w / 6.4, h / 5.9);
    root.current.scale.setScalar(fit * (0.9 + 0.1 * e));
    root.current.position.set(wide ? w * 0.225 : 0, wide ? -0.05 : 0, 0);
    const scroll = Math.min(1, window.scrollY / window.innerHeight);
    cam.position.set(pointer.current.x * 0.25, 0.2 + scroll * 1.4, 11 - scroll * 1.6);
    cam.lookAt(0, 0, 0);
  });

  return (
    <>
      <directionalLight position={[-4, 6, 6]} intensity={2.6} castShadow shadow-mapSize={[1024, 1024]} shadow-normalBias={0.04} shadow-radius={5}>
        <orthographicCamera attach="shadow-camera" args={[-7, 7, 6, -6, 0.1, 24]} />
      </directionalLight>
      <pointLight position={[3, -1, 3]} intensity={7} color="#a48dff" distance={9} />
      <group ref={root}>
        <Hall kit={kit} />
        <group ref={inner}>
          <primitive object={centre.group} position={[0.12, 0, 0]} scale={1.02} />
          <Links kit={kit} />
          {sats.map((s, i) => (
            <Satellite key={s.key} s={s} i={i} onHover={onHover} />
          ))}
        </group>
        <Dust count={kit.tier === "high" ? 260 : 90} />
      </group>
    </>
  );
}

function Satellite({ s, i, onHover }: { s: Sat & { model: Model }; i: number; onHover: (l: string | null) => void }) {
  const g = useRef<THREE.Group>(null!);
  const [hot, setHot] = useState(false);
  const start = useRef<number | null>(null);
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime;
    start.current ??= t;
    s.model.update(t);
    const e = 1 - Math.pow(1 - THREE.MathUtils.clamp((t - start.current - 0.25 - i * 0.1) / 1.6, 0, 1), 4);
    g.current.position.set(s.pos[0] * e, s.pos[1] * e + Math.sin(t * 0.55 + i * 1.3) * 0.07, s.pos[2]);
    g.current.rotation.set(s.rot[0] + Math.sin(t * 0.4 + i) * 0.05, s.rot[1] + Math.sin(t * 0.33 + i * 2) * 0.1, 0);
    const target = s.scale * (hot ? 1.16 : 1) * Math.max(0.001, e);
    g.current.scale.setScalar(THREE.MathUtils.damp(g.current.scale.x, target, 7, dt));
  });
  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHot(true);
    onHover(s.label);
  };
  return (
    <group ref={g} scale={0.001}>
      <primitive object={s.model.group} />
      <mesh visible={false} onPointerOver={over} onPointerOut={() => { setHot(false); onHover(null); }}>
        <sphereGeometry args={[1.25, 12, 8]} />
      </mesh>
    </group>
  );
}

/** Fine lines from the sculpture to each satellite, with a light travelling along them. */
function Links({ kit }: { kit: Kit }) {
  const dots = useRef<THREE.InstancedMesh>(null!);
  const curves = useMemo(
    () => satellites.map((s) => {
      const end = new THREE.Vector3(...s.pos);
      const a = end.clone().normalize().multiplyScalar(0.7);
      const mid = a.clone().lerp(end, 0.5).add(new THREE.Vector3(0, 0, -0.35));
      return new THREE.QuadraticBezierCurve3(a, mid, end);
    }), []);
  const geo = useMemo(() => curves.map((c) => new THREE.TubeGeometry(c, 30, 0.007, 6)), [curves]);
  const line = useMemo(() => new THREE.MeshBasicMaterial({ color: "#8f86c9", transparent: true, opacity: 0.45 }), []);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ clock }) => {
    curves.forEach((c, i) => {
      c.getPointAt((clock.elapsedTime * 0.16 + i * 0.17) % 1, v);
      dots.current.setMatrixAt(i, m.makeTranslation(v.x, v.y, v.z));
    });
    dots.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <>
      {geo.map((g, i) => <mesh key={i} geometry={g} material={line} />)}
      <instancedMesh ref={dots} args={[undefined, undefined, satellites.length]} material={kit.cyanGlow} frustumCulled={false}>
        <sphereGeometry args={[0.028, 12, 10]} />
      </instancedMesh>
    </>
  );
}

/** Tall fins and a stepped plinth, so the sculpture sits in a place rather than in empty space. */
function Hall({ kit }: { kit: Kit }) {
  const fins = useMemo(() => {
    const g = new THREE.Group();
    const geo = new RoundedBoxGeometry(0.34, 8.5, 0.12, 2, 0.03);
    const mat = new THREE.MeshStandardMaterial({ color: "#1c1e26", roughness: 0.7, metalness: 0.15, envMapIntensity: 0.45 });
    for (let i = 0; i < 13; i++) {
      const a = (i / 12 - 0.5) * 2.1;
      const m = shadowed(new THREE.Mesh(geo, mat));
      m.position.set(Math.sin(a) * 6, 0, -2.2 - Math.cos(a) * 2.4);
      m.rotation.y = -a + 0.5;
      g.add(m);
    }
    const plinth = new THREE.MeshStandardMaterial({ color: "#20222a", roughness: 0.45, metalness: 0.4 });
    [2.5, 1.9, 1.3].forEach((r, i) => {
      const d = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.12, 72), plinth));
      d.position.set(0, -2.85 + i * 0.12, -0.4);
      g.add(d);
    });
    const lip = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.012, 8, 120), kit.violetGlow);
    lip.rotation.x = Math.PI / 2;
    lip.position.set(0, -2.66, -0.4);
    g.add(lip);
    return g;
  }, [kit]);
  return <primitive object={fins} />;
}

function Dust({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null!);
  const pos = useMemo(() => {
    const a = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      a[i * 3] = (Math.random() - 0.5) * 11;
      a[i * 3 + 1] = (Math.random() - 0.5) * 7;
      a[i * 3 + 2] = Math.random() * 6 - 3;
    }
    return a;
  }, [count]);
  const map = useMemo(() => dotTexture(), []);
  useFrame(({ clock }) => {
    ref.current.rotation.y = clock.elapsedTime * 0.012;
    ref.current.position.y = Math.sin(clock.elapsedTime * 0.15) * 0.15;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[pos, 3]} />
      </bufferGeometry>
      <pointsMaterial map={map} size={0.045} color="#c9cdf5" transparent opacity={0.4} depthWrite={false} sizeAttenuation />
    </points>
  );
}
