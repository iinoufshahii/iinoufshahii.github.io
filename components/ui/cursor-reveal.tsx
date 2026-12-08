"use client";
import { useEffect, useRef } from "react";

/**
 * Text drawn dim; a bright, glowing copy shows through a soft circle that trails the cursor.
 * On touch screens (no hover) the bright copy is shown at partial strength instead.
 */
export function CursorReveal({
  children,
  radius = 110,
  follow = 0.18,
  className = "",
  dimClass = "text-slate-600",
  brightClass = "text-sky-100",
}: {
  children: React.ReactNode;
  radius?: number;
  /** 0..1, how quickly the light catches up with the cursor. */
  follow?: number;
  className?: string;
  dimClass?: string;
  brightClass?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const cur = { x: 0, y: 0, ready: false };
    const target = { x: 0, y: 0 };
    let frame = 0;

    const pos = (e: PointerEvent) => {
      const r = node.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const enter = (e: PointerEvent) => {
      const p = pos(e);
      Object.assign(target, p);
      Object.assign(cur, p, { ready: true });
      node.style.setProperty("--r", `${radius}px`);
    };
    const move = (e: PointerEvent) => Object.assign(target, pos(e));
    const leave = () => node.style.setProperty("--r", "0px");
    const tick = () => {
      if (cur.ready) {
        cur.x += (target.x - cur.x) * follow;
        cur.y += (target.y - cur.y) * follow;
        node.style.setProperty("--x", `${cur.x}px`);
        node.style.setProperty("--y", `${cur.y}px`);
      }
      frame = requestAnimationFrame(tick);
    };

    node.addEventListener("pointerenter", enter);
    node.addEventListener("pointermove", move);
    node.addEventListener("pointerleave", leave);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      node.removeEventListener("pointerenter", enter);
      node.removeEventListener("pointermove", move);
      node.removeEventListener("pointerleave", leave);
    };
  }, [radius, follow]);

  const mask = "radial-gradient(circle var(--r) at var(--x) var(--y), #000 0%, #000 25%, transparent 70%)";

  return (
    <span ref={ref} className={`relative inline-block [--r:0px] [--x:50%] [--y:50%] ${className}`}>
      <span className={dimClass}>{children}</span>
      <span aria-hidden className="pointer-events-none absolute inset-0 [filter:drop-shadow(0_0_10px_rgba(125,211,252,0.8))_drop-shadow(0_0_24px_rgba(56,189,248,0.5))]">
        <span
          className={`block [transition:--r_.3s] [@media(hover:none)]:opacity-60 ${brightClass}`}
          style={{ maskImage: mask, WebkitMaskImage: mask }}
        >
          {children}
        </span>
      </span>
    </span>
  );
}
