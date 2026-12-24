"use client";
import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/asset";
import { useQuality } from "@/three/quality";
import type { StageOptions } from "@/three/stage";

export type StageLoader = () => Promise<Omit<StageOptions, "tier" | "onFirst">>;

/** A small 3D illustration. All of these share one WebGL context (see three/stage.ts). */
export function StageModel({ load, poster, className = "", hoverTarget }: { load: StageLoader; poster: string; className?: string; hoverTarget?: React.RefObject<HTMLElement | null> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const quality = useQuality();
  const [live, setLive] = useState(false);

  useEffect(() => {
    if (quality !== "high" && quality !== "low") return setLive(false);
    let gone = false;
    let handle: Awaited<ReturnType<typeof import("@/three/stage").mountOnStage>> | null = null;
    let visible = false;
    let started = false;
    const start = async () => {
      started = true;
      try {
        const [{ mountOnStage }, options] = await Promise.all([import("@/three/stage"), load()]);
        if (gone || !canvas.current) return;
        const h = await mountOnStage(canvas.current, { ...options, tier: quality, onFirst: () => setLive(true) });
        if (gone) return h.dispose();
        handle = h;
        h.setVisible(visible);
      } catch {
        setLive(false);
      }
    };
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting && !started) start(); }, { rootMargin: "50% 0px" });
    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; handle?.setVisible(visible); });
    near.observe(box.current!);
    seen.observe(box.current!);
    const el = hoverTarget?.current ?? box.current!;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      handle?.setHover(true, ((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
    };
    const out = () => handle?.setHover(false);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", out);
    return () => {
      gone = true;
      near.disconnect();
      seen.disconnect();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", out);
      handle?.dispose();
    };
  }, [quality, load, hoverTarget]);

  return (
    <div ref={box} className={`scene ${className}`} data-live={live} data-scene={poster}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="still" src={asset(`/posters/${poster}.webp`)} alt="" loading="lazy" decoding="async" />
      <canvas ref={canvas} aria-hidden className="live object-cover" />
    </div>
  );
}
