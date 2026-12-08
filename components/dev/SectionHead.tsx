"use client";
import { motion } from "motion/react";

/** Section heading: a Space Grotesk title with a gradient accent and an optional mono subline. */
export function SectionHead({ title, accent, sub }: { title: string; accent?: string; sub?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ duration: 0.5 }}
      className="mb-14 text-center"
    >
      <h2 className="dev-display text-4xl font-bold text-white md:text-6xl">
        {title} {accent && <span className="bg-gradient-to-r from-sky-300 via-blue-400 to-violet-400 bg-clip-text text-transparent">{accent}</span>}
      </h2>
      {sub && <p className="dev-mono mx-auto mt-4 max-w-xl text-sm text-slate-400">{sub}</p>}
    </motion.div>
  );
}
