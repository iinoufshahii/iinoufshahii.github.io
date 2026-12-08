"use client";
import { useEffect, useRef, useState, type ComponentType } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from "motion/react";

/** Demos are laid out at this width, then scaled to fit the phone screen. */
export const DEMO_W = 260;
export const demoEase = [0.22, 1, 0.36, 1] as const;

/** A tap ripple, placed inside a `relative` element (centred by default). */
export function Tap({
  x = "50%",
  y = "50%",
  delay,
}: {
  x?: number | string;
  y?: number | string;
  delay: number;
}) {
  return (
    <motion.span
      className="pointer-events-none absolute z-30 h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/15 ring-2 ring-white/80"
      style={{ left: x, top: y }}
      initial={{ opacity: 0, scale: 0.4 }}
      animate={{ opacity: [0, 1, 0], scale: [0.4, 1, 1.4] }}
      transition={{ delay, duration: 0.6 }}
    />
  );
}

/**
 * Fills its parent (a phone screen) and plays the scenes in a loop while on screen, like a
 * screen recording. With reduced motion it holds on `still`.
 */
export function DemoLoop({
  scenes,
  background,
  still = 0,
  sceneMs = 3600,
}: {
  scenes: ComponentType[];
  background: string;
  still?: number;
  sceneMs?: number;
}) {
  const box = useRef<HTMLDivElement>(null);
  const inView = useInView(box, { amount: 0.3 });
  const reduce = useReducedMotion();
  const [scene, setScene] = useState(still);
  const [fit, setFit] = useState({ scale: 1, h: 560 });

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const scale = e.contentRect.width / DEMO_W;
      setFit({ scale, h: e.contentRect.height / scale });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || reduce) return;
    const id = setInterval(
      () => setScene((s) => (s + 1) % scenes.length),
      sceneMs,
    );
    return () => clearInterval(id);
  }, [inView, reduce, scenes.length, sceneMs]);

  const Scene = scenes[scene];
  return (
    <div
      ref={box}
      className="absolute inset-0 overflow-hidden"
      style={{ background, fontFamily: "Roboto, system-ui, sans-serif" }}
    >
      <div
        className="absolute left-0 top-0 origin-top-left"
        style={{
          width: DEMO_W,
          height: fit.h,
          transform: `scale(${fit.scale})`,
        }}
      >
        <AnimatePresence initial={false}>
          <motion.div
            key={scene}
            className="absolute inset-0"
            initial={{ x: DEMO_W * 0.35, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -DEMO_W * 0.25, opacity: 0 }}
            transition={{ duration: 0.5, ease: demoEase }}
          >
            <Scene />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
