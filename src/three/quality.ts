"use client";
import { useEffect, useState } from "react";
import type { Tier } from "./kit";

export type Quality = "pending" | "off" | Tier;
let cached: Quality | null = null;

/** Decides how much 3D this visitor gets. "off" shows the pre-rendered still instead. */
export function detectQuality(): Exclude<Quality, "pending"> {
  const forced = new URLSearchParams(location.search).get("3d");
  if (forced === "off" || forced === "low" || forced === "high") return forced;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return "off";
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return "off";
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2");
    if (!gl) return "off";
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    return "off";
  }
  const small = matchMedia("(max-width: 900px)").matches || matchMedia("(pointer: coarse)").matches;
  if (small || (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) < 4) return "low";
  return "high";
}

export function useQuality(): Quality {
  const [q, setQ] = useState<Quality>("pending");
  useEffect(() => {
    cached ??= detectQuality();
    setQ(cached);
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => {
      cached = detectQuality();
      setQ(cached);
    };
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return q;
}

export const isForced = () => typeof location !== "undefined" && new URLSearchParams(location.search).has("3d");
