"use client";
import { useEffect, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { createKit, studioEnv, type Kit, type Tier, type Tone } from "./kit";
import { isForced } from "./quality";

export type SceneProps = { tier: Tier; active: boolean; onReady: () => void; onSlow: () => void };

/** The R3F canvas every large scene shares: environment, exposure, pausing and a frame-rate guard. */
export default function SceneCanvas({ tier, tone = "light", active, background, fov = 32, camera, shadows = true, onReady, onSlow, children, eventSource }: SceneProps & {
  tone?: Tone;
  background: string;
  fov?: number;
  camera: [number, number, number];
  shadows?: boolean;
  children: (kit: Kit) => ReactNode;
  eventSource?: React.RefObject<HTMLElement | null>;
}) {
  const kit = useMemo(() => createKit(tier, tone), [tier, tone]);
  return (
    <Canvas
      aria-hidden
      frameloop={active ? "always" : "never"}
      dpr={tier === "high" ? [1, 1.75] : [1, 1.4]}
      shadows={shadows ? "percentage" : false}
      camera={{ position: camera, fov, near: 0.1, far: 60 }}
      gl={{ antialias: true, powerPreference: "high-performance", toneMapping: THREE.LinearToneMapping, toneMappingExposure: 1 }}
      eventSource={eventSource as React.RefObject<HTMLElement>}
      eventPrefix={eventSource ? "client" : "offset"}
      style={{ touchAction: "pan-y" }}
    >
      <color attach="background" args={[background]} />
      <hemisphereLight args={["#ffffff", tone === "blue" ? "#8ea3c2" : "#d9d5d2", tone === "blue" ? 0.9 : 0.85]} />
      <Env tone={tone} />
      <Guard onReady={onReady} onSlow={onSlow} />
      {children(kit)}
    </Canvas>
  );
}

function Env({ tone }: { tone: Tone }) {
  const { gl, scene } = useThree();
  useEffect(() => {
    const t = studioEnv(gl, tone);
    scene.environment = t;
    scene.environmentIntensity = 0.62;
    return () => {
      scene.environment = null;
      t.dispose();
    };
  }, [gl, scene, tone]);
  return null;
}

/** Tells the page when the first frames are up, and gives up on 3D if the device cannot keep pace. */
function Guard({ onReady, onSlow }: { onReady: () => void; onSlow: () => void }) {
  const s = useRef({ n: 0, sum: 0, dropped: false });
  const setDpr = useThree((st) => st.setDpr);
  useFrame((_, dt) => {
    const c = s.current;
    c.n++;
    if (c.n === 3) onReady();
    if (c.n < 40 || dt > 0.5) return;
    c.sum += dt;
    if ((c.n - 40) % 90 !== 0 || c.n === 40) return;
    const fps = 90 / c.sum;
    c.sum = 0;
    if (isForced()) return;
    if (fps < 40 && !c.dropped) {
      c.dropped = true;
      setDpr(1);
    } else if (fps < 18) onSlow();
  });
  return null;
}

export function usePointer() {
  const p = useRef(new THREE.Vector2());
  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches) return;
    const on = (e: PointerEvent) => p.current.set((e.clientX / innerWidth) * 2 - 1, -((e.clientY / innerHeight) * 2 - 1));
    window.addEventListener("pointermove", on, { passive: true });
    return () => window.removeEventListener("pointermove", on);
  }, []);
  return p;
}
