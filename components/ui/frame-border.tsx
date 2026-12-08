"use client";
import { motion } from "motion/react";

/**
 * Hairline frame whose edges run past the box and fade into the page, with "+" marks at the corners.
 * A light sweeps along the top and bottom lines. Children sit inside, split into cells by `divide-*` classes.
 */
export function FrameBorder({
  children,
  bleed = 120,
  className = "",
}: {
  children: React.ReactNode;
  /** How far (px) the lines extend beyond the frame before fading out. */
  bleed?: number;
  className?: string;
}) {
  const h = `linear-gradient(90deg, transparent, rgba(148,163,184,0.28) ${bleed}px, rgba(148,163,184,0.28) calc(100% - ${bleed}px), transparent)`;
  const v = `linear-gradient(180deg, transparent, rgba(148,163,184,0.28) ${bleed}px, rgba(148,163,184,0.28) calc(100% - ${bleed}px), transparent)`;
  const corners = ["-left-[5px] -top-[5px]", "-right-[5px] -top-[5px]", "-left-[5px] -bottom-[5px]", "-right-[5px] -bottom-[5px]"];

  return (
    <div className={`relative ${className}`}>
      {/* Edges, extended by `bleed` on both ends */}
      <span aria-hidden className="pointer-events-none absolute top-0 h-px" style={{ left: -bleed, right: -bleed, background: h }} />
      <span aria-hidden className="pointer-events-none absolute bottom-0 h-px" style={{ left: -bleed, right: -bleed, background: h }} />
      <span aria-hidden className="pointer-events-none absolute left-0 w-px" style={{ top: -bleed, bottom: -bleed, background: v }} />
      <span aria-hidden className="pointer-events-none absolute right-0 w-px" style={{ top: -bleed, bottom: -bleed, background: v }} />

      {/* Light sweeping along the top and bottom edges */}
      {["top-0", "bottom-0"].map((pos, i) => (
        <motion.span
          key={pos}
          aria-hidden
          className={`pointer-events-none absolute ${pos} h-px w-32 bg-gradient-to-r from-transparent via-sky-300 to-transparent`}
          initial={{ left: "-10%" }}
          animate={{ left: ["-10%", "100%"] }}
          transition={{ duration: 5, repeat: Infinity, ease: "linear", delay: i * 2.5 }}
        />
      ))}

      {corners.map((c) => (
        <span key={c} aria-hidden className={`pointer-events-none absolute ${c} h-[11px] w-[11px]`}>
          <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-sky-300/70" />
          <span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-sky-300/70" />
        </span>
      ))}

      {/* Faint fill so the frame reads as a surface without boxing it in */}
      <div className="relative bg-gradient-to-b from-white/[0.025] to-transparent">{children}</div>
    </div>
  );
}
