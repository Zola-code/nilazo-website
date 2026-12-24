"use client";
import { DepthOfField, EffectComposer, N8AO } from "@react-three/postprocessing";

/** Ambient occlusion and depth of field, loaded only on capable desktops. */
export default function Effects({ focus }: { focus: number }) {
  return (
    <EffectComposer multisampling={8}>
      <N8AO aoRadius={0.55} intensity={2.4} distanceFalloff={0.8} halfRes quality="medium" />
      <DepthOfField worldFocusDistance={focus} worldFocusRange={3.6} bokehScale={1.5} resolutionScale={0.5} />
    </EffectComposer>
  );
}
