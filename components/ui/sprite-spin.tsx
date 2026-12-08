"use client";
import { useEffect, useRef } from "react";

/**
 * Plays a turntable sprite sheet (frames laid out left-to-right, top-to-bottom) on a loop.
 * Loads the sheet just before it scrolls into view and only animates while on screen;
 * shows the first frame when the user prefers reduced motion.
 */
export function SpriteSpin({
  src,
  cols,
  rows,
  frames = cols * rows,
  fps = 9,
  aspect,
  label,
  className = "",
}: {
  src: string;
  cols: number;
  rows: number;
  frames?: number;
  fps?: number;
  /** One frame's width / height. */
  aspect: number;
  label: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let i = 0;
    let timer = 0;
    const show = () => {
      const c = i % cols;
      const r = Math.floor(i / cols);
      el.style.backgroundPosition = `${(c / (cols - 1)) * 100}% ${(r / (rows - 1)) * 100}%`;
      i = (i + 1) % frames;
    };
    // The sheet is large, so fetch it only when it is about to scroll into view,
    // and only tick frames while it is actually on screen.
    const io = new IntersectionObserver(
      ([entry]) => {
        clearInterval(timer);
        if (!entry.isIntersecting) return;
        if (!el.style.backgroundImage) el.style.backgroundImage = `url(${src})`;
        if (!still) timer = window.setInterval(show, 1000 / fps);
      },
      { rootMargin: "300px 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearInterval(timer);
    };
  }, [src, cols, rows, frames, fps]);

  return (
    <div
      ref={ref}
      role="img"
      aria-label={label}
      className={className}
      style={{
        aspectRatio: aspect,
        backgroundSize: `${cols * 100}% ${rows * 100}%`,
        backgroundPosition: "0% 0%",
        backgroundRepeat: "no-repeat",
      }}
    />
  );
}
