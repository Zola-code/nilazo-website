"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { processSteps } from "@/lib/content";
import { Headline } from "../ui/Headline";
import { GlyphIcon } from "../ui/icons";

/** Desktop: a pinned line of tiles that lights up as it passes. Phones and reduced motion: a vertical line. */
export function Process() {
  const root = useRef<HTMLElement>(null);
  const rail = useRef<HTMLOListElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const [step, setStep] = useState(0);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    const show = (p: number) => {
      setStep(Math.min(5, Math.floor(p * 5.99)));
      rail.current!.style.setProperty("--p", String(p));
    };
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const el = rail.current!;
      const dist = () => el.scrollWidth - el.parentElement!.clientWidth;
      const tween = gsap.to(el, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: () => "+=" + dist() * 1.3, pin: true, scrub: 0.5, invalidateOnRefresh: true, onUpdate: (s) => show(s.progress) } });
      trigger.current = tween.scrollTrigger!;
      return () => { trigger.current = null; };
    });
    mm.add("(max-width: 1023px), (prefers-reduced-motion: reduce)", () => {
      ScrollTrigger.create({ trigger: rail.current, start: "top 60%", end: "bottom 60%", onUpdate: (s) => show(s.progress) });
    });
    return () => mm.revert();
  }, []);
  const go = (i: number) => {
    const t = trigger.current;
    if (t) window.scrollTo({ top: t.start + ((t.end - t.start) * (i + 0.02)) / 5, behavior: "smooth" });
  };
  return (
    <section ref={root} id="process" aria-labelledby="process-title" className="overflow-hidden bg-paper py-24 lg:flex lg:h-screen lg:min-h-[42rem] lg:flex-col lg:justify-between lg:pb-12 lg:pt-32 lg:motion-reduce:block lg:motion-reduce:h-auto">
      <div className="wrap flex flex-wrap items-end justify-between gap-8">
        <Headline id="process-title" text="From Vision to Reality." />
        <p className="lead max-w-sm text-muted">Six steps, with your approval at each one before we move to the next.</p>
      </div>
      <div className="wrap mt-14 lg:mt-0">
        <ol ref={rail} className="relative flex flex-col gap-8 lg:w-max lg:flex-row lg:gap-20 lg:motion-reduce:w-auto lg:motion-reduce:flex-col">
          <li aria-hidden className="absolute bottom-10 left-9 top-10 w-1 rounded-full bg-black/10 lg:bottom-auto lg:left-10 lg:right-10 lg:top-1/2 lg:h-1 lg:w-auto lg:motion-reduce:hidden">
            <span className="wire absolute left-0 top-0 h-[calc(var(--p,0)*100%)] w-full lg:h-full lg:w-[calc(var(--p,0)*100%)]" />
          </li>
          {processSteps.map((s, i) => (
            <li key={s.title} className={`tile relative p-7 transition-transform duration-700 ease-[var(--ease-out-soft)] md:p-9 lg:flex lg:h-[min(24rem,46vh)] lg:w-[27rem] lg:flex-col lg:motion-reduce:h-auto lg:motion-reduce:w-auto ${i === step ? "lg:-translate-y-4" : ""}`}>
              <div className="flex items-center justify-between">
                <span className={`grid size-16 place-items-center rounded-2xl transition-colors duration-500 ${i <= step ? "bg-orange text-ink" : "bg-paper text-muted"}`}><GlyphIcon name={s.icon} size={34} /></span>
                <span className="text-[0.85rem] font-medium text-muted">Step {String(i + 1).padStart(2, "0")}</span>
              </div>
              <h3 className="mt-7 text-[clamp(1.54rem,2.72vw,2.45rem)] lg:mt-auto">{s.title}</h3>
              <p className="mt-3 text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
      <div className="wrap hidden grid-cols-6 lg:grid lg:motion-reduce:hidden">
        {processSteps.map((s, i) => (
          <button key={s.title} type="button" onClick={() => go(i)} aria-current={i === step ? "step" : undefined} className={`border-t-2 py-3 text-left text-[0.85rem] transition-colors ${i === step ? "border-orange font-medium text-ink" : "border-line text-muted hover:text-ember"}`}>{s.title}</button>
        ))}
      </div>
    </section>
  );
}
