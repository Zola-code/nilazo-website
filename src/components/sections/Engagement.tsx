"use client";
import Link from "next/link";
import { engagements } from "@/lib/content";
import { prefill } from "@/lib/prefill";
import { track } from "@/lib/analytics";
import { Headline } from "../ui/Headline";
import { Arrow } from "../ui/icons";

export function Engagement() {
  return (
    <section aria-labelledby="engage-title" className="bg-paper py-24 md:py-40">
      <div className="wrap">
        <Headline id="engage-title" text="Let's Find the Right Solution for Your Business." className="max-w-[17ch]" />
        <ul className="mt-14 grid gap-5 md:mt-20 lg:grid-cols-3 lg:gap-8">
          {engagements.map((e, i) => {
            const mid = i === 1;
            return (
              <li key={e.name} className={`tile relative flex flex-col p-7 md:p-10 ${mid ? "lg:-my-5 lg:py-16" : ""}`}>
                <h3 className="text-4xl md:text-5xl">{e.name}</h3>
                <p className={`mt-5 min-h-[5em] text-muted`}>{e.for}</p>
                <ul className="mb-10 mt-6">
                  {e.fits.map((f) => <li key={f} className={`border-t py-3 border-line`}>{f}</li>)}
                </ul>
                <Link href="/#contact" aria-label={`Request a custom quote: ${e.name}`} onClick={() => { prefill({ engagement: e.name }); track("Quote CTA", { engagement: e.name }); }} className={`btn mt-auto w-full ${mid ? "btn-primary" : "btn-ghost !bg-paper"}`}>Request a Custom Quote <Arrow /></Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
