"use client";
import { useState } from "react";
import { faqs } from "@/lib/content";
import { Headline } from "../ui/Headline";

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" aria-labelledby="faq-title" className="light pb-24 md:pb-40">
      <div className="wrap grid gap-10 border-t border-black/15 pt-20 md:pt-28 lg:grid-cols-12">
        <Headline id="faq-title" text="Questions, answered." className="lg:col-span-5" />
        <ul className="lg:col-span-7">
          {faqs.map((f, i) => (
            <li key={f.q} className="border-b border-black/15 first:border-t">
              <h3>
                <button type="button" id={`q-${i}`} aria-expanded={open === i} aria-controls={`a-${i}`} onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between gap-6 py-5 text-left text-[1.2rem] tracking-tight md:py-6 md:text-2xl">
                  {f.q}
                  <span aria-hidden className={`relative size-5 flex-none transition-transform duration-500 ${open === i ? "rotate-180 text-violet" : ""}`}>
                    <span className="absolute left-0 top-1/2 h-0.5 w-full -translate-y-1/2 bg-current" />
                    <span className={`absolute left-1/2 top-0 h-full w-0.5 -translate-x-1/2 bg-current transition-transform duration-500 ${open === i ? "scale-y-0" : ""}`} />
                  </span>
                </button>
              </h3>
              <div id={`a-${i}`} role="region" aria-labelledby={`q-${i}`} className="acc" data-open={open === i}>
                <div><p className="max-w-2xl pb-7 text-ink-muted">{f.a}</p></div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
