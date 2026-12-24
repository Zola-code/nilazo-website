"use client";
import { useEffect, useRef, useState } from "react";
import { capabilities } from "@/lib/content";
import { Headline } from "../ui/Headline";
import { GlyphIcon } from "../ui/icons";

/** Six capability tiles wired together. The current runs along the wire as you scroll. */
export function Capabilities() {
  const row = useRef<HTMLUListElement>(null);
  const [p, setP] = useState(1);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const on = () => {
      const r = row.current!.getBoundingClientRect();
      const h = window.innerHeight;
      setP(Math.round(Math.min(1, Math.max(0, (h * 0.92 - r.top) / (h * 0.3 + r.height * 0.7))) * 100) / 100);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <section aria-labelledby="cap-title" className="bg-paper py-20 md:py-32">
      <div className="wrap">
        <Headline id="cap-title" text="Technology That Moves Businesses Forward." className="max-w-[15ch]" />
        <ul ref={row} className="relative mt-14 grid gap-7 md:mt-24 lg:grid-cols-6 lg:gap-0">
          <li aria-hidden className="absolute bottom-10 left-10 top-10 w-1 rounded-full bg-black/10 lg:bottom-auto lg:left-[8.33%] lg:right-[8.33%] lg:top-[3.6rem] lg:h-1 lg:w-auto">
            <span className="wire absolute left-0 top-0 h-[var(--p)] w-full lg:h-full lg:w-[var(--p)]" style={{ "--p": `${p * 100}%` } as React.CSSProperties} />
          </li>
          {capabilities.map((c, i) => {
            const on = p >= i / 5 - 0.01;
            return (
              <li key={c.label} className="relative flex items-center gap-6 lg:flex-col lg:gap-7 lg:text-center">
                <span className={`tile-sm grid size-20 flex-none place-items-center transition-colors duration-500 lg:size-[7.2rem] lg:!rounded-[1.7rem] ${on ? "text-ember" : "text-silver"}`}><GlyphIcon name={c.icon} size={44} /></span>
                <span className={`font-display text-2xl font-medium leading-tight tracking-tight transition-colors duration-500 lg:max-w-[9ch] lg:text-[1.55rem] ${on ? "text-ink" : "text-muted"}`}>{c.label}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
