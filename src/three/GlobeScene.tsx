"use client";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { brand } from "@/lib/brand";
import SceneCanvas, { usePointer, type SceneProps } from "./SceneCanvas";
import land from "./land.json";
import { dotTexture } from "./textures";

const R = 2.4;
const place = (lon: number, lat: number, r = R) => {
  const a = (lat * Math.PI) / 180;
  const b = (lon * Math.PI) / 180;
  return new THREE.Vector3(Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b)).multiplyScalar(r);
};
/** Decorative routes between cities. They illustrate reach, not clients. */
const HOME: [number, number] = [28, -26];
const CITIES: [number, number][] = [[3.4, 6.5], [36.8, -1.3], [31.2, 30], [-0.1, 51.5], [55.3, 25.2], [72.9, 19], [-46.6, -23.5], [-74, 40.7], [103.8, 1.3], [13.4, 52.5]];

export default function GlobeScene(p: SceneProps) {
  return (
    <SceneCanvas {...p} background={brand.charcoal} camera={[0, 0, 9]} fov={32} shadows={false}>
      {() => <Globe tier={p.tier} />}
    </SceneCanvas>
  );
}

function Globe({ tier }: { tier: string }) {
  const g = useRef<THREE.Group>(null!);
  const pointer = usePointer();
  const { size } = useThree();
  const map = useMemo(() => dotTexture(), []);
  const [positions, colors] = useMemo(() => {
    const n = land.length / 2;
    const pos = new Float32Array(n * 3);
    const col = new Float32Array(n * 3);
    const cyan = new THREE.Color(brand.cyan);
    const dim = new THREE.Color("#5d6378");
    const c = new THREE.Color();
    for (let i = 0; i < n; i++) {
      const lon = land[i * 2];
      const lat = land[i * 2 + 1];
      place(lon, lat, R + 0.01).toArray(pos, i * 3);
      const africa = lon > -18 && lon < 51.5 && lat < 37 && lat > -35 && !(lon > 35 && lat > 12.5 && lon > 43 - (lat - 12) * 0.55);
      c.copy(africa ? cyan : dim).toArray(col, i * 3);
    }
    return [pos, col];
  }, []);
  const arcs = useMemo(
    () => CITIES.map((c) => {
      const a = place(...HOME);
      const b = place(...c);
      const d = a.distanceTo(b);
      const m1 = a.clone().lerp(b, 0.25).normalize().multiplyScalar(R + d * 0.32);
      const m2 = a.clone().lerp(b, 0.75).normalize().multiplyScalar(R + d * 0.32);
      const curve = new THREE.CubicBezierCurve3(a, m1, m2, b);
      const geo = new THREE.TubeGeometry(curve, 64, 0.0085, 6);
      return { curve, geo, count: geo.index!.count, end: b };
    }), []);
  const heads = useRef<THREE.InstancedMesh>(null!);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const v = useMemo(() => new THREE.Vector3(), []);
  const rim = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, depthWrite: false,
    uniforms: { c: { value: new THREE.Color(brand.violet) } },
    vertexShader: "varying vec3 n;varying vec3 e;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-p.xyz);gl_Position=projectionMatrix*p;}",
    fragmentShader: "uniform vec3 c;varying vec3 n;varying vec3 e;void main(){float f=pow(clamp(-dot(n,e)*1.55,0.,1.),3.2);gl_FragColor=vec4(c,f*.55);\n#include <colorspace_fragment>\n}",
  }), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    g.current.rotation.set(-0.12 - pointer.current.y * 0.08, -0.42 + Math.sin(t * 0.08) * 0.45 + pointer.current.x * 0.12, 0.08);
    g.current.scale.setScalar(0.86 * Math.min(1, size.width / size.height));
    arcs.forEach((a, i) => {
      const u = (t * 0.14 + i * 0.137) % 1.5;
      const head = Math.min(1, u * 1.6);
      const tail = Math.max(0, Math.min(1, (u - 0.7) * 1.6));
      const s = Math.floor((a.count * tail) / 36) * 36;
      a.geo.setDrawRange(s, Math.max(0, Math.floor((a.count * head) / 36) * 36 - s));
      a.curve.getPoint(head, v);
      heads.current.setMatrixAt(i, m.makeScale(tail < 1 ? 1 : 0, tail < 1 ? 1 : 0, 1).setPosition(v));
    });
    heads.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[-4, 4, 5]} intensity={1.6} />
      <mesh material={rim} scale={0.86 * Math.min(1, size.width / size.height)}><sphereGeometry args={[R * 1.14, 64, 48]} /></mesh>
      <group ref={g}>
        <mesh>
          <sphereGeometry args={[R, 72, 54]} />
          <meshStandardMaterial color="#1a1c25" roughness={0.75} metalness={0.2} envMapIntensity={0.35} />
        </mesh>
        <points>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[positions, 3]} />
            <bufferAttribute attach="attributes-color" args={[colors, 3]} />
          </bufferGeometry>
          <pointsMaterial map={map} size={tier === "high" ? 0.095 : 0.105} vertexColors transparent alphaTest={0.05} depthWrite={false} toneMapped={false} />
        </points>
        {arcs.map((a, i) => (
          <mesh key={i} geometry={a.geo} frustumCulled={false}><meshBasicMaterial color={i % 3 === 1 ? brand.cyan : "#9a82ff"} toneMapped={false} /></mesh>
        ))}
        <instancedMesh ref={heads} args={[undefined, undefined, arcs.length]} frustumCulled={false}>
          <sphereGeometry args={[0.032, 12, 10]} />
          <meshBasicMaterial color="#ffffff" toneMapped={false} />
        </instancedMesh>
        <mesh position={place(...HOME)}><sphereGeometry args={[0.055, 18, 14]} /><meshBasicMaterial color="#ffffff" /></mesh>
      </group>
    </>
  );
}
