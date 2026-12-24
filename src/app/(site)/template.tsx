"use client";
import { motion } from "framer-motion";

/** Page transition: a white curtain lifts as each page arrives. */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <>
      <motion.div aria-hidden className="pointer-events-none fixed inset-0 z-[90] origin-top bg-card motion-reduce:hidden" initial={{ scaleY: 1 }} animate={{ scaleY: 0 }} transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }} />
      {children}
    </>
  );
}
