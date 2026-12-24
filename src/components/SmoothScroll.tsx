"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
let lenis: Lenis | null = null;

export function scrollToId(id: string) {
  const el = id && id !== "home" ? document.getElementById(id) : document.body;
  if (!el) return false;
  lockScroll(false);
  const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
  const top = id === "home" ? 0 : el.getBoundingClientRect().top + window.scrollY - margin;
  if (lenis) lenis.scrollTo(top, { duration: 1.3, force: true });
  else window.scrollTo({ top, behavior: "instant" });
  return true;
}
export const lockScroll = (on: boolean) => {
  if (lenis) lenis[on ? "stop" : "start"]();
  document.documentElement.style.overflow = on ? "hidden" : "";
};

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches && matchMedia("(pointer: fine)").matches;
    const tick = (t: number) => lenis?.raf(t * 1000);
    if (smooth) {
      lenis = new Lenis({ lerp: 0.11 });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }
    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a[href*='#']") as HTMLAnchorElement | null;
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank") return;
      const url = new URL(a.href);
      if (url.pathname !== location.pathname || url.origin !== location.origin) return;
      const id = url.hash.slice(1);
      if (!scrollToId(id)) return;
      e.preventDefault();
      try {
        history.replaceState(history.state, "", url.hash);
      } catch {
        // Some embedded frames refuse history changes; the scroll still works
      }
      const target = document.getElementById(id);
      if (target) {
        if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
        target.focus({ preventScroll: true });
      }
    };
    document.addEventListener("click", click, true);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => {
      document.removeEventListener("click", click, true);
      gsap.ticker.remove(tick);
      lenis?.destroy();
      lenis = null;
    };
  }, []);
  return <>{children}</>;
}
