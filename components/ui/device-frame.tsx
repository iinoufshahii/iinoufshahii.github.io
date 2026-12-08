"use client";
import { useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";

/**
 * A modern phone (titanium rim, dynamic island, side keys) that floats and tilts toward the pointer.
 * Children fill the screen; leave them out for a dark, empty screen.
 */
export function DeviceFrame({ children, className = "", label }: { children?: React.ReactNode; className?: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-16, 16]), { stiffness: 150, damping: 18 });
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [12, -12]), { stiffness: 150, damping: 18 });
  const glareX = useTransform(px, [-0.5, 0.5], ["10%", "90%"]);

  const move = (e: React.PointerEvent) => {
    if (reduce || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
  };
  const leave = () => {
    px.set(0);
    py.set(0);
  };

  return (
    <div ref={ref} onPointerMove={move} onPointerLeave={leave} className={`relative [perspective:1200px] ${className}`}>
      {/* Soft floor glow */}
      <div aria-hidden className="absolute -bottom-6 left-1/2 h-10 w-3/4 -translate-x-1/2 rounded-[50%] bg-sky-500/25 blur-2xl" />
      <motion.div
        role="img"
        aria-label={label}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        animate={reduce ? undefined : { y: [0, -10, 0] }}
        transition={{ y: { duration: 6, repeat: Infinity, ease: "easeInOut" } }}
        className="relative mx-auto aspect-[9/19] w-full rounded-[3rem] bg-gradient-to-br from-[#d4d7de] via-[#6b7080] to-[#2a2d36] p-[3px] shadow-[0_50px_100px_-30px_rgba(0,0,0,0.9),0_0_0_1px_rgba(255,255,255,0.08)]"
      >
        {/* Side keys */}
        <span aria-hidden className="absolute -left-[3px] top-[18%] h-8 w-[3px] rounded-l bg-[#8a8f9c]" />
        <span aria-hidden className="absolute -left-[3px] top-[27%] h-12 w-[3px] rounded-l bg-[#8a8f9c]" />
        <span aria-hidden className="absolute -right-[3px] top-[24%] h-16 w-[3px] rounded-r bg-[#8a8f9c]" />

        <div className="relative h-full w-full overflow-hidden rounded-[2.8rem] bg-black p-[7px]">
          <div className="relative h-full w-full overflow-hidden rounded-[2.35rem] bg-gradient-to-b from-[#0b1226] via-[#060914] to-[#03050b]">
            {children}
            {/* Dynamic island */}
            <span aria-hidden className="absolute left-1/2 top-2.5 z-10 h-[22px] w-[32%] -translate-x-1/2 rounded-full bg-black" />
            {/* Glass glare that follows the tilt */}
            <motion.span
              aria-hidden
              style={{ left: glareX }}
              className="pointer-events-none absolute -top-1/4 z-10 h-[150%] w-1/3 -translate-x-1/2 rotate-[20deg] bg-gradient-to-r from-transparent via-white/[0.07] to-transparent"
            />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
