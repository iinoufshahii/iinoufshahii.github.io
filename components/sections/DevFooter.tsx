"use client";
import { ArrowUp } from "lucide-react";
import { CursorReveal } from "@/components/ui/cursor-reveal";

/** Developer-mode footer with a hidden-in-the-dark nudge toward Creative mode. */
export default function DevFooter() {
  return (
    <footer className="relative px-4 pb-10 pt-24 sm:px-6">
      <div className="mx-auto max-w-5xl text-center">
        <p className="dev-mono mb-3 text-[11px] uppercase tracking-[0.3em] text-slate-600">{"// psst, move your cursor over the dark"}</p>
        <CursorReveal radius={130} className="dev-display text-3xl font-bold leading-tight sm:text-5xl">
          Don&apos;t forget to check my creative side.
          <br />
          Pull the cord up top for a different world.
        </CursorReveal>

        <div className="dev-mono mt-20 flex flex-col items-center justify-between gap-3 border-t border-white/5 pt-6 text-[11px] text-slate-600 sm:flex-row">
          <p>© 2025 Nouf Salar Dade Shah · built with Next.js and my buddy Claude + too much coffee</p>
          <a href="#home" className="inline-flex items-center gap-1 hover:text-sky-300">
            Back to Top <ArrowUp size={12} />
          </a>
        </div>
      </div>
    </footer>
  );
}
