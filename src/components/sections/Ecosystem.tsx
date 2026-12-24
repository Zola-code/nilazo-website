"use client";
import { lazy, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { services, type ServiceId } from "@/lib/content";
import { Headline } from "../ui/Headline";
import { Scene } from "../ui/Scene";

const EcosystemScene = lazy(() => import("@/three/EcosystemScene"));

export function Ecosystem() {
  const [selected, setSelected] = useState<ServiceId | null>(null);
  const [live, setLive] = useState(false);
  const labels = useRef<Record<string, HTMLElement | null>>({});
  const s = services.find((x) => x.id === selected);
  const choose = (id: ServiceId | null) => setSelected((c) => (c === id ? null : id));
  return (
    <section aria-labelledby="eco-title" className="light relative overflow-hidden">
      <div className="wrap relative z-10 grid gap-6 pt-24 md:pt-32 lg:grid-cols-12">
        <Headline id="eco-title" text="One Partner. Endless Digital Possibilities." className="lg:col-span-8" />
        <p className="lead self-end text-ink-muted lg:col-span-4">Every service connects to the others. Choose one to see what it works with.</p>
      </div>
      <div className="relative">
        <Scene poster="ecosystem" onState={setLive} className="feather-x h-[92vw] max-h-[46rem] min-h-[24rem] w-full lg:h-[78vh]">
          {(p) => <EcosystemScene {...p} selected={selected} onSelect={choose} labels={labels} />}
        </Scene>
        {live && (
          <div className="pointer-events-none absolute inset-0 hidden overflow-hidden md:block">
            {services.map((x) => (
              <button key={x.id} type="button" tabIndex={-1} aria-hidden ref={(el) => { labels.current[x.id] = el; }} onClick={() => choose(x.id)} className={`pointer-events-auto absolute left-0 top-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${selected === x.id ? "bg-violet text-white" : "bg-white text-ink hover:bg-ink hover:text-white"}`}>{x.short}</button>
            ))}
          </div>
        )}
      </div>
      <div className="wrap relative z-10 pb-20 md:pb-28">
        <div role="group" aria-label="Services in the ecosystem" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 md:mx-0 md:flex-wrap md:px-0">
          {services.map((x) => (
            <button key={x.id} type="button" aria-pressed={selected === x.id} onClick={() => choose(x.id)} className={`min-h-12 flex-none rounded-xl px-5 font-medium transition-colors ${selected === x.id ? "bg-violet text-white" : s?.connects.includes(x.id) ? "bg-ink text-white" : "bg-white text-ink hover:bg-ink hover:text-white"}`}>{x.short}</button>
          ))}
        </div>
        <div aria-live="polite" className="mt-8 min-h-56 md:min-h-40">
          <AnimatePresence mode="wait">
            <motion.div key={selected ?? "none"} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.28 }}>
              {s ? (
                <div className="grid gap-x-10 gap-y-4 md:grid-cols-12">
                  <h3 className="text-3xl md:col-span-4 md:text-4xl">{s.title}</h3>
                  <p className="text-ink-muted md:col-span-4">{s.description}</p>
                  <div className="md:col-span-4">
                    <p>{s.together}</p>
                    <p className="mt-3 text-sm text-ink-muted">Works with {s.connects.map((c) => services.find((x) => x.id === c)!.short.replace(/^(?!AI|E-)(.)/, (m) => m.toLowerCase())).join(", ")}</p>
                  </div>
                </div>
              ) : (
                <p className="max-w-[24ch] font-serif text-[clamp(1.9rem,3.4vw,3rem)] italic leading-[1.1]">Six services, one team, and a single plan that ties them together.</p>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
