"use client";
import { lazy } from "react";
import { site } from "@/lib/site";
import { EnquiryForm } from "../EnquiryForm";
import { Headline } from "../ui/Headline";
import { BrandIcon } from "../ui/icons";
import { Scene } from "../ui/Scene";

const CityScene = lazy(() => import("@/three/CityScene"));

export function Contact() {
  const ways = [
    { name: "Email", value: site.email, href: site.email && `mailto:${site.email}` },
    { name: "WhatsApp", value: site.whatsapp && `+${site.whatsapp}`, href: site.whatsapp && `https://wa.me/${site.whatsapp}?text=${encodeURIComponent("Hello Nilazo, I'd like to discuss a project.")}` },
  ].filter((w) => w.href || site.showPlaceholders);
  return (
    <section id="contact" aria-labelledby="contact-title" className="relative overflow-hidden bg-sky pt-24 md:pt-36 lg:pb-44">
      <div className="wrap relative z-10 grid gap-x-14 gap-y-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <Headline id="contact-title" text="Your Next Big Idea Starts Here." className="!text-[clamp(1.73rem,4.35vw,4.22rem)]" />
          <p className="lead mt-6 max-w-md text-ink/85">Tell us what you&apos;re building. Let&apos;s turn your vision into a powerful digital solution.</p>
          {ways.length > 0 && (
            <ul className="mt-8 flex flex-wrap gap-3">
              {ways.map((w) => (
                <li key={w.name}>
                  {w.href ? (
                    <a href={w.href} {...(w.name === "WhatsApp" && { target: "_blank", rel: "noopener noreferrer" })} className="btn btn-ghost"><BrandIcon name={w.name} size={20} /><span>{w.value}</span></a>
                  ) : (
                    <span className="inline-flex min-h-13 items-center gap-3 rounded-xl border border-dashed border-ink/50 px-5 text-ink/85"><BrandIcon name={w.name} size={20} />{w.name} (details to add)</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="lg:col-span-6 lg:col-start-7"><EnquiryForm /></div>
      </div>
      <Scene poster="city" className="city h-[95vw] max-h-[34rem] w-full lg:!absolute lg:inset-x-0 lg:bottom-0 lg:h-[46%] lg:max-h-none">{(p) => <CityScene {...p} />}</Scene>
    </section>
  );
}
