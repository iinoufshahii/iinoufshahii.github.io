"use client";
import { useEffect, useRef, useState } from "react";
import { useLoofy, type LoofyStyle } from "./loofy";

/**
 * Loofy roaming Creative mode, in whichever style the Pixel / 3D switch picks.
 * Desktop: she trots after the cursor, sits when she catches it and naps when it stays still.
 * Touch: she wanders on her own and walks to wherever you tap.
 * Reduced motion: she naps in the corner and never moves.
 *
 * Pixel style animates the existing pixel Loofy (waddle, bob, flop over to nap).
 * 3D style plays clips cut from the 3D Loofy model: walk, idle, groom and rest.
 */

type Mode = "idle" | "walk" | "sleep";

const NAP_AFTER_MS = 7000; // still cursor this long → she naps
const WAKE_DISTANCE = 80; // cursor this far from her wakes her
const ARRIVE_DISTANCE = 6;
const WALK_SPEED = 150; // px per second
const RUN_SPEED = 300; // when the target is far away
const RUN_FROM = 420;
const EDGE = 12; // keep her this far inside the window

/** The existing pixel Loofy image (350 x 640). */
const PIXEL = { src: "/creative/loofy/loofy-pixel.png", ratio: 350 / 640 };

/** Sprite sheets cut from the 3D videos: one row of frames each, Loofy's feet on the bottom edge. */
type Clip = { src: string; frames: number; w: number; h: number; fps: number; facing: 1 | -1; play: "loop" | "once" | "pingpong" };
const CLIPS: Record<"walk" | "idle" | "groom" | "rest", Clip> = {
  walk: { src: "/creative/loofy/3d/walk.webp", frames: 17, w: 272, h: 183, fps: 15, facing: -1, play: "loop" },
  idle: { src: "/creative/loofy/3d/idle.webp", frames: 33, w: 183, h: 175, fps: 10, facing: -1, play: "loop" },
  groom: { src: "/creative/loofy/3d/groom.webp", frames: 24, w: 193, h: 177, fps: 15, facing: 1, play: "once" },
  rest: { src: "/creative/loofy/3d/rest.webp", frames: 12, w: 187, h: 146, fps: 15, facing: 1, play: "pingpong" },
};
type ClipName = keyof typeof CLIPS;

/** What kind of screen she's on. Read once; Creative mode only ever renders in the browser. */
function readScreen() {
  if (typeof window === "undefined") return { reduceMotion: false, hasCursor: true };
  return {
    reduceMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    hasCursor: window.matchMedia("(hover: hover) and (pointer: fine)").matches,
  };
}

/** Her on-screen size in each style; a little smaller on phones. */
function sizeFor(style: LoofyStyle, hasCursor: boolean) {
  const tall = hasCursor ? 112 : 84; // standing height in px
  if (style === "pixel") return { w: Math.round(tall * PIXEL.ratio), h: tall, sheetScale: 0 };
  const sheetScale = tall / 170; // sheets were cut with a standing Loofy 170px tall
  const widest = Math.max(...Object.values(CLIPS).map((c) => c.w));
  return { w: Math.round(widest * sheetScale), h: Math.round(CLIPS.walk.h * sheetScale), sheetScale };
}

