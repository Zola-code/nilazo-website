"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { capabilities } from "@/lib/content";
import { Headline } from "../ui/Headline";

export function Capabilities() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(root);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>("[data-row]").forEach((row, i) => {
        gsap.fromTo(row, { xPercent: i % 2 ? -34 : 0 }, { xPercent: i % 2 ? 0 : -34, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: 0.6 } });
      });
      gsap.utils.toArray<HTMLElement>("[data-cap]").forEach((el) => {
        gsap.fromTo(el, { color: "#4a4d58" }, { color: "#ffffff", scrollTrigger: { trigger: el, start: "top 88%", end: "top 45%", scrub: true } });
      });
    });
    return () => mm.revert();
  }, []);
  const rows = [capabilities.slice(0, 3), capabilities.slice(3)];
  return (
    <section ref={root} aria-labelledby="cap-title" className="overflow-hidden border-t border-line bg-charcoal py-20 md:py-32">
      <div className="wrap"><Headline id="cap-title" text="Technology That Moves Businesses Forward." className="max-w-[14ch]" /></div>
      <ul className="mt-12 md:mt-20">
        {rows.map((r, i) => (
          <li key={i} className="border-t border-line last:border-b">
            <ul data-row className="flex w-max font-display text-[clamp(2.6rem,8.5vw,8.5rem)] font-medium leading-none tracking-[-0.045em]">
              {/* Repeated once for travel; the copy is hidden from assistive technology */}
              {[...r, ...r].map((c, j) => (
                <li key={j} data-cap aria-hidden={j >= r.length || undefined} className="flex items-center whitespace-nowrap py-[0.24em] pr-[0.35em]">
                  {c}
                  <span aria-hidden className={`ml-[0.35em] inline-block size-[0.16em] ${j % 2 ? "rounded-full bg-cyan" : "bg-violet"}`} />
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}
