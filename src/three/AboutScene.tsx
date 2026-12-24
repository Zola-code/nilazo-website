"use client";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { brand } from "@/lib/brand";
import SceneCanvas, { usePointer, type SceneProps } from "./SceneCanvas";
import { box, disposeTree, screen, slab, smooth, type Kit } from "./kit";
import { bag, phone, windowPanel } from "./models";
import * as tex from "./textures";

type Pose = [number, number, number, number, number, number, number]; // x y z rx ry rz scale
/** One idea splits into layers of a system, then settles into a working ecosystem. */
export default function AboutScene({ progress, ...p }: SceneProps & { progress: React.RefObject<number> }) {
  return (
    <SceneCanvas {...p} tone="light" background={brand.paper} camera={[0, 0.4, 9]} fov={30}>
      {(kit) => <Transformation kit={kit} progress={progress} />}
    </SceneCanvas>
  );
}

const layer = (i: number): Pose => [0, 1.25 - i * 0.62, 0, -1.05, 0, 0.62, 1];

function pieces(kit: Kit): { o: THREE.Object3D; mid: Pose; end: Pose; delay: number }[] {
  const tile = (kind: Parameters<typeof tex.glyphTexture>[0], bg: string, fg: string) => {
    const g = new THREE.Group();
    g.add(slab(0.56, 0.56, 0.07, 0.12, kit.white));
    g.add(screen(0.48, 0.48, 0.1, tex.glyphTexture(kind, bg, fg), 0.04));
    return g;
  };
  return [
    { o: windowPanel(kit, tex.siteTexture(), 2.3, 1.52), mid: layer(0), end: [-1.15, 0.62, -0.7, 0, 0.34, 0, 1], delay: 0 },
    { o: windowPanel(kit, tex.dashboardTexture(), 2.3, 1.52), mid: layer(1), end: [1.25, 0.75, -1.05, 0, -0.32, 0, 0.98], delay: 0.03 },
    { o: windowPanel(kit, tex.codeTexture(), 2.3, 1.52), mid: layer(2), end: [1.62, -0.78, -0.25, 0, -0.38, 0, 0.62], delay: 0.06 },
    { o: windowPanel(kit, tex.chatTexture(), 1.27, 1.52), mid: layer(3), end: [-1.62, -0.72, 0.15, 0, 0.42, 0, 0.72], delay: 0.09 },
    { o: phone(kit, 2.3), mid: [0, -1.25, 0, -1.05, 0, 0.62, 0.9], end: [0, -0.08, 0.55, 0, -0.12, 0, 1], delay: 0.04 },
    { o: bag(kit), mid: [-0.5, 1.72, 0.2, -0.4, 0.6, 0, 0.4], end: [0.78, -0.88, 1.05, 0, -0.45, 0, 0.68], delay: 0.1 },
    { o: tile("heart", "#ffffff", brand.orange), mid: [0.5, 1.72, 0.2, -1.05, 0, 0.62, 0.7], end: [-0.72, 0.32, 1.05, 0, 0.2, 0, 0.82], delay: 0.12 },
    { o: tile("check", brand.orange, "#ffffff"), mid: [1.45, 0.4, 0.2, -1.05, 0, 0.62, 0.6], end: [0.76, 0.42, 1.1, 0, -0.2, 0, 0.72], delay: 0.14 },
    { o: tile("bolt", "#4a4b52", "#ffffff"), mid: [-1.45, 0.1, 0.2, -1.05, 0, 0.62, 0.6], end: [-0.74, -0.62, 1.2, 0, 0.25, 0, 0.62], delay: 0.16 },
    { o: box(0.42, 0.34, 0.42, 0.03, kit.white), mid: [1.3, -0.8, 0.3, 0.3, 0.6, 0, 0.7], end: [-0.95, -1.18, 0.9, 0, 0.5, 0, 0.85], delay: 0.1 },
    { o: box(0.3, 0.3, 0.3, 0.03, kit.grey), mid: [-1.3, -0.9, 0.3, 0.3, 0.6, 0, 0.7], end: [1.28, -1.2, 0.75, 0, 0.3, 0, 0.9], delay: 0.12 },
  ];
}

function Transformation({ kit, progress }: { kit: Kit; progress: React.RefObject<number> }) {
  const parts = useMemo(() => pieces(kit), [kit]);
  const root = useRef<THREE.Group>(null!);
  const idea = useRef<THREE.Mesh>(null!);
  const halo = useRef<THREE.Group>(null!);
  const pointer = usePointer();
  const p = useRef(0);
  const { size } = useThree();
  useEffect(() => () => parts.forEach((x) => disposeTree(x.o)), [parts]);
  const start: Pose = [0, 0, 0, -0.5, 1.2, 0.6, 0.02];
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime;
    p.current = THREE.MathUtils.damp(p.current, progress.current ?? 0, 5, dt);
    const k = p.current;
    parts.forEach(({ o, mid, end, delay }, i) => {
      const a = smooth(0.12 + delay, 0.42 + delay * 0.6, k);
      const b = smooth(0.54 + delay, 0.82 + delay, k);
      const v = start.map((s, j) => THREE.MathUtils.lerp(THREE.MathUtils.lerp(s, mid[j], a), end[j], b));
      o.position.set(v[0], v[1] + Math.sin(t * 0.7 + i) * 0.03 * a, v[2]);
      o.rotation.set(v[3], v[4], v[5]);
      o.scale.setScalar(v[6]);
      o.visible = a > 0.001;
    });
    const gone = smooth(0.14, 0.4, k);
    idea.current.scale.setScalar(Math.max(0.001, (1 - gone) * (1 + Math.sin(t * 1.2) * 0.03)));
    halo.current.scale.setScalar(1 + gone * 1.8);
    halo.current.rotation.set(1.1 + Math.sin(t * 0.3) * 0.1, t * 0.12, 0);
    halo.current.visible = gone < 0.98;
    halo.current.children.forEach((c) => (((c as THREE.Mesh).material as THREE.MeshStandardMaterial).opacity = 1 - gone));
    root.current.rotation.y += (pointer.current.x * 0.16 - root.current.rotation.y) * 0.05;
    root.current.rotation.x += (-pointer.current.y * 0.07 - root.current.rotation.x) * 0.05;
    root.current.scale.setScalar(Math.min(1.12, (size.width / size.height) * 0.96));
  });
  return (
    <>
      <directionalLight position={[-4, 6, 6]} intensity={1.8} castShadow shadow-mapSize={[2048, 2048]} shadow-normalBias={0.03} shadow-radius={7}>
        <orthographicCamera attach="shadow-camera" args={[-5, 5, 5, -5, 0.1, 24]} />
      </directionalLight>
      <group ref={root}>
        <mesh ref={idea} castShadow material={kit.glow}>
          <icosahedronGeometry args={[0.62, 12]} />
        </mesh>
        <group ref={halo}>
          {[1, 1.28, 1.56].map((r, i) => (
            <mesh key={r} rotation={[i * 0.5, i * 0.8, 0]}>
              <torusGeometry args={[r, 0.012, 10, 120]} />
              <meshStandardMaterial color={i === 1 ? brand.orange : "#a4a6ae"} transparent roughness={0.4} />
            </mesh>
          ))}
        </group>
        {parts.map((x, i) => <primitive key={i} object={x.o} />)}
      </group>
      <mesh position={[0, -1.75, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[30, 12]} />
        <shadowMaterial color="#3a3a44" opacity={0.24} />
      </mesh>
    </>
  );
}
