"use client";
import { createContext, useContext, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";

/** Loofy, the calico guide of Creative mode, drawn as pixel art or as a 3D render. */
export type LoofyStyle = "pixel" | "3d";

const LoofyContext = createContext<{ style: LoofyStyle; setStyle: (s: LoofyStyle) => void }>({
  style: "pixel",
  setStyle: () => {},
});

export function LoofyProvider({ children }: { children: React.ReactNode }) {
  const [style, setStyle] = useState<LoofyStyle>("pixel");
  return <LoofyContext.Provider value={{ style, setStyle }}>{children}</LoofyContext.Provider>;
}

export const useLoofy = () => useContext(LoofyContext);

const SRC: Record<LoofyStyle, { src: string; ratio: number }> = {
  pixel: { src: "/creative/loofy/loofy-pixel.png", ratio: 350 / 640 },
  "3d": { src: "/creative/loofy/loofy-3d.png", ratio: 328 / 640 },
};

/** Loofy standing, with an idle bob and a hop on hover. `height` is in px. */
export function Loofy({ height, className = "", idle = true }: { height: number; className?: string; idle?: boolean }) {
  const { style } = useLoofy();
  const reduce = useReducedMotion();
  const { src, ratio } = SRC[style];

  return (
    <motion.div
      className={`relative select-none ${className}`}
      style={{ height, width: Math.round(height * ratio) }}
      animate={idle && !reduce ? { y: [0, -4, 0] } : undefined}
      transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
      whileHover={reduce ? undefined : { y: -14, rotate: -4, transition: { type: "spring", stiffness: 400, damping: 10 } }}
    >
      <motion.div
        key={style}
        className="absolute inset-0"
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 18 }}
      >
        <Image
          src={src}
          alt="Loofy the calico cat"
          fill
          draggable={false}
          sizes={`${Math.round(height * ratio)}px`}
          unoptimized={style === "pixel"}
          className="object-contain object-bottom drop-shadow-[4px_6px_0_rgba(0,0,0,0.35)]"
          style={style === "pixel" ? { imageRendering: "pixelated" } : undefined}
        />
      </motion.div>
    </motion.div>
  );
}

/** Pixel / 3D switch for Loofy. */
export function LoofyStyleToggle({ className = "" }: { className?: string }) {
  const { style, setStyle } = useLoofy();
  return (
    <div role="radiogroup" aria-label="Loofy style" className={`cr-type inline-flex border-2 border-[#111] bg-white text-[10px] font-bold uppercase shadow-[3px_3px_0_#111] ${className}`}>
      {(["pixel", "3d"] as const).map((s) => (
        <button
          key={s}
          role="radio"
          aria-checked={style === s}
          onClick={() => setStyle(s)}
          className={`px-2.5 py-1 transition-colors ${style === s ? "bg-[#e0353d] text-white" : "text-[#111] hover:bg-[#f4d58d]"}`}
        >
          {s === "pixel" ? "Pixel" : "3D"}
        </button>
      ))}
    </div>
  );
}
