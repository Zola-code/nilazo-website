"use client";
import { EffectComposer, N8AO, TiltShift2 } from "@react-three/postprocessing";

/** Ambient occlusion and a miniature-photography blur, loaded only on capable desktops. */
export default function Effects() {
  return (
    <EffectComposer multisampling={8}>
      <N8AO aoRadius={0.7} intensity={2.2} distanceFalloff={0.7} halfRes quality="medium" color="#3b3437" />
      <TiltShift2 blur={0.06} taper={0.62} start={[0, 0.5]} end={[1, 0.5]} samples={8} />
    </EffectComposer>
  );
}
