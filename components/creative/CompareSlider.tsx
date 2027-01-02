"use client";
import { useState } from "react";
import Image from "next/image";
import { MoveHorizontal } from "lucide-react";
import type { Shot } from "@/lib/creative";

/** Drag from the wireframe to the finished design. The handle is a real range input, so the keyboard works too. */
export function CompareSlider({ shot }: { shot: Shot }) {
  const [pos, setPos] = useState(50);
  if (!shot.before) return null;
  const picture = "absolute inset-x-0 top-0 h-auto w-full";
  const tag = "cr-type pointer-events-none absolute bottom-3 px-2 py-1 text-[11px] font-bold uppercase text-white";
  return (
    <div className="group relative aspect-[4/3] select-none overflow-hidden border-2 border-[#111] bg-white shadow-[6px_6px_0_#111]">
      <Image src={shot.before} alt={`${shot.label}, wireframe`} width={shot.w} height={shot.h} draggable={false} className={picture} />
      <div className="absolute inset-0 bg-white" style={{ clipPath: `inset(0 0 0 ${pos}%)` }}>
        <Image src={shot.src} alt={`${shot.label}, finished design`} width={shot.w} height={shot.h} draggable={false} className={picture} />
      </div>
      <span className={`${tag} left-3 bg-[#111]`}>Wireframe</span>
      <span className={`${tag} right-3 bg-[#c4232c]`}>Finished</span>
      <div aria-hidden className="pointer-events-none absolute inset-y-0 w-[3px] -translate-x-1/2 bg-[#e0353d]" style={{ left: `${pos}%` }}>
        <span className="absolute left-1/2 top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-[#111] bg-[#e0353d] text-white shadow-[3px_3px_0_#111] transition-transform duration-150 group-active:scale-95">
          <MoveHorizontal size={20} />
        </span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label={`${shot.label}: drag from wireframe to finished design`}
        aria-valuetext={`${100 - pos}% finished design`}
        className="cr-compare absolute inset-0 h-full w-full cursor-ew-resize"
      />
    </div>
  );
}
