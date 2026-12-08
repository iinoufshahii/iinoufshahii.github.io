"use client";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

const DROP = { type: "spring", stiffness: 210, damping: 11, mass: 0.9 } as const;
const BOUNCE = { type: "spring", stiffness: 420, damping: 9 } as const;

/** Fixed pseudo-random tilt per letter, so every copy of the same text drops in identically. */
const tilt = (i: number) => {
  const x = Math.sin(i * 91.7 + 3.3) * 1000;
  return (x - Math.floor(x) - 0.5) * 50;
};

/**
 * Letters fall in on springs, one after another, then wobble back into place.
 * The hovered letter (shared via `active`) hops and squashes. Render the same text twice with the
 * same `active` to layer a filled copy and an outlined copy in sync.
 */
export function SpringLettering({
  text,
  className = "",
  letterClassName = "",
  delay = 0,
  stagger = 0.055,
  active = -1,
  onActive,
}: {
  text: string;
  className?: string;
  letterClassName?: string;
  delay?: number;
  stagger?: number;
  active?: number;
  onActive?: (index: number) => void;
}) {
  const reduce = useReducedMotion();
  // Once every letter has landed, hover springs take over with no stagger delay.
  const [landed, setLanded] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setLanded(true), (delay + text.length * stagger + 1.2) * 1000);
    return () => clearTimeout(t);
  }, [delay, stagger, text]);
  return (
    <span className={`inline-flex ${className}`} aria-hidden>
      {Array.from(text).map((ch, i) => {
        if (ch === " ") return <span key={i} className="inline-block w-[0.28em]" />;
        const hot = active === i;
        return (
          <motion.span
            key={i}
            className={`inline-block origin-bottom will-change-transform ${letterClassName}`}
            initial={reduce ? false : { y: "-110%", rotate: tilt(i), opacity: 0 }}
            animate={{
              y: hot ? "-9%" : "0%",
              rotate: 0,
              opacity: 1,
              scaleX: hot ? 0.92 : 1,
              scaleY: hot ? 1.1 : 1,
            }}
            transition={{
              y: landed ? BOUNCE : { ...DROP, delay: delay + i * stagger },
              rotate: { ...DROP, delay: delay + i * stagger },
              opacity: { duration: 0.2, delay: delay + i * stagger },
              scaleX: BOUNCE,
              scaleY: BOUNCE,
            }}
            onPointerEnter={onActive ? () => onActive(i) : undefined}
            onPointerLeave={onActive ? () => onActive(-1) : undefined}
          >
            {ch}
          </motion.span>
        );
      })}
    </span>
  );
}
