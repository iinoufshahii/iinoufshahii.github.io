"use client";
import { useEffect, useRef } from "react";

/**
 * Shows `cover`; moving the pointer paints a soft, fading trail that uncovers `reveal` underneath.
 * Both images should share an aspect ratio so they line up. Drawing happens on a canvas:
 * a mask canvas collects the trail (and fades it every frame), then masks the reveal image.
 */
export function HoverReveal({
  cover,
  reveal,
  alt,
  brush = 110,
  fade = 0.03,
  focusX = 0.5,
  focusY = 0.3,
  className = "",
}: {
  cover: string;
  reveal: string;
  alt: string;
  /** Brush radius in CSS pixels. */
  brush?: number;
  /** 0..1, how much of the trail disappears per frame. */
  fade?: number;
  /** Focal point (0..1) for cover-fit cropping, like object-position. */
  focusX?: number;
  focusY?: number;
  className?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    const mask = document.createElement("canvas");
    const mctx = mask.getContext("2d");
    if (!ctx || !mctx) return;

    const img = new Image();
    img.src = reveal;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    let frame = 0;
    let energy = 0;
    let last: { x: number; y: number } | null = null;
    const queue: { x: number; y: number }[] = [];

    const resize = () => {
      const r = wrap.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = mask.width = Math.round(w * dpr);
      canvas.height = mask.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const stamp = (x: number, y: number) => {
      const g = mctx.createRadialGradient(x, y, 0, x, y, brush);
      g.addColorStop(0, "rgba(0,0,0,1)");
      g.addColorStop(0.55, "rgba(0,0,0,0.85)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      mctx.fillStyle = g;
      mctx.beginPath();
      mctx.arc(x, y, brush, 0, Math.PI * 2);
      mctx.fill();
    };

    const drawCover = () => {
      if (!img.complete || !img.naturalWidth) return;
      const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const dw = img.naturalWidth * s;
      const dh = img.naturalHeight * s;
      ctx.drawImage(img, (w - dw) * focusX, (h - dh) * focusY, dw, dh);
    };

    const tick = () => {
      // Fade what is already revealed.
      mctx.globalCompositeOperation = "destination-out";
      mctx.fillStyle = `rgba(0,0,0,${fade})`;
      mctx.fillRect(0, 0, w, h);
      mctx.globalCompositeOperation = "source-over";
      // Lay down new brush stamps along the pointer path.
      for (const p of queue.splice(0)) {
        if (last) {
          const steps = Math.max(1, Math.ceil(Math.hypot(p.x - last.x, p.y - last.y) / (brush * 0.3)));
          for (let i = 1; i <= steps; i++) stamp(last.x + ((p.x - last.x) * i) / steps, last.y + ((p.y - last.y) * i) / steps);
        } else stamp(p.x, p.y);
        last = p;
      }
      // Reveal image, kept only where the mask is painted.
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, w, h);
      drawCover();
      ctx.globalCompositeOperation = "destination-in";
      ctx.drawImage(mask, 0, 0, w, h);

      energy -= 1;
      frame = energy > 0 ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      energy = 140;
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const move = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect();
      queue.push({ x: e.clientX - r.left, y: e.clientY - r.top });
      wake();
    };
    const leave = () => {
      last = null;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    wrap.addEventListener("pointermove", move);
    wrap.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      wrap.removeEventListener("pointermove", move);
      wrap.removeEventListener("pointerleave", leave);
    };
  }, [reveal, brush, fade, focusX, focusY]);

  return (
    <div ref={wrapRef} className={`relative h-full w-full touch-pan-y overflow-hidden ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={cover}
        alt={alt}
        draggable={false}
        className="absolute inset-0 h-full w-full select-none object-cover"
        style={{ objectPosition: `${focusX * 100}% ${focusY * 100}%` }}
      />
      <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
    </div>
  );
}
