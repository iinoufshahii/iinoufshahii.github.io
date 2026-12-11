"use client";
import { useEffect, useRef, useState } from "react";

/**
 * The 3D Loofy roaming Creative mode, played from clips of the 3D Loofy model with the background removed.
 * Desktop: she walks after the cursor and turns to face you when she catches it. When the cursor
 * stays still she lies down, gets up and licks her paw, and keeps grooming until it moves again.
 * Touch: she wanders on her own, walks to wherever you tap and now and then settles for a groom.
 * Reduced motion: she sits in the corner grooming and never moves.
 */

type Mode = "walk" | "idle" | "rest";

const REST_AFTER_MS = 3000; // still cursor this long → she settles down and grooms
const WAKE_DISTANCE = 80; // while resting, only a cursor this far away gets her up
const ARRIVE_DISTANCE = 6;
const WALK_SPEED = 150; // px per second
const RUN_SPEED = 300; // when the target is far away
const RUN_FROM = 420;
const EDGE = 12; // keep her this far inside the window

/**
 * Sprite sheets: one row of frames each, Loofy's feet on the bottom edge, all at the same scale.
 * facing: which way the clip looks (1 right, -1 left, 0 at you, so never flipped).
 * settle (lie down, get up, sit, lick paw) runs once, then groom picks up exactly where it ends.
 */
type Clip = { src: string; frames: number; w: number; h: number; fps: number; facing: 1 | -1 | 0; play: "loop" | "once" | "pingpong" };
const CLIPS = {
  walk: { src: "/creative/loofy/3d/walk.webp", frames: 17, w: 272, h: 183, fps: 15, facing: -1, play: "loop" },
  front: { src: "/creative/loofy/3d/front.webp", frames: 11, w: 139, h: 185, fps: 8, facing: 0, play: "pingpong" },
  settle: { src: "/creative/loofy/3d/settle.webp", frames: 54, w: 217, h: 192, fps: 15, facing: 1, play: "once" },
  groom: { src: "/creative/loofy/3d/groom.webp", frames: 24, w: 193, h: 177, fps: 12, facing: 1, play: "pingpong" },
} satisfies Record<string, Clip>;
type ClipName = keyof typeof CLIPS;

/** What kind of screen she's on. Read once; Creative mode only ever renders in the browser. */
function readScreen() {
  if (typeof window === "undefined") return { reduceMotion: false, hasCursor: true };
  return {
    reduceMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    hasCursor: window.matchMedia("(hover: hover) and (pointer: fine)").matches,
  };
}

/** Her on-screen size; a little smaller on phones. */
function sizeFor(hasCursor: boolean) {
  const sheetScale = (hasCursor ? 112 : 84) / 170; // sheets were cut with a standing Loofy 170px tall
  const all = Object.values(CLIPS);
  return {
    w: Math.round(Math.max(...all.map((c) => c.w)) * sheetScale),
    h: Math.round(Math.max(...all.map((c) => c.h)) * sheetScale),
    sheetScale,
  };
}

