"use client";
import { lazy } from "react";
import { site } from "@/lib/site";
import { EnquiryForm } from "../EnquiryForm";
import { Headline } from "../ui/Headline";
import { BrandIcon } from "../ui/icons";
import { Scene } from "../ui/Scene";

const GlobeScene = lazy(() => import("@/three/GlobeScene"));

export function Contact() {
  const ways = [
    { name: "Email", value: site.email, href: site.email && `mailto:${site.email}` },
    { name: "WhatsApp", value: site.whatsapp && `+${site.whatsapp}`, href: site.whatsapp && `https://wa.me/${site.whatsapp}?text=${encodeURIComponent("Hello Nilazo, I'd like to discuss a project.")}` },
  ].filter((w) => w.href || site.showPlaceholders);
  return (
    <section id="contact" aria-labelledby="contact-title" className="relative overflow-hidden bg-charcoal py-24 md:py-36">
      <div className="wrap relative grid gap-x-14 gap-y-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <Headline id="contact-title" text="Your Next Big Idea Starts Here." className="relative z-10 !text-[clamp(2.7rem,6.4vw,6.2rem)]" />
          <p className="lead relative z-10 mt-6 max-w-md text-white/75">Tell us what you&apos;re building. Let&apos;s turn your vision into a powerful digital solution.</p>
          {ways.length > 0 && (
            <ul className="relative z-10 mt-8 flex flex-wrap gap-3">
              {ways.map((w) => (
                <li key={w.name}>
                  {w.href ? (
                    <a href={w.href} {...(w.name === "WhatsApp" && { target: "_blank", rel: "noopener noreferrer" })} className="btn btn-ghost !justify-start"><BrandIcon name={w.name} size={20} /><span>{w.value}</span></a>
                  ) : (
                    <span className="inline-flex min-h-13 items-center gap-3 rounded-xl border border-dashed border-white/25 px-5 text-muted"><BrandIcon name={w.name} size={20} />{w.name} (details to add)</span>
                  )}
                </li>
              ))}
            </ul>
          )}
          <Scene poster="globe" className="feather mt-6 aspect-square w-full max-lg:mx-auto max-lg:max-w-md lg:-ml-[10%] lg:w-[112%]">{(p) => <GlobeScene {...p} />}</Scene>
        </div>
        <div className="relative z-10 lg:col-span-6"><div className="lg:sticky lg:top-28"><EnquiryForm /></div></div>
      </div>
    </section>
  );
}
