"use client";
import { useEffect, useRef, useState } from "react";
import { FRAMES, GRID_H, GRID_W, drawFrame, type FrameName } from "./loofy-sprites";

/**
 * Loofy roaming Creative mode.
 * Desktop: she trots after the cursor, sits when she catches it and naps when it stays still.
 * Touch: she wanders on her own and walks to wherever you tap.
 * Reduced motion: she naps in the corner and never moves.
 */

type Mode = "idle" | "walk" | "sleep";

const NAP_AFTER_MS = 7000; // still cursor this long → she curls up
const WAKE_DISTANCE = 80; // cursor this far from her wakes her
const ARRIVE_DISTANCE = 6;
const WALK_SPEED = 170; // px per second
const RUN_SPEED = 320; // when the target is far away
const RUN_FROM = 420;
const EDGE = 12; // keep her this far inside the window

/** What kind of screen she's on. Read once; Creative mode only ever renders in the browser. */
function readScreen() {
  if (typeof window === "undefined") return { reduceMotion: false, hasCursor: true, px: 3 };
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasCursor = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  return { reduceMotion, hasCursor, px: hasCursor ? 3 : 2 }; // screen pixels per sprite pixel
}

export default function LoofyPet() {
  const [screen] = useState(readScreen);
  const rootRef = useRef<HTMLDivElement>(null);
  const flipRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // React state only for the bits that change rarely: asleep (Zzz) and the heart.
  const [asleep, setAsleep] = useState(screen.reduceMotion);
  const [hearts, setHearts] = useState<number[]>([]);
  const [hopping, setHopping] = useState(false);

  // Shared between the loop and the event handlers.
  const sim = useRef({
    x: 0,
    y: 0,
    tx: 0,
    ty: 0,
    mode: "idle" as Mode,
    facing: 1 as 1 | -1,
    frame: "idle" as FrameName,
    frameIndex: 0,
    frameClock: 0,
    lastInput: 0,
    nextWander: 0,
    nextBlink: 0,
    drawn: "",
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const root = rootRef.current;
    const flip = flipRef.current;
    if (!canvas || !root || !flip) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { reduceMotion, hasCursor, px } = screen;
    const w = GRID_W * px;
    const h = GRID_H * px;

    const s = sim.current;
    const now = performance.now();
    // She strolls in from the bottom-left corner.
    s.x = -w;
    s.y = window.innerHeight - EDGE;
    s.tx = Math.min(window.innerWidth * 0.3, 260);
    s.ty = s.y;
    s.mode = "walk";
    s.lastInput = now;
    s.nextWander = now + 4000;
    s.nextBlink = now + 2500;

    const clampX = (x: number) => Math.min(Math.max(x, w / 2 + EDGE), window.innerWidth - w / 2 - EDGE);
    const clampY = (y: number) => Math.min(Math.max(y, h + EDGE), window.innerHeight - EDGE);

    const place = () => {
      root.style.transform = `translate3d(${Math.round(s.x - w / 2)}px, ${Math.round(s.y - h)}px, 0)`;
      flip.style.transform = s.facing === 1 ? "" : "scaleX(-1)";
    };

    const show = (name: FrameName, index: number) => {
      const frames = FRAMES[name];
      const i = ((Math.floor(index) % frames.length) + frames.length) % frames.length; // always a real frame
      const key = `${name}:${i}`;
      if (key === s.drawn) return;
      s.drawn = key;
      drawFrame(ctx, frames[i]);
    };

    const goTo = (x: number, y: number) => {
      s.tx = clampX(x);
      s.ty = clampY(y);
      if (s.mode === "sleep") setAsleep(false);
      s.mode = "walk";
    };

    if (reduceMotion) {
      s.x = window.innerWidth - w / 2 - EDGE;
      s.y = window.innerHeight - EDGE;
      s.mode = "sleep";
      show("sleep", 0);
      place();
      return;
    }

    // Cursor: she aims a little below and to the right, so she never sits on what you're pointing at.
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      s.lastInput = performance.now();
      const tx = e.clientX + 28;
      const ty = e.clientY + h + 24;
      const far = Math.hypot(tx - s.x, ty - s.y) > WAKE_DISTANCE;
      if (s.mode !== "sleep" || far) goTo(tx, ty);
    };

    // Touch: walk to the tap. Listening passively means taps still reach links and buttons.
    const onTap = (e: PointerEvent) => {
      if (e.pointerType === "mouse" || (e.target instanceof Node && root.contains(e.target))) return;
      s.lastInput = performance.now();
      s.nextWander = s.lastInput + 6000;
      goTo(e.clientX, e.clientY + h / 2);
    };

    const onResize = () => {
      s.x = clampX(s.x);
      s.y = clampY(s.y);
      s.tx = clampX(s.tx);
      s.ty = clampY(s.ty);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onTap, { passive: true });
    window.addEventListener("resize", onResize);

    let raf = 0;
    let last = performance.now();
    const tick = (t: number) => {
      // The first timestamp can come a hair before `last`, so never step backwards; after a hidden tab, don't teleport.
      const dt = Math.min(Math.max((t - last) / 1000, 0), 0.05);
      last = t;

      if (s.mode === "walk") {
        const dx = s.tx - s.x;
        const dy = s.ty - s.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= ARRIVE_DISTANCE) {
          s.mode = "idle";
        } else {
          const speed = dist > RUN_FROM ? RUN_SPEED : WALK_SPEED;
          const step = Math.min(dist, speed * dt);
          s.x += (dx / dist) * step;
          s.y += (dy / dist) * step;
          if (Math.abs(dx) > 2) s.facing = dx > 0 ? 1 : -1;
          // Legs move faster when she runs.
          s.frameClock += dt * (speed === RUN_SPEED ? 14 : 9);
          show("walk", Math.floor(s.frameClock));
        }
      }

      if (s.mode === "idle") {
        // Blink now and then, sway the tail slowly the rest of the time.
        if (t > s.nextBlink) {
          show("blink", 0);
          if (t > s.nextBlink + 140) s.nextBlink = t + 2200 + Math.random() * 2600;
        } else {
          show("idle", Math.floor(t / 650));
        }

        if (hasCursor) {
          if (t - s.lastInput > NAP_AFTER_MS) {
            s.mode = "sleep";
            setAsleep(true);
          }
        } else if (t > s.nextWander) {
          // No cursor to chase: every few walks she naps, otherwise she picks a new spot.
          if (Math.random() < 0.2) {
            s.mode = "sleep";
            setAsleep(true);
            s.nextWander = t + 9000;
          } else {
            goTo(Math.random() * window.innerWidth, window.innerHeight * (0.35 + Math.random() * 0.65));
            s.nextWander = t + 3500 + Math.random() * 4000;
          }
        }
      }

      if (s.mode === "sleep") {
        show("sleep", 0);
        if (!hasCursor && t > s.nextWander) {
          setAsleep(false);
          s.mode = "idle";
        }
      }

      place();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onTap);
      window.removeEventListener("resize", onResize);
    };
  }, [screen]);

  // Petting her: a heart, a hop, and she wakes up if she was napping.
  const pet = () => {
    const s = sim.current;
    s.lastInput = performance.now();
    s.nextWander = s.lastInput + 2500;
    if (s.mode === "sleep") {
      s.mode = "idle";
      setAsleep(false);
    }
    const id = Date.now();
    setHearts((list) => [...list, id]);
    setHopping(true);
    setTimeout(() => setHearts((list) => list.filter((h) => h !== id)), 1000);
  };

  return (
    <div
      ref={rootRef}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-30 select-none"
      style={{ width: GRID_W * screen.px, height: GRID_H * screen.px, transform: "translate3d(-200px, -200px, 0)" }}
    >
      {/* Only her body takes clicks; the empty corners of the sprite stay click-through. */}
      <div onClick={pet} className="pointer-events-auto absolute bottom-0 left-[18%] right-[6%] top-[15%] cursor-pointer" />
      <div ref={flipRef} className="pointer-events-none h-full w-full">
        <div
          onAnimationEnd={() => setHopping(false)}
          className={`h-full w-full ${hopping ? "loofy-pet-hop" : asleep ? "loofy-pet-breathe" : ""}`}
        >
          <canvas
            ref={canvasRef}
            width={GRID_W}
            height={GRID_H}
            className="h-full w-full drop-shadow-[2px_3px_0_rgba(0,0,0,0.35)]"
            style={{ imageRendering: "pixelated" }}
          />
        </div>
      </div>

      {asleep && (
        <span className="cr-type loofy-pet-float pointer-events-none absolute -top-2 right-2 text-sm font-bold text-[#b49be0]">
          z<span className="text-[10px]">z</span>
        </span>
      )}
      {hearts.map((id) => (
        <span key={id} className="loofy-pet-float-once pointer-events-none absolute -top-3 left-1/2 text-lg text-[#e0353d]">
          ♥
        </span>
      ))}
    </div>
  );
}
