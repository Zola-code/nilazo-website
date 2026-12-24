import Link from "next/link";
import { nav, services } from "@/lib/content";
import { site } from "@/lib/site";
import { BrandIcon } from "./ui/icons";
import { Logo } from "./ui/Logo";

const label: Record<string, string> = { ecommerce: "E-commerce", ai: "AI Solutions", software: "Custom Software" };

export function Footer() {
  const social = site.social.filter((s) => s.href || site.showPlaceholders);
  const link = "inline-block py-1.5 text-white/85 transition-colors hover:text-cyan";
  return (
    <footer className="overflow-hidden border-t border-line bg-charcoal pt-16 md:pt-24">
      <div className="wrap grid gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <Logo height={52} />
          <p className="mt-7 max-w-xs font-serif text-3xl italic leading-tight">{site.tagline}</p>
        </div>
        <nav aria-label="Footer" className="md:col-span-2">
          <h2 className="mb-3 font-sans text-sm font-medium tracking-normal text-muted">Explore</h2>
          <ul>{[{ label: "Home", href: "/#home" }, ...nav].map((n) => <li key={n.label}><Link href={n.href} className={link}>{n.label}</Link></li>)}</ul>
        </nav>
        <nav aria-label="Services" className="md:col-span-3">
          <h2 className="mb-3 font-sans text-sm font-medium tracking-normal text-muted">Services</h2>
          <ul>{services.map((s) => <li key={s.id}><Link href={`/#service-${s.id}`} className={link}>{label[s.id] ?? s.title}</Link></li>)}</ul>
        </nav>
        {social.length > 0 && (
          <div className="md:col-span-2">
            <h2 className="mb-3 font-sans text-sm font-medium tracking-normal text-muted">Follow</h2>
            <ul>
              {social.map((s) => (
                <li key={s.name}>
                  {s.href ? (
                    <a href={s.href} target="_blank" rel="noopener noreferrer" className={`${link} !inline-flex items-center gap-2.5`}><BrandIcon name={s.name} size={18} />{s.name}</a>
                  ) : (
                    <span className="inline-flex items-center gap-2.5 py-1.5 text-muted"><BrandIcon name={s.name} size={18} />{s.name} (link to add)</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <div className="wrap mt-16 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 text-sm text-muted">
        <p>© 2026 Nilazo. All Rights Reserved.</p>
        <p className="flex gap-6">
          <Link href="/privacy" className="py-2 hover:text-white">Privacy Policy</Link>
          <Link href="/terms" className="py-2 hover:text-white">Terms and Conditions</Link>
        </p>
      </div>
      <p aria-hidden className="mt-6 select-none whitespace-nowrap text-center font-display text-[25.5vw] font-semibold leading-[0.72] tracking-[-0.06em] text-graphite">NILAZO</p>
    </footer>
  );
}