export default function LoofyPet() {
  const [screen] = useState(readScreen);
  const size = sizeFor(screen.hasCursor);

  const rootRef = useRef<HTMLDivElement>(null);
  const flipRef = useRef<HTMLDivElement>(null);
  const spriteRef = useRef<HTMLDivElement>(null);
  const [hearts, setHearts] = useState<number[]>([]);
  const [hopping, setHopping] = useState(false);

  // Shared between the animation loop and the event handlers.
  const sim = useRef({
    x: 0,
    y: 0,
    tx: 0,
    ty: 0,
    mode: "walk" as Mode,
    facing: 1 as 1 | -1,
    lastInput: 0,
    nextWander: 0,
    clip: "walk" as ClipName,
    clipTime: 0,
  });

  useEffect(() => {
    const root = rootRef.current;
    const flip = flipRef.current;
    const sprite = spriteRef.current;
    if (!root || !flip || !sprite) return;

    const { reduceMotion, hasCursor } = screen;
    const { w, h, sheetScale } = sizeFor(hasCursor);
    const s = sim.current;
    const now = performance.now();

    // She strolls in from the bottom-left corner.
    s.x = -w;
    s.y = window.innerHeight - EDGE;
    s.tx = Math.min(window.innerWidth * 0.3, 260);
    s.ty = s.y;
    s.lastInput = now;
    s.nextWander = now + 4000;

    // Fetch every clip up front so switching clips never flashes an empty frame.
    Object.values(CLIPS).forEach((c) => {
      new Image().src = c.src;
    });

    const clampX = (x: number) => Math.min(Math.max(x, w / 2 + EDGE), window.innerWidth - w / 2 - EDGE);
    const clampY = (y: number) => Math.min(Math.max(y, h + EDGE), window.innerHeight - EDGE);

    const place = () => {
      root.style.transform = `translate3d(${Math.round(s.x - w / 2)}px, ${Math.round(s.y - h)}px, 0)`;
      // Flip a clip when it looks the other way from where she's heading; the front view never flips.
      const clipFacing = CLIPS[s.clip].facing;
      flip.style.transform = clipFacing === 0 || clipFacing === s.facing ? "" : "scaleX(-1)";
    };

    // Which clip plays, and which of its frames shows.
    let shownFrame = "";
    const startClip = (name: ClipName) => {
      if (s.clip === name) return;
      s.clip = name;
      s.clipTime = 0;
    };
    const clipDone = () => {
      const c: Clip = CLIPS[s.clip];
      return c.play === "once" && s.clipTime * c.fps >= c.frames;
    };
    const drawClip = (dt: number, rate = 1) => {
      const c: Clip = CLIPS[s.clip];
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

    const goTo = (x: number, y: number) => {
      s.tx = clampX(x);
      s.ty = clampY(y);
      s.mode = "walk";
    };

    if (reduceMotion) {
      s.x = window.innerWidth - w / 2 - EDGE;
      s.y = window.innerHeight - EDGE;
      s.mode = "rest";
      s.facing = -1;
      s.clip = "groom";
      drawClip(0);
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
      if (s.mode !== "rest" || far) goTo(tx, ty);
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
          s.lastInput = Math.max(s.lastInput, t); // the rest countdown starts once she has caught up
        } else {
          const running = dist > RUN_FROM;
          const step = Math.min(dist, (running ? RUN_SPEED : WALK_SPEED) * dt);
          s.x += (dx / dist) * step;
          s.y += (dy / dist) * step;
          if (Math.abs(dx) > 2) s.facing = dx > 0 ? 1 : -1;
          rate = running ? 2 : 1.2; // legs keep up with her speed
          startClip("walk");
        }
      }

      if (s.mode === "idle") {
        startClip("front"); // caught up: she turns and looks at you
        if (hasCursor) {
          if (t - s.lastInput > REST_AFTER_MS) s.mode = "rest";
        } else if (t > s.nextWander) {
          // No cursor to chase: sometimes she settles for a groom, otherwise she picks a new spot.
          if (Math.random() < 0.3) {
            s.mode = "rest";
            s.nextWander = t + 9000;
          } else {
            goTo(Math.random() * window.innerWidth, window.innerHeight * (0.35 + Math.random() * 0.65));
            s.nextWander = t + 3500 + Math.random() * 4000;
          }
        }
      }

      if (s.mode === "rest") {
        // Lie down, get up and sit, then keep licking her paw until something happens.
        if (s.clip !== "settle" && s.clip !== "groom") startClip("settle");
        else if (s.clip === "settle" && clipDone()) startClip("groom");
        if (!hasCursor && t > s.nextWander) s.mode = "idle";
      }

      drawClip(dt, rate);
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

  // Petting her: a heart and a hop; she stops grooming and looks at you.
  const pet = () => {
    const s = sim.current;
    s.lastInput = performance.now();
    s.nextWander = s.lastInput + 2500;
    if (s.mode === "rest") s.mode = "idle";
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
      style={{ width: size.w, height: size.h, transform: "translate3d(-300px, -300px, 0)" }}
    >
      <div ref={flipRef} className="absolute inset-0">
        <div
          onAnimationEnd={(e) => e.animationName === "loofy-hop" && setHopping(false)}
          className={`absolute inset-0 ${hopping ? "loofy-pet-hop" : ""}`}
        >
          <div ref={spriteRef} className="absolute bottom-0 left-1/2 -translate-x-1/2 bg-no-repeat drop-shadow-[2px_4px_3px_rgba(0,0,0,0.4)]" />
        </div>
      </div>

      {/* Only her body takes clicks; the empty corners of the box stay click-through. */}
      <div onClick={pet} className="pointer-events-auto absolute bottom-0 left-[20%] right-[20%] top-[25%] cursor-pointer" />

      {hearts.map((id) => (
        <span key={id} className="loofy-pet-float-once pointer-events-none absolute -top-4 left-1/2 text-lg text-[#e0353d]">
          ♥
        </span>
      ))}
    </div>
  );
}
