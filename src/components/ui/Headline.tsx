"use client";
import { motion, useReducedMotion } from "framer-motion";

/** A heading whose words rise into place as it scrolls into view. */
export function Headline({ text, className = "", id }: { text: string; className?: string; id?: string }) {
  const still = useReducedMotion();
  return (
    <motion.h2 id={id} className={`h-section ${className}`} initial="down" whileInView="up" viewport={{ once: true, margin: "0px 0px -12% 0px" }} transition={{ staggerChildren: still ? 0 : 0.045 }}>
      {text.split(" ").map((w, i, all) => (
        <span key={i}>
          <span className="word">
            <motion.span variants={{ down: { y: "110%" }, up: { y: 0 } }} transition={{ duration: still ? 0 : 0.9, ease: [0.16, 1, 0.3, 1] }}>{w}</motion.span>
          </span>
          {i < all.length - 1 && " "}
        </span>
      ))}
    </motion.h2>
  );
}
