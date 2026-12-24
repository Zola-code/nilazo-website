"use client";
import { lazy, Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { brand } from "@/lib/brand";
import SceneCanvas, { usePointer, type SceneProps } from "./SceneCanvas";
import { disposeTree, type Kit, type Model } from "./kit";
import { serviceModels } from "./models";
import { arm, at, conveyor, halo, lightLine, platform, puck, reliefDashboard, tile, workshop } from "./parts";
import { sculpture } from "./sculpture";
import { glyphTexture } from "./textures";

const Effects = lazy(() => import("./Effects"));

/** The Nilazo mark sits on the hub. Everything a business runs on is wired to it. */
export default function HeroScene({ onHover, source, ...p }: SceneProps & { onHover: (label: string | null) => void; source: React.RefObject<HTMLElement | null> }) {
  return (
    <SceneCanvas {...p} background={brand.paper} camera={[7, 8.6, 14]} fov={24} eventSource={source}>
      {(kit) => (
        <>
          <Floor kit={kit} onHover={onHover} />
          {p.tier === "high" && (
            <Suspense fallback={null}>
              <Effects />
            </Suspense>
          )}
        </>
      )}
    </SceneCanvas>
  );
}

type Zone = { label: string; group: THREE.Group; delay: number };

function build(kit: Kit) {
  const root = new THREE.Group();
  const updates: Model["update"][] = [];
  const zones: Zone[] = [];
  const run = (m: Model) => (updates.push(m.update), m.group);
  const zone = (label: string, x: number, z: number, delay: number, ...o: THREE.Object3D[]) => {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.add(...o);
    root.add(group);
    zones.push({ label, group, delay });
    return group;
  };
  const stand = (o: THREE.Object3D, w = 2.55, d = 2) => {
    const g = new THREE.Group();
    o.position.y = 0.26;
    g.add(platform(kit, w, d), o);
    return g;
  };

  // Hub
  const mark = sculpture(kit);
  mark.group.scale.setScalar(0.66);
  mark.group.position.set(0.12, 1.06, 0);
  const glowPad = halo(5);
  glowPad.position.y = 0.008;
  const hubPad = puck(kit, 1.18);
  root.add(glowPad);
  zone("Your digital partner", 0, 0, 0, hubPad, run(mark));

  // Workshop, conveyor and arms
  const line = run(conveyor(kit, 3));
  line.rotation.y = -Math.PI / 2;
  line.position.set(0, 0, 1.55);
  const arms = [arm(kit, kit.orange), arm(kit, kit.orange)];
  zone("Business automation", -2.1, -4.7, 0.25, workshop(kit, 2.9, 1.8, 2), line,
    at(run(arms[0]), 0.72, 0, 1.75, 0, Math.PI, 0), at(run({ ...arms[1], update: (t) => arms[1].update(t + 2) }), 0.72, 0, 2.6, 0, Math.PI, 0));

  // Dashboard on its base
  const dash = run(reliefDashboard(kit));
  dash.position.set(0, 1.62, 0);
  dash.rotation.x = -0.06;
  zone("Websites and dashboards", 1.95, -2.5, 0.2, at(platform(kit, 2.6, 0.9, 0.2), 0, 0, 0), dash);

  zone("AI intelligence", 2.95, 0.6, 0.3, stand(run(serviceModels.ai(kit))));
  zone("E-commerce", 1.6, 3.35, 0.4, stand(run(serviceModels.ecommerce(kit))));
  zone("Digital marketing", -1.65, 3.35, 0.45, stand(run(serviceModels.marketing(kit))));
  zone("Software development", -2.95, 0.7, 0.35, stand(run(serviceModels.software(kit))));

  const lines = [
    lightLine([[0.45, -0.9], [0.45, -2.5], [0.8, -2.5]]),
    lightLine([[1.15, 0.3], [2, 0.3]]),
    lightLine([[0.55, 0.95], [0.55, 2.7]]),
    lightLine([[-0.6, 0.95], [-0.6, 2.6]], 0.2),
    lightLine([[-1.15, 0.3], [-2, 0.3]]),
    lightLine([[-0.55, -0.95], [-0.55, -1.75], [-2.1, -1.75]]),
    lightLine([[3.9, 0.2], [3.9, -2.5], [3.2, -2.5]], 0.45),
    lightLine([[2.6, 3.5], [3.75, 3.5], [3.75, 1.4]], 0.45),
  ];
  lines.forEach((l) => root.add(l.group));
  // Small tiles sitting on the lines
  const chips = ([["gear", 0.45, -1.7], ["check", 3.9, -1.1], ["mail", 3.75, 2.55], ["bolt", -1.35, -1.75]] as const).map(([k, x, z]) => at(tile(kit, 0.46, 0.46, glyphTexture(k), 0.09), x, 0.07, z, -Math.PI / 2, 0, 0));
  root.add(...chips);
  const spark = new THREE.InstancedMesh(new THREE.SphereGeometry(0.055, 16, 12), kit.glow, lines.length * 2);
  spark.frustumCulled = false;
  root.add(spark);
  const m = new THREE.Matrix4();
  return {
    root,
    zones,
    update(t: number) {
      updates.forEach((u) => u(t));
      mark.group.rotation.y = 0.3 + Math.sin(t * 0.25) * 0.3;
      dash.position.y = 1.62 + Math.sin(t * 0.6) * 0.03;
      lines.forEach((l, i) => [0, 1].forEach((j) => {
        const q = l.path.getPointAt((t * 0.14 + i * 0.21 + j * 0.5) % 1);
        spark.setMatrixAt(i * 2 + j, m.makeTranslation(q.x, 0.06, q.y));
      }));
      spark.instanceMatrix.needsUpdate = true;
    },
  };
}

function Floor({ kit, onHover }: { kit: Kit; onHover: (l: string | null) => void }) {
  const scene = useMemo(() => build(kit), [kit]);
  const pointer = usePointer();
  const { size } = useThree();
  const start = useRef<number | null>(null);
  const eye = useRef(new THREE.Vector2());
  const hot = useRef<THREE.Object3D | null>(null);
  useEffect(() => () => disposeTree(scene.root), [scene]);

  useFrame(({ clock, camera }, dt) => {
    const t = clock.elapsedTime;
    start.current ??= t;
    scene.update(t);
    scene.zones.forEach((z) => {
      const e = 1 - Math.pow(1 - THREE.MathUtils.clamp((t - start.current! - z.delay) / 1.3, 0, 1), 4);
      const lift = hot.current === z.group ? 0.14 : 0;
      z.group.position.y = THREE.MathUtils.damp(z.group.position.y, lift, 7, dt);
      z.group.scale.setScalar(0.6 + 0.4 * e);
      z.group.visible = e > 0;
    });
    const cam = camera as THREE.PerspectiveCamera;
    const wide = size.width > 900;
    const aspect = size.width / size.height;
    eye.current.lerp(pointer.current, 1 - Math.exp(-dt * 2.5));
    const scroll = Math.min(1, window.scrollY / window.innerHeight);
    // Desktop: the scene fills the right-hand side and runs under the header. Phones: centred.
    const k = wide ? Math.max(1.04, 2.32 / aspect) : Math.max(0.98, 1.08 / aspect);
    cam.position.set(4.6 * k + eye.current.x * 0.9, (10.6 + scroll * 1.5) * k - eye.current.y * 0.5, 13.6 * k);
    cam.lookAt(0.35, 0.35, -0.75);
    if (wide) cam.setViewOffset(size.width, size.height, -size.width * 0.235, 0, size.width, size.height);
    else cam.clearViewOffset();
  });
  const find = (o: THREE.Object3D | null): Zone | undefined => {
    for (let n = o; n; n = n.parent) {
      const z = scene.zones.find((x) => x.group === n);
      if (z) return z;
    }
  };
  return (
    <>
      <directionalLight position={[-5.5, 10, 6]} intensity={1.8} castShadow shadow-mapSize={[2048, 2048]} shadow-normalBias={0.035} shadow-radius={6}>
        <orthographicCamera attach="shadow-camera" args={[-9, 9, 8, -8, 0.1, 34]} />
      </directionalLight>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[90, 90]} />
        <shadowMaterial color="#3a3a44" opacity={0.24} />
      </mesh>
      <primitive
        object={scene.root}
        onPointerOver={(e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); const z = find(e.object); hot.current = z?.group ?? null; onHover(z?.label ?? null); }}
        onPointerOut={() => { hot.current = null; onHover(null); }}
      />
    </>
  );
}
