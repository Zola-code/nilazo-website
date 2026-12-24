"use client";
import Link from "next/link";
import { engagements } from "@/lib/content";
import { prefill } from "@/lib/prefill";
import { track } from "@/lib/analytics";
import { Headline } from "../ui/Headline";
import { Arrow } from "../ui/icons";

export function Engagement() {
  return (
    <section aria-labelledby="engage-title" className="light py-24 md:py-40">
      <div className="wrap">
        <Headline id="engage-title" text="Let's Find the Right Solution for Your Business." className="max-w-[17ch]" />
        <ul className="mt-14 grid gap-5 md:mt-20 lg:grid-cols-3 lg:gap-0">
          {engagements.map((e, i) => {
            const mid = i === 1;
            return (
              <li key={e.name} className={`flex flex-col rounded-3xl p-7 md:p-10 ${mid ? "bg-charcoal text-white lg:-my-5 lg:py-16" : `bg-white ${i ? "lg:rounded-l-none" : "lg:rounded-r-none"}`}`}>
                <h3 className="text-4xl md:text-5xl">{e.name}</h3>
                <p className={`mt-5 min-h-[5em] ${mid ? "text-white/75" : "text-ink-muted"}`}>{e.for}</p>
                <ul className="mb-10 mt-6">
                  {e.fits.map((f) => <li key={f} className={`border-t py-3 ${mid ? "border-line" : "border-black/10"}`}>{f}</li>)}
                </ul>
                <Link href="/#contact" aria-label={`Request a custom quote: ${e.name}`} onClick={() => { prefill({ engagement: e.name }); track("Quote CTA", { engagement: e.name }); }} className={`btn mt-auto w-full ${mid ? "btn-primary" : "btn-ink"}`}>Request a Custom Quote <Arrow /></Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
