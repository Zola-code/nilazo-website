"use client";
import { Component, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { asset } from "@/lib/asset";
import { useQuality } from "@/three/quality";
import type { SceneProps } from "@/three/SceneCanvas";

class Boundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * Holds a 3D scene. The pre-rendered still shows first and stays if 3D is off,
 * unsupported, too slow or fails. The live scene loads when it nears the screen
 * and pauses whenever it leaves.
 */
export function Scene({ poster, mobilePoster, className = "", priority = false, children, onState }: {
  poster: string;
  mobilePoster?: string;
  className?: string;
  priority?: boolean;
  children: (p: SceneProps) => ReactNode;
  onState?: (live: boolean) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const quality = useQuality();
  const [near, setNear] = useState(false);
  const [active, setActive] = useState(false);
  const [live, setLive] = useState(false);
  const [dead, setDead] = useState(false);

  useEffect(() => {
    const el = box.current!;
    const a = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "60% 0px" });
    const b = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: "5% 0px" });
    // Let the page become interactive before the first scene starts compiling
    const start = () => {
      a.observe(el);
      b.observe(el);
    };
    const idle = window.requestIdleCallback ? window.requestIdleCallback(start, { timeout: 900 }) : window.setTimeout(start, 200);
    return () => {
      window.cancelIdleCallback ? window.cancelIdleCallback(idle) : clearTimeout(idle);
      a.disconnect();
      b.disconnect();
    };
  }, []);
  useEffect(() => onState?.(live && !dead), [live, dead, onState]);

  const onReady = useCallback(() => setLive(true), []);
  const kill = useCallback(() => {
    setLive(false);
    setTimeout(() => setDead(true), 900);
  }, []);
  const show = near && !dead && (quality === "high" || quality === "low");
  return (
    <div ref={box} className={`scene ${className}`} data-live={live && show} data-scene={poster}>
      <picture>
        {mobilePoster && <source media="(max-width: 900px)" srcSet={asset(`/posters/${mobilePoster}.webp`)} />}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="still" src={asset(`/posters/${poster}.webp`)} alt="" loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} decoding="async" />
      </picture>
      {show && (
        <div className="live">
          <Boundary onError={kill}>
            <Suspense fallback={null}>{children({ tier: quality, active, onReady, onSlow: kill })}</Suspense>
          </Boundary>
        </div>
      )}
    </div>
  );
}
