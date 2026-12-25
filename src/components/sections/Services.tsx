"use client";
import { useRef } from "react";
import Link from "next/link";
import { services, type Service, type ServiceId } from "@/lib/content";
import { brand } from "@/lib/brand";
import { prefill } from "@/lib/prefill";
import { track } from "@/lib/analytics";
import { Headline } from "../ui/Headline";
import { Arrow } from "../ui/icons";
import { StageModel, type StageLoader } from "../ui/StageModel";

const load = Object.fromEntries(
  services.map((s) => [s.id, async () => {
    const { onPlatform } = await import("@/three/serviceStage");
    return { build: onPlatform(s.id), background: brand.card, view: { pos: [0, 2.9, 7], look: [0, 0.02, 0], fov: 28 }, rotation: [0, -0.42, 0] };
  }]),
) as Record<ServiceId, StageLoader>;

export function Services() {
  return (
    <section id="services" aria-labelledby="services-title" className="bg-paper py-24 md:py-40">
      <div className="wrap">
        <div className="mb-12 grid gap-6 md:mb-20 lg:grid-cols-12">
          <Headline id="services-title" text="Six ways we move your business forward." className="lg:col-span-8" />
          <p className="lead self-end text-muted lg:col-span-4">Take one service or connect several. Each is delivered by the same team, to the same standard.</p>
        </div>
        <ul className="grid gap-7 lg:grid-cols-12 lg:gap-8">
          {services.map((s, i) => <Card key={s.id} s={s} wide={[0, 3, 4].includes(i)} />)}
        </ul>
      </div>
    </section>
  );
}

function Card({ s, wide }: { s: Service; wide: boolean }) {
  const ref = useRef<HTMLLIElement>(null);
  return (
    <li ref={ref} id={`service-${s.id}`} className={`group flex scroll-mt-24 flex-col overflow-hidden tile ${wide ? "lg:col-span-7" : "lg:col-span-5"}`}>
      <StageModel load={load[s.id]} poster={`service-${s.id}`} hoverTarget={ref} className="aspect-[900/600] w-full lg:aspect-auto lg:min-h-[25rem] lg:flex-1" />
      <div className="flex flex-col p-6 max-lg:flex-1 pt-2 md:p-9 md:pt-3">
        <p className="text-sm text-muted">Service {s.number}</p>
        <h3 className="mt-2 text-[clamp(1.09rem,1.77vw,1.63rem)]">{s.title}</h3>
        <p className="mt-4 max-w-xl text-muted">{s.description}</p>
        <ul className={`mt-7 grid gap-x-8 text-[0.86rem] ${wide ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2"}`}>
          {s.includes.map((x) => <li key={x} className="border-t border-line py-2.5 text-ink">{x}</li>)}
        </ul>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-5 pt-8">
          <p className="text-[0.85rem]"><span className="block text-sm text-muted">Business model</span>{s.model}</p>
          <Link href="/#contact" onClick={() => { prefill({ service: s.formValue }); track("Service CTA", { service: s.title }); }} className="btn btn-ghost !shadow-none !bg-paper group-hover:!bg-orange">
            Discuss {s.short === "AI systems" ? s.short : s.short.toLowerCase()} <Arrow />
          </Link>
        </div>
      </div>
    </li>
  );
}
