"use client";
import { useState } from "react";
import Image from "next/image";
import { Maximize2 } from "lucide-react";
import { DeviceFrame } from "@/components/ui/device-frame";
import { FinNexusDemo } from "@/components/ui/finnexus-demo";
import { PlannerDemo } from "@/components/ui/planner-demo";
import type { Issue } from "@/lib/creative";
import { CompareSlider } from "./CompareSlider";
import { ShotViewer } from "./ShotViewer";

/** How a project is shown: a phone playing the app, a before/after slider, or a set of screens. */
export function WorkVisual({ issue }: { issue: Issue }) {
  const [shot, setShot] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const { shots, visual } = issue;

  if (visual === "planner" || visual === "finnexus")
    return (
      <div
        className="relative grid place-items-center border-2 border-[#111] px-6 py-8 shadow-[6px_6px_0_#111]"
        style={{ background: visual === "planner" ? "#cfe4f2" : "#d9d0f5" }}
      >
        <DeviceFrame label={`${issue.title}, playing on a phone`} className="w-[210px] sm:w-[230px]">
          {visual === "planner" ? <PlannerDemo /> : <FinNexusDemo />}
        </DeviceFrame>
      </div>
    );

  const current = shots[shot];
  return (
    <div className="min-w-0">
      {visual === "compare" ? (
        <CompareSlider key={current.src} shot={current} />
      ) : (
        <button
          type="button"
          onClick={() => setOpen(shot)}
          aria-label={`Open ${current.label} full screen`}
          className="group relative block w-full overflow-hidden border-2 border-[#111] bg-white shadow-[6px_6px_0_#111]"
        >
          <Image key={current.src} src={current.src} alt={current.label} width={current.w} height={current.h} className="cr-fade block h-auto w-full" />
        </button>
      )}

      <div className="cr-strip mt-5 flex snap-x gap-2.5 overflow-x-auto pb-2" role="group" aria-label={`${issue.title} screens`}>
        {shots.map((s, i) => (
          <button
            key={s.src}
            type="button"
            onClick={() => setShot(i)}
            aria-label={`Show ${s.label}`}
            aria-pressed={i === shot}
            className={`h-16 w-20 shrink-0 snap-start overflow-hidden border-2 bg-white transition-[border-color,transform] duration-150 active:scale-[0.97] sm:h-[4.5rem] sm:w-24 ${
              i === shot ? "border-[#e0353d]" : "border-[#111]/25 hover:border-[#111]"
            }`}
          >
            <Image src={s.src} alt="" width={s.w} height={s.h} loading="lazy" className="h-full w-full object-cover object-top" />
          </button>
        ))}
      </div>

      <div className="mt-2 flex items-center justify-between gap-3">
        <p className="text-sm font-semibold">{current.label}</p>
        <button
          type="button"
          onClick={() => setOpen(shot)}
          className="cr-type flex h-11 shrink-0 items-center gap-1.5 text-xs font-bold uppercase underline-offset-4 hover:underline"
        >
          <Maximize2 size={14} /> Full screen
        </button>
      </div>
      {open !== null && <ShotViewer shots={shots} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </div>
  );
}