export default function LoofyPet() {
  const { style } = useLoofy();
  const [screen] = useState(readScreen);
  const size = sizeFor(style, screen.hasCursor);

  const rootRef = useRef<HTMLDivElement>(null);
  const flipRef = useRef<HTMLDivElement>(null);
  const spriteRef = useRef<HTMLDivElement>(null);
  // React state only for the bits that change rarely: asleep (Zzz), the hop and the hearts.
  const [asleep, setAsleep] = useState(screen.reduceMotion);
  const [hearts, setHearts] = useState<number[]>([]);
  const [hopping, setHopping] = useState(false);

  // Shared between the loop and the event handlers; survives switching style.
  const sim = useRef({
    started: false,
    x: 0,
    y: 0,
    tx: 0,
    ty: 0,
    mode: "walk" as Mode,
    facing: 1 as 1 | -1,
    lastInput: 0,
    nextWander: 0,
    nextGroom: 0,
    clip: "walk" as ClipName,
    clipTime: 0,
  });

  useEffect(() => {
    const root = rootRef.current;
    const flip = flipRef.current;
    if (!root || !flip) return;

    const { reduceMotion, hasCursor } = screen;
    const { w, h, sheetScale } = sizeFor(style, hasCursor);
    const is3d = style === "3d";
    const sprite = spriteRef.current;
    const s = sim.current;
    const now = performance.now();

    if (!s.started) {
      // She strolls in from the bottom-left corner.
      s.started = true;
      s.x = -w;
      s.y = window.innerHeight - EDGE;
      s.tx = Math.min(window.innerWidth * 0.3, 260);
      s.ty = s.y;
      s.lastInput = now;
      s.nextWander = now + 4000;
    }
    s.nextGroom = now + 9000;

    const clampX = (x: number) => Math.min(Math.max(x, w / 2 + EDGE), window.innerWidth - w / 2 - EDGE);
    const clampY = (y: number) => Math.min(Math.max(y, h + EDGE), window.innerHeight - EDGE);

    let shownMode = "";
    const place = () => {
      root.style.transform = `translate3d(${Math.round(s.x - w / 2)}px, ${Math.round(s.y - h)}px, 0)`;
      // Pixel Loofy faces you, so turning is just a flip; 3D clips flip when they face the other way.
      const clipFacing = is3d ? CLIPS[s.clip].facing : 1;
      flip.style.transform = s.facing === clipFacing ? "" : "scaleX(-1)";
      if (shownMode !== s.mode) {
        shownMode = s.mode;
        root.dataset.mode = s.mode; // CSS picks the pixel animation from this
      }
    };

    /** 3D only: which clip plays, and which of its frames shows. */
    let shownFrame = "";
    const startClip = (name: ClipName) => {
      if (s.clip === name) return;
      s.clip = name;
      s.clipTime = 0;
    };
    const drawClip = (dt: number, rate = 1) => {
      if (!sprite) return;
      const c = CLIPS[s.clip];
      s.clipTime += dt * rate;
      let i = Math.floor(s.clipTime * c.fps);
      if (c.play === "loop") i %= c.frames;
      else if (c.play === "pingpong") {
        const span = c.frames * 2 - 2;
        i %= span;
        if (i >= c.frames) i = span - i;
      } else i = Math.min(i, c.frames - 1);
      const key = `${s.clip}:${i}`;
      if (key === shownFrame) return;
      const newClip = !shownFrame.startsWith(s.clip + ":");
      shownFrame = key;
      const cw = c.w * sheetScale;
      if (newClip) {
        sprite.style.backgroundImage = `url(${c.src})`;
        sprite.style.width = `${cw}px`;
        sprite.style.height = `${c.h * sheetScale}px`;
        sprite.style.backgroundSize = `${cw * c.frames}px ${c.h * sheetScale}px`;
      }
      sprite.style.backgroundPosition = `${-i * cw}px 0`;
    };
    const clipDone = () => {
      const c = CLIPS[s.clip];
      return c.play === "once" && s.clipTime * c.fps >= c.frames;
    };

    if (is3d) {
      // Fetch every clip up front so switching clips never flashes an empty frame.
      Object.values(CLIPS).forEach((c) => {
        new Image().src = c.src;
      });
    }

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
      s.facing = -1;
      if (is3d) {
        s.clip = "rest";
        drawClip(0);
      }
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
      const dt = Math.min(Math.max((t - last) / 1000, 0), 0.1);
      last = t;
      let rate = 1;

      if (s.mode === "walk") {
        const dx = s.tx - s.x;
        const dy = s.ty - s.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= ARRIVE_DISTANCE) {
          s.mode = "idle";
          s.lastInput = Math.max(s.lastInput, t); // the nap countdown starts once she has caught up
          s.nextGroom = t + 2500 + Math.random() * 1500; // a quick groom before any nap
        } else {
          const running = dist > RUN_FROM;
          const step = Math.min(dist, (running ? RUN_SPEED : WALK_SPEED) * dt);
          s.x += (dx / dist) * step;
          s.y += (dy / dist) * step;
          if (Math.abs(dx) > 2) s.facing = dx > 0 ? 1 : -1;
          rate = running ? 2 : 1.2; // legs keep up with her speed
          if (is3d) startClip("walk");
        }
      }

      if (s.mode === "idle") {
        if (is3d) {
          // Mostly standing about; now and then she sits down for a quick groom.
          if (s.clip === "groom") {
            if (clipDone()) {
              startClip("idle");
              s.nextGroom = t + 9000 + Math.random() * 8000;
            }
          } else startClip(t > s.nextGroom ? "groom" : "idle");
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
        if (is3d) startClip("rest");
        rate = 0.6;
        if (!hasCursor && t > s.nextWander) {
          setAsleep(false);
          s.mode = "idle";
        }
      }

      if (is3d) drawClip(dt, rate);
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
  }, [screen, style]);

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

  // Lying on her side to nap: turn the standing pixel Loofy a quarter turn and set her on the floor.
  const flop = { "--flop-y": `${size.h / 2 - size.w / 2}px` } as React.CSSProperties;

  return (
    <div
      ref={rootRef}
      aria-hidden
      data-mode="walk"
      className="loofy-pet pointer-events-none fixed left-0 top-0 z-30 select-none"
      style={{ width: size.w, height: size.h, transform: "translate3d(-300px, -300px, 0)" }}
    >
      <div ref={flipRef} className="absolute inset-0">
        <div
          onAnimationEnd={(e) => e.animationName === "loofy-hop" && setHopping(false)}
          className={`absolute inset-0 ${hopping ? "loofy-pet-hop" : asleep ? "loofy-pet-breathe" : ""}`}
        >
          {style === "pixel" ? (
            // eslint-disable-next-line @next/next/no-img-element -- a small sprite on a static site; next/image adds nothing
            <img
              src={PIXEL.src}
              alt=""
              draggable={false}
              className="loofy-pet-pixel absolute inset-0 h-full w-full drop-shadow-[3px_4px_0_rgba(0,0,0,0.35)]"
              style={{ imageRendering: "pixelated", ...flop }}
            />
          ) : (
            <div ref={spriteRef} className="absolute bottom-0 left-1/2 -translate-x-1/2 bg-no-repeat drop-shadow-[2px_4px_3px_rgba(0,0,0,0.4)]" />
          )}
        </div>
      </div>

      {/* Only her body takes clicks; the empty corners of the box stay click-through. */}
      <div onClick={pet} className="pointer-events-auto absolute bottom-0 left-[15%] right-[15%] top-[20%] cursor-pointer" />

      {asleep && (
        <span className="cr-type loofy-pet-float pointer-events-none absolute -top-3 right-0 text-sm font-bold text-[#b49be0]">
          z<span className="text-[10px]">z</span>
        </span>
      )}
      {hearts.map((id) => (
        <span key={id} className="loofy-pet-float-once pointer-events-none absolute -top-4 left-1/2 text-lg text-[#e0353d]">
          ♥
        </span>
      ))}
    </div>
  );
}
