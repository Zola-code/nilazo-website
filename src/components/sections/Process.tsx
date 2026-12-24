"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { processSteps } from "@/lib/content";
import { scrollToId } from "../SmoothScroll";
import { Headline } from "../ui/Headline";

/** Desktop: a pinned horizontal timeline. Phones and reduced motion: a vertical one. */
export function Process() {
  const root = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLOListElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const [step, setStep] = useState(0);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const el = trackRef.current!;
      const dist = () => el.scrollWidth - el.parentElement!.clientWidth;
      const tl = gsap.to(el, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: () => "+=" + dist() * 1.15, pin: true, scrub: 0.5, invalidateOnRefresh: true, onUpdate: (s) => { setStep(Math.min(5, Math.floor(s.progress * 5.99))); line.current!.style.transform = `scaleX(${s.progress})`; } } });
      trigger.current = tl.scrollTrigger!;
      return () => { trigger.current = null; };
    });
    mm.add("(max-width: 1023px), (prefers-reduced-motion: reduce)", () => {
      ScrollTrigger.create({ trigger: trackRef.current, start: "top 60%", end: "bottom 60%", onUpdate: (s) => { setStep(Math.min(5, Math.floor(s.progress * 5.99))); trackRef.current!.style.setProperty("--p", String(s.progress)); } });
    });
    return () => mm.revert();
  }, []);
  const go = (i: number) => {
    const t = trigger.current;
    if (t) window.scrollTo({ top: t.start + ((t.end - t.start) * (i + 0.02)) / 5, behavior: "smooth" });
    else scrollToId(`step-${i + 1}`);
  };
  return (
    <section ref={root} id="process" aria-labelledby="process-title" className="overflow-hidden bg-charcoal py-24 lg:flex lg:h-screen lg:min-h-[40rem] lg:flex-col lg:justify-between lg:pb-14 lg:pt-32 lg:motion-reduce:block lg:motion-reduce:h-auto">
      <div className="wrap flex flex-wrap items-end justify-between gap-8">
        <Headline id="process-title" text="From Vision to Reality." />
        <p className="lead max-w-sm text-muted">Six steps, with your approval at each one before we move to the next.</p>
      </div>
      <div className="wrap mt-12 lg:mt-0">
        <ol ref={trackRef} className="relative flex flex-col lg:w-max lg:flex-row lg:motion-reduce:w-auto lg:motion-reduce:flex-col">
          <div aria-hidden className="absolute bottom-0 left-0 top-0 w-px bg-line lg:hidden lg:motion-reduce:block"><div className="h-full w-full origin-top bg-violet" style={{ transform: "scaleY(var(--p, 0))" }} /></div>
          {processSteps.map((s, i) => (
            <li key={s.title} id={`step-${i + 1}`} className="py-8 pl-8 lg:w-[min(46vw,42rem)] lg:py-0 lg:pl-0 lg:pr-16 lg:motion-reduce:w-auto lg:motion-reduce:py-8 lg:motion-reduce:pl-8">
              <p className={`text-[0.95rem] font-medium transition-colors duration-500 ${i <= step ? "text-cyan" : "text-muted"}`}>Step {String(i + 1).padStart(2, "0")}</p>
              <h3 className={`mt-3 text-[clamp(3rem,8.4vw,8.5rem)] font-medium !leading-[0.95] tracking-[-0.05em] transition-colors duration-500 ${i === step ? "text-white" : "text-white/45"}`}>{s.title}</h3>
              <p className={`lead mt-5 max-w-md transition-colors duration-500 ${i === step ? "text-white/85" : "text-muted"}`}>{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
      <div className="wrap hidden lg:block lg:motion-reduce:hidden">
        <div className="relative h-0.5 bg-line"><div ref={line} className="h-full origin-left bg-violet" style={{ transform: "scaleX(0)" }} /></div>
        <div className="mt-2 grid grid-cols-6">
          {processSteps.map((s, i) => (
            <button key={s.title} type="button" onClick={() => go(i)} aria-current={i === step ? "step" : undefined} className={`py-3 text-left text-[0.95rem] transition-colors ${i === step ? "text-white" : "text-muted hover:text-white"}`}>{s.title}</button>
          ))}
        </div>
      </div>
    </section>
  );
}
