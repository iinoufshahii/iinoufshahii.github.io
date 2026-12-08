"use client";
import { motion } from "motion/react";
import { Loofy } from "./loofy";

/** Two-line zine heading: a white line, then a red "sticker" line that drops in. */
export function StickerTitle({
  kicker,
  line1,
  line2,
  dark = true,
  loofy,
}: {
  kicker: string;
  line1: string;
  line2: string;
  dark?: boolean;
  /** Which end of the sticker word Loofy perches on. */
  loofy?: "left" | "right";
}) {
  return (
    <div className="relative mb-14 text-center">
      <span className="cr-tag mb-5">{kicker}</span>
      <motion.h2
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.5 }}
        className={`cr-display text-5xl sm:text-7xl md:text-8xl ${dark ? "text-white" : "text-[#111]"}`}
        style={{ textTransform: "none" }}
      >
        {line1}
      </motion.h2>
      <motion.div
        aria-hidden
        initial={{ opacity: 0, scale: 1.4, rotate: -6 }}
        whileInView={{ opacity: 1, scale: 1, rotate: -2 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.15 }}
        className="cr-display cr-sticker relative -mt-1 inline-block text-6xl sm:text-8xl md:text-[8.5rem]"
      >
        {line2}
        {loofy && (
          <span className={`absolute -top-[72px] hidden sm:block ${loofy === "right" ? "-right-6" : "-left-6"}`}>
            <Loofy height={96} />
          </span>
        )}
      </motion.div>
    </div>
  );
}

/** Circular text badge that slowly spins around a centre icon. */
export function SpinBadge({ text, href, children }: { text: string; href: string; children: React.ReactNode }) {
  const chars = text.split("");
  return (
    <a
      href={href}
      aria-label={text.replace(/★/g, "").trim()}
      className="group relative grid h-32 w-32 place-items-center rounded-full bg-[#f4d58d] text-[#111] shadow-[4px_4px_0_#111] transition-transform hover:scale-105"
    >
      <span aria-hidden className="cr-spin absolute inset-0">
        {chars.map((c, i) => (
          <span
            key={i}
            className="cr-type absolute left-1/2 top-1 h-[60px] origin-bottom -translate-x-1/2 text-[10px] font-bold"
            style={{ transform: `translateX(-50%) rotate(${(360 / chars.length) * i}deg)` }}
          >
            {c}
          </span>
        ))}
      </span>
      <span className="grid h-14 w-14 place-items-center rounded-full bg-[#e0353d] text-white transition-transform group-hover:scale-110">
        {children}
      </span>
    </a>
  );
}
