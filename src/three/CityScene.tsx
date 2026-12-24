"use client";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { brand } from "@/lib/brand";
import SceneCanvas, { usePointer, type SceneProps } from "./SceneCanvas";
import { city } from "./city";
import { disposeTree, type Kit } from "./kit";

export default function CityScene(p: SceneProps) {
  return (
    <SceneCanvas {...p} tone="blue" background={brand.sky} camera={[9, 8.5, 13]} fov={24}>
      {(kit) => <City kit={kit} />}
    </SceneCanvas>
  );
}

function City({ kit }: { kit: Kit }) {
  const model = useMemo(() => city(kit), [kit]);
  const pointer = usePointer();
  const { size } = useThree();
  const at = useRef(new THREE.Vector2());
  useEffect(() => () => disposeTree(model.group), [model]);
  useFrame(({ clock, camera }, dt) => {
    model.update(clock.elapsedTime);
    at.current.lerp(pointer.current, 1 - Math.exp(-dt * 2.5));
    const k = Math.max(0.92, 1.75 / (size.width / size.height));
    camera.position.set(8.5 + at.current.x * 1.2, 8.8 * k - at.current.y * 0.6, 14 * k);
    camera.lookAt(0.4, 0.5, -1);
  });
  return (
    <>
      <directionalLight position={[-6, 8, 5]} intensity={2.3} color="#fff1e2" castShadow shadow-mapSize={[2048, 2048]} shadow-normalBias={0.03} shadow-radius={4}>
        <orthographicCamera attach="shadow-camera" args={[-9, 9, 9, -9, 0.1, 34]} />
      </directionalLight>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[80, 80]} />
        <shadowMaterial color="#33435f" opacity={0.42} />
      </mesh>
      <primitive object={model.group} />
    </>
  );
}
