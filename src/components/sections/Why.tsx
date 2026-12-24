"use client";
import { brand } from "@/lib/brand";
import { reasons } from "@/lib/content";
import { Headline } from "../ui/Headline";
import { StageModel, type StageLoader } from "../ui/StageModel";

const load: StageLoader = async () => {
  const { sculpture } = await import("@/three/sculpture");
  return { build: sculpture, background: brand.paper, view: { pos: [0, 0.1, 5.4], look: [-0.1, 0, 0], fov: 32 }, rotation: [0.05, 0.42, 0] };
};

export function Why() {
  return (
    <section aria-labelledby="why-title" className="bg-paper py-24 md:py-40">
      <div className="wrap grid gap-x-14 gap-y-12 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="lg:sticky lg:top-28">
            <Headline id="why-title" text="Your Business Deserves More Than Ordinary Technology." />
            <StageModel load={load} poster="why" className="feather mt-8 aspect-[900/640] w-full" />
          </div>
        </div>
        <ul className="relative space-y-7 lg:col-span-6 lg:space-y-9 lg:pt-28">
          <li aria-hidden className="wire absolute bottom-16 left-1/2 top-16 w-1 lg:top-40" />
          {reasons.map((r, i) => (
            <li key={r.title} className={`tile relative p-7 md:p-9 ${i % 2 ? "lg:ml-[18%]" : "lg:mr-[18%]"}`}>
              <h3 className="text-[clamp(1.6rem,2.5vw,2.35rem)]">{r.title}</h3>
              <p className="mt-3 max-w-md text-muted">{r.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
