"use client";
import { lazy, useEffect, useRef, useState } from "react";
import { principles } from "@/lib/content";
import { Headline } from "../ui/Headline";
import { Scene } from "../ui/Scene";

const AboutScene = lazy(() => import("@/three/AboutScene"));

export function About() {
  const track = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const [stage, setStage] = useState(0);
  const [long, setLong] = useState(false);
  useEffect(() => {
    const on = () => {
      const r = track.current!.getBoundingClientRect();
      const run = r.height - window.innerHeight;
      // On short tracks (phones) follow the element through the screen instead
      const p = run > 200 ? -r.top / run : (window.innerHeight * 0.75 - r.top) / (r.height * 0.95);
      setLong(run > 200);
      progress.current = Math.min(1, Math.max(0, p));
      setStage(progress.current < 0.3 ? 0 : progress.current < 0.68 ? 1 : 2);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, []);
  return (
    <section id="about" aria-labelledby="about-title" className="light">
      <div className="wrap grid gap-8 pb-10 pt-24 md:pb-16 md:pt-40 lg:grid-cols-12">
        <Headline id="about-title" text="We Don't Just Build Digital Products. We Build Business Advantages." className="lg:col-span-8" />
        <p className="lead self-end text-ink-muted lg:col-span-4">Nilazo is a digital solutions agency focused on helping businesses succeed in an increasingly connected world. We combine software engineering, artificial intelligence, strategic thinking and creative design to develop solutions that solve real business problems.</p>
      </div>
      <div ref={track} className="lg:motion-safe:h-[270vh]">
        <div className="wrap grid items-center gap-x-10 pb-20 lg:sticky lg:top-0 lg:h-screen lg:grid-cols-12 lg:pb-0">
          <Scene poster="about" className="feather-x h-[78vw] max-h-[34rem] w-full max-lg:-mx-5 max-lg:!w-[calc(100%+2.5rem)] lg:order-2 lg:col-span-8 lg:h-[86vh] lg:max-h-none">
            {(p) => <AboutScene {...p} progress={progress} />}
          </Scene>
          <ol className="lg:col-span-4">
            {principles.map((p, i) => {
              const on = !long || stage === i;
              return (
                <li key={p.title} className="border-t border-black/15 py-6 last:border-b lg:py-8">
                  <p className={`mb-1 text-sm transition-colors duration-500 ${on ? "text-violet" : "text-ink-muted"}`}>{p.stage}</p>
                  <h3 className={`font-display text-[clamp(1.7rem,2.6vw,2.5rem)] transition-colors duration-500 ${on ? "text-ink" : "text-ink/45"}`}>{p.title}</h3>
                  <p className={`mt-2 max-w-sm transition-colors duration-500 ${on ? "text-ink-muted" : "text-ink-muted/70"}`}>{p.text}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
