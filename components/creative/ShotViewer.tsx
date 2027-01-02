"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { Shot } from "@/lib/creative";

type Props = { shots: Shot[]; index: number; onIndex: (index: number) => void; onClose: () => void };

const btn =
  "grid h-11 w-11 shrink-0 place-items-center border-2 border-white/30 text-white transition-[background-color,transform] duration-150 hover:bg-[#e0353d] active:scale-95";

/** Full-screen pictures: arrows or arrow keys to move, Escape to close, and the wireframe where there is one. */
export function ShotViewer({ shots, index, onIndex, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const [wireframe, setWireframe] = useState(false);
  const shot = shots[index];

  const go = (step: number) => {
    onIndex((index + step + shots.length) % shots.length);
    scroller.current?.scrollTo({ top: 0 });
  };

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = before;
      dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={shot.label}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
      className="cr-viewer m-0 h-[100dvh] max-h-none w-screen max-w-none bg-[#0d0d0d] p-0 text-white"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center gap-3 border-b-2 border-[#e0353d] px-3 py-2 sm:px-5">
          <p className="min-w-0 flex-1 truncate text-sm font-semibold sm:text-base">{shot.label}</p>
          {shot.before && (
            <button
              type="button"
              onClick={() => setWireframe((w) => !w)}
              aria-pressed={wireframe}
              className="cr-type h-11 shrink-0 border-2 border-white/30 px-3 text-xs font-bold uppercase transition-colors hover:bg-[#e0353d]"
            >
              {wireframe ? "See finished" : "See wireframe"}
            </button>
          )}
          <button type="button" onClick={onClose} aria-label="Close" className={btn}>
            <X size={20} />
          </button>
        </div>
        <div
          ref={scroller}
          tabIndex={0}
          aria-label="Screen, scrolls"
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4 outline-none sm:px-6"
        >
          <Image
            key={shot.src + wireframe}
            src={wireframe && shot.before ? shot.before : shot.src}
            alt={wireframe ? `${shot.label}, wireframe` : shot.label}
            width={shot.w}
            height={shot.h}
            className="cr-fade mx-auto h-auto w-full bg-white"
            style={{ maxWidth: shot.w }}
          />
        </div>
        <div className="flex items-center justify-between border-t border-white/15 px-3 py-2 sm:px-5">
          <button type="button" onClick={() => go(-1)} aria-label="Previous screen" className={btn}>
            <ChevronLeft size={20} />
          </button>
          <span className="cr-type text-xs" aria-live="polite">
            {index + 1} of {shots.length}
          </span>
          <button type="button" onClick={() => go(1)} aria-label="Next screen" className={btn}>
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </dialog>
  );
}
