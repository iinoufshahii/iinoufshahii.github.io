"use client";
import { useEffect, useRef } from "react";

const SEGMENTS = 12;
const ITER = 14;

type Pt = { x: number; y: number; px: number; py: number };

/**
 * A lamp pull-cord hanging from the top of the screen. Pull the bead down and let go (or click it,
 * or press Enter/Space) to flip `on`. The cord is a small verlet rope drawn as an SVG path.
 */
export function RopeToggle({
  on,
  onToggle,
  length = 92,
  width = 84,
  color = "#94a3b8",
  bead,
  beadColor,
  label,
  hint,
}: {
  on: boolean;
  onToggle: () => void;
  length?: number;
  width?: number;
  color?: string;
  /** Content inside the bead (an icon). */
  bead: React.ReactNode;
  beadColor: string;
  label: string;
  /** Small text under the bead. */
  hint?: string;
}) {
  const pathRef = useRef<SVGPathElement>(null);
  const beadRef = useRef<HTMLButtonElement>(null);
  const toggleRef = useRef(onToggle);
  useEffect(() => {
    toggleRef.current = onToggle;
  }, [onToggle]);

  useEffect(() => {
    const path = pathRef.current;
    const beadEl = beadRef.current;
    if (!path || !beadEl) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ax = width / 2;
    const seg = length / SEGMENTS;
    const pts: Pt[] = Array.from({ length: SEGMENTS + 1 }, (_, i) => ({ x: ax, y: seg * i, px: ax, py: seg * i }));
    const drag = { on: false, moved: false, id: -1, x: 0, y: 0, sx: 0, sy: 0 };
    let frame = 0;
    let calm = 0;

    const draw = () => {
      let d = `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i].x + pts[i + 1].x) / 2;
        const my = (pts[i].y + pts[i + 1].y) / 2;
        d += ` Q${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
      }
      const end = pts[pts.length - 1];
      d += ` L${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
      path.setAttribute("d", d);
      const tilt = Math.atan2(end.x - pts[pts.length - 3].x, end.y - pts[pts.length - 3].y);
      beadEl.style.transform = `translate(${end.x - ax}px, ${end.y - length}px) rotate(${(-tilt * 180) / Math.PI}deg)`;
    };

    const step = () => {
      let energy = 0;
      for (let i = 1; i < pts.length; i++) {
        const p = pts[i];
        const vx = (p.x - p.px) * 0.97;
        const vy = (p.y - p.py) * 0.97;
        p.px = p.x;
        p.py = p.y;
        p.x += vx;
        p.y += vy + 0.6;
        energy += Math.abs(vx) + Math.abs(vy);
      }
      const last = pts[pts.length - 1];
      let tx = drag.x;
      let ty = drag.y;
      if (drag.on) {
        // The cord stretches a little, like elastic, then stops.
        const dx = tx - ax;
        const dy = ty;
        const dist = Math.hypot(dx, dy) || 1;
        const max = length + 46;
        if (dist > max) {
          tx = ax + (dx / dist) * max;
          ty = (dy / dist) * max;
        }
      }
      for (let k = 0; k < ITER; k++) {
        pts[0].x = ax;
        pts[0].y = 0;
        if (drag.on) {
          last.x = tx;
          last.y = ty;
        }
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i];
          const b = pts[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 1e-4;
          const diff = (dist - seg) / dist;
          const wa = i === 0 ? 0 : 0.5;
          const wb = drag.on && i === pts.length - 2 ? 0 : i === 0 ? 1 : 0.5;
          const s = wa + wb || 1;
          a.x += dx * diff * (wa / s);
          a.y += dy * diff * (wa / s);
          b.x -= dx * diff * (wb / s);
          b.y -= dy * diff * (wb / s);
        }
      }
      draw();
      calm = !drag.on && energy < 0.05 ? calm + 1 : 0;
      frame = calm > 30 ? 0 : requestAnimationFrame(step);
    };
    const wake = () => {
      calm = 0;
      if (!frame) frame = requestAnimationFrame(step);
    };
    const nudge = (amount: number) => {
      if (reduce) return;
      for (let i = 1; i < pts.length; i++) pts[i].px -= (amount * i) / pts.length;
      wake();
    };

    const local = (e: PointerEvent) => {
      const r = (path.ownerSVGElement as SVGSVGElement).getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const p = local(e);
      Object.assign(drag, { on: true, moved: false, id: e.pointerId, x: p.x, y: p.y, sx: e.clientX, sy: e.clientY });
      beadEl.setPointerCapture(e.pointerId);
      wake();
    };
    const move = (e: PointerEvent) => {
      if (!drag.on || e.pointerId !== drag.id) return;
      const p = local(e);
      drag.x = p.x;
      drag.y = p.y;
      if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 4) drag.moved = true;
    };
    const up = (e: PointerEvent) => {
      if (!drag.on || e.pointerId !== drag.id) return;
      const pulled = pts[pts.length - 1].y - length;
      drag.on = false;
      // A real pull (or a plain tap) flips the switch; a sideways flick just swings the cord.
      if (!drag.moved || pulled > 22) toggleRef.current();
      wake();
    };
    // Keyboard: the bead is a real button, so Enter/Space arrive as clicks with detail 0.
    const click = (e: MouseEvent) => {
      if (e.detail === 0) {
        toggleRef.current();
        nudge(10);
      }
    };

    draw();
    nudge(6);
    beadEl.addEventListener("pointerdown", down);
    beadEl.addEventListener("pointermove", move);
    beadEl.addEventListener("pointerup", up);
    beadEl.addEventListener("pointercancel", up);
    beadEl.addEventListener("click", click);
    return () => {
      cancelAnimationFrame(frame);
      beadEl.removeEventListener("pointerdown", down);
      beadEl.removeEventListener("pointermove", move);
      beadEl.removeEventListener("pointerup", up);
      beadEl.removeEventListener("pointercancel", up);
      beadEl.removeEventListener("click", click);
    };
  }, [length, width]);

  return (
    <div className="pointer-events-none relative" style={{ width, height: length + 70 }}>
      <svg className="absolute inset-0 overflow-visible" width={width} height={length + 70} aria-hidden>
        <path ref={pathRef} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" />
      </svg>
      <button
        ref={beadRef}
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        className="pointer-events-auto absolute grid h-9 w-9 cursor-grab touch-none place-items-center rounded-full border border-white/30 text-white shadow-lg outline-none transition-[background-color,box-shadow] duration-300 focus-visible:ring-2 focus-visible:ring-white/70 active:cursor-grabbing"
        style={{
          left: width / 2 - 18,
          top: length - 4,
          transformOrigin: "50% 0%",
          backgroundColor: beadColor,
          boxShadow: `0 0 18px ${beadColor}, inset 0 -6px 10px rgba(0,0,0,0.25)`,
        }}
      >
        {bead}
      </button>
      {hint && (
        <span
          className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-black/60 py-0.5 pl-2 pr-1.5 text-[10px] uppercase tracking-[0.2em] text-white/85"
          style={{ top: length + 40 }}
        >
          {hint}
        </span>
      )}
    </div>
  );
}
