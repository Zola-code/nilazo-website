"use client";
import { useState } from "react";
import { stack } from "@/lib/content";
import { Headline } from "../ui/Headline";
import { BrandIcon } from "../ui/icons";

export function Stack() {
  const [on, setOn] = useState(0);
  const n = stack.length;
  return (
    <section aria-labelledby="stack-title" className="overflow-hidden bg-charcoal py-24 md:py-40">
      <div className="wrap grid items-center gap-x-14 gap-y-10 lg:grid-cols-12">
        <div className="relative z-10 lg:col-span-6">
          <Headline id="stack-title" text="Powered by Modern Technology." />
          <ul className="mt-10 md:mt-14">
            {stack.map((s, i) => (
              <li key={s.layer} onPointerEnter={(e) => e.pointerType === "mouse" && setOn(i)} className="border-t border-line last:border-b">
                <button type="button" aria-expanded={on === i} aria-controls={`layer-${i}`} onClick={() => setOn(i)} onFocus={() => setOn(i)} className="flex w-full items-baseline justify-between gap-6 py-4 text-left">
                  <span className={`font-display text-2xl font-medium tracking-tight transition-colors md:text-3xl ${on === i ? "text-white" : "text-muted"}`}>{s.layer}</span>
                  <span className={`hidden text-right text-[0.95rem] text-muted transition-opacity sm:block ${on === i ? "opacity-0" : ""}`}>{s.items.slice(0, 2).join(", ")}…</span>
                </button>
                <div id={`layer-${i}`} className="acc" data-open={on === i}>
                  <div>
                    <p className="text-muted">{s.note}</p>
                    <ul className="flex flex-wrap gap-x-7 gap-y-3 pb-6 pt-4">
                      {s.items.map((x) => <li key={x} className="flex items-center gap-2.5"><span className="text-cyan"><BrandIcon name={x} size={22} /></span>{x}</li>)}
                    </ul>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div aria-hidden className="stack3d relative mt-24 h-[21rem] sm:mt-32 sm:h-[30rem] lg:mt-0 lg:col-span-6 lg:h-[42rem]">
          <div className="tower absolute left-1/2 top-[58%] size-56 -translate-x-1/2 -translate-y-1/2 sm:size-80 lg:top-[60%] lg:size-[23rem]" style={{ translate: "-50% -50%" }}>
            {stack.map((s, i) => {
              const level = n - 1 - i;
              const active = on === i;
              // Layers above the chosen one lift clear so its face can be read
              const z = level * 62 + (level > n - 1 - on ? 96 : 0);
              return (
                <div key={s.layer} className="plate" style={{ transform: `translateZ(${z}px)${active ? " translate(-7%, 7%)" : ""}`, background: active ? "var(--b-violet)" : "#20222a", boxShadow: active ? "-3px 3px 0 #5a3ee0, -6px 6px 0 #5a3ee0, -9px 9px 0 #4f35cb, -40px 50px 60px rgba(0,0,0,.45)" : "inset 0 0 0 1px rgba(255,255,255,.13), -3px 3px 0 #15161b, -6px 6px 0 #15161b, -9px 9px 0 #121317, -30px 40px 50px rgba(0,0,0,.35)" }}>
                  <div className="grid h-full grid-cols-2 place-items-center gap-3 p-6 sm:p-10">
                    {s.items.map((x) => (
                      <span key={x} className={`grid size-14 place-items-center rounded-2xl transition-colors duration-500 sm:size-20 ${active ? "bg-white text-charcoal" : "bg-white/[0.07] text-white/70"}`} style={{ transform: "rotateZ(0deg)" }}><BrandIcon name={x} size={34} /></span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
