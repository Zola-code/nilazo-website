"use client";
import { lazy, useRef, useState } from "react";
import Link from "next/link";
import { Arrow } from "../ui/icons";
import { Scene } from "../ui/Scene";

const HeroScene = lazy(() => import("@/three/HeroScene"));

export function Hero() {
  const section = useRef<HTMLElement>(null);
  const [hover, setHover] = useState<string | null>(null);
  return (
    <section ref={section} id="home" aria-labelledby="hero-title" className="relative overflow-hidden lg:h-[max(100svh,42rem)] lg:max-h-[70rem]">
      <Scene poster="hero" mobilePoster="hero-m" priority className="!absolute inset-x-0 top-14 h-[50svh] min-h-80 lg:inset-0 lg:h-full">
        {(p) => <HeroScene {...p} source={section} onHover={setHover} />}
      </Scene>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-40 bg-gradient-to-t from-paper to-transparent lg:block" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[calc(3.5rem+50svh-6rem)] h-24 bg-gradient-to-t from-paper to-transparent lg:hidden" />
      <div className="wrap pointer-events-none relative flex flex-col justify-end pb-16 pt-[calc(3.5rem+max(50svh,20rem)-1rem)] lg:h-full lg:justify-center lg:pb-8 lg:pt-24">
        <div className="pointer-events-auto max-w-[43rem]">
          <p className="rise mb-5 text-sm font-medium tracking-[0.04em] text-muted lg:mb-7">DIGITAL SOLUTIONS • AI • TECHNOLOGY</p>
          <h1 id="hero-title" className="rise text-[clamp(1.63rem,3.05vw,3.9rem)] leading-[1.08] lg:max-w-[9.6em]" style={{ animationDelay: "0.08s" }}>We Turn Ideas Into Intelligent Digital Experiences.</h1>
          <p className="rise lead mt-6 max-w-[30rem] lg:max-xl:max-w-[25rem] text-muted lg:mt-8" style={{ animationDelay: "0.18s" }}>From powerful websites and intelligent business systems to AI automation and digital growth, we engineer technology that moves your business forward.</p>
          <div className="rise mt-8 flex flex-col gap-3 sm:flex-row lg:max-[1439px]:flex-col lg:max-[1439px]:items-start lg:mt-10" style={{ animationDelay: "0.28s" }}>
            <Link href="/#contact" className="btn btn-primary">Start Your Project <Arrow /></Link>
            <Link href="/#services" className="btn btn-ghost">Explore Our Solutions</Link>
          </div>
          <p className="rise mt-8 flex items-center gap-3 text-[0.85rem] text-muted" style={{ animationDelay: "0.38s" }}>
            <span aria-hidden className="relative flex size-2.5"><span className="absolute inset-0 rounded-full bg-orange motion-safe:animate-ping" /><span className="relative size-2.5 rounded-full bg-orange" /></span>
            Available for new projects.
          </p>
        </div>
      </div>
      <p aria-hidden className={`absolute bottom-10 right-[clamp(1.25rem,4vw,4rem)] hidden font-display text-xl transition-opacity duration-300 lg:block ${hover ? "opacity-100" : "opacity-0"}`}>{hover ?? "\u00a0"}</p>
    </section>
  );
}
