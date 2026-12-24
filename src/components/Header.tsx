"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { nav } from "@/lib/content";
import { site } from "@/lib/site";
import { lockScroll } from "./SmoothScroll";
import { Arrow } from "./ui/icons";
import { Logo } from "./ui/Logo";

export function Header() {
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const on = () => setSolid(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    if (!open) return;
    lockScroll(true);
    panel.current?.querySelector("a")?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key !== "Tab") return;
      const f = [toggle.current!, ...panel.current!.querySelectorAll<HTMLElement>("a")];
      const i = f.indexOf(document.activeElement as HTMLElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    };
    const wide = matchMedia("(min-width: 1024px)");
    const close = () => setOpen(false);
    document.addEventListener("keydown", key);
    wide.addEventListener("change", close);
    const button = toggle.current;
    return () => {
      lockScroll(false);
      document.removeEventListener("keydown", key);
      wide.removeEventListener("change", close);
      button?.focus({ preventScroll: true });
    };
  }, [open]);

  return (
    <header className={`fixed inset-x-0 top-0 z-50 ${open ? "bg-paper" : ""}`}>
      <div className={`mx-auto mt-2 flex h-16 max-w-[108rem] items-center justify-between gap-6 px-[clamp(1.25rem,2.4vw,1.75rem)] transition-shadow duration-300 max-sm:rounded-none sm:mt-3 sm:w-[calc(100%-2rem)] ${solid && !open ? "tile-sm max-sm:mt-0" : ""}`}>
        <Link href="/#home" onClick={() => setOpen(false)} className="-m-2 rounded-lg p-2"><Logo height={40} /></Link>
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {nav.map((n) => (
            <Link key={n.label} href={n.href} className="rounded-lg px-4 py-2.5 text-[0.95rem] text-muted transition-colors hover:text-ember">{n.label}</Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/#contact" className="btn btn-primary !min-h-11 !px-5 !py-2 text-[0.95rem] max-sm:hidden">Start Your Project</Link>
          <button ref={toggle} type="button" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)} className="relative -mr-2 grid size-12 place-items-center lg:hidden">
            <span className={`absolute h-0.5 w-6 bg-ink transition-transform duration-300 ${open ? "rotate-45" : "-translate-y-1"}`} />
            <span className={`absolute h-0.5 w-6 bg-ink transition-transform duration-300 ${open ? "-rotate-45" : "translate-y-1"}`} />
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div ref={panel} id="mobile-menu" data-lenis-prevent initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="wrap flex h-[calc(100dvh-4.75rem)] flex-col justify-between overflow-y-auto bg-paper pb-8 pt-6 lg:hidden">
            <nav aria-label="Mobile">
              {nav.map((n, i) => (
                <motion.div key={n.label} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.05, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}>
                  <Link href={n.href} onClick={() => setOpen(false)} className="block border-b border-line py-4 font-display text-[2.1rem] leading-tight tracking-tight">{n.label}</Link>
                </motion.div>
              ))}
            </nav>
            <div className="mt-8">
              <p className="mb-5 text-muted">{site.tagline}</p>
              <Link href="/#contact" onClick={() => setOpen(false)} className="btn btn-primary w-full">Start Your Project <Arrow /></Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
