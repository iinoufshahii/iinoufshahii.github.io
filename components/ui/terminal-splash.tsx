"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { NunMark } from "@/components/ui/nun-mark";

/*
 * Splash screen: a terminal that replays a short "boot" of the portfolio, then lifts away.
 * Commands type out character by character; output lines print instantly. Any click or key
 * skips it. It plays once per browser tab, and never for reduced-motion visitors.
 */

type Line = { kind: "cmd" | "out"; text: string; tone?: "ok" | "accent" | "dim" };

const LINES: Line[] = [
  { kind: "cmd", text: "npx create-nouf@latest" },
  { kind: "out", text: "✓ profile loaded: AI / GenAI Engineer", tone: "ok" },
  { kind: "out", text: "✓ models: llm · vision · cloud", tone: "ok" },
  { kind: "out", text: "✓ projects linked from github", tone: "ok" },
  { kind: "cmd", text: "npm run dev" },
  { kind: "out", text: "▲ ready on nouf.dev", tone: "accent" },
];

const SEEN_KEY = "nouf:splash-seen";
const TYPE_MS = 38;
const OUT_MS = 230;
const HOLD_MS = 650;

const tones = { ok: "text-emerald-300", accent: "text-sky-300", dim: "text-slate-500" };

export function TerminalSplash() {
  const [open, setOpen] = useState(true);
  // How far the replay has got: which line, and how many characters of it.
  const [pos, setPos] = useState({ line: 0, ch: 0 });

  // Advance the replay one tick at a time.
  useEffect(() => {
    if (!open) return;
    if (pos.line >= LINES.length) {
      const t = setTimeout(() => setOpen(false), HOLD_MS);
      return () => clearTimeout(t);
    }
    const cur = LINES[pos.line];
    const typing = cur.kind === "cmd" && pos.ch < cur.text.length;
    const delay = typing ? TYPE_MS : cur.kind === "cmd" ? 260 : OUT_MS;
    const t = setTimeout(() => setPos(typing ? { line: pos.line, ch: pos.ch + 1 } : { line: pos.line + 1, ch: 0 }), delay);
    return () => clearTimeout(t);
  }, [pos, open]);

  // Skip on any click or key, or straight away for reduced motion. Lock scrolling while open.
  useEffect(() => {
    if (!open) {
      // Remember it was shown, so the next reload in this tab goes straight to the site.
      try {
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch {}
      return;
    }
    const close = () => setOpen(false);
    // Skip for reduced motion, and after the first view in this tab so reloads aren't slowed down.
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // A Creative link has its own splash, the flight.
    const creative = document.documentElement.dataset.link === "creative";
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === "1";
    } catch {
      // Storage can be blocked (private mode); then the splash simply plays.
    }
    const t = reduce || seen || creative ? setTimeout(close, 0) : undefined;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", close);
    window.addEventListener("pointerdown", close);
    return () => {
      if (t) clearTimeout(t);
      document.documentElement.style.overflow = prev;
      window.removeEventListener("keydown", close);
      window.removeEventListener("pointerdown", close);
    };
  }, [open]);

  // Output lines appear once the replay moves past them; a command shows while it types.
  const typingCmd = pos.line < LINES.length && LINES[pos.line].kind === "cmd";
  const lastShown = typingCmd ? pos.line : Math.min(pos.line, LINES.length) - 1;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="splash"
          role="status"
          aria-label="Loading Nouf's portfolio"
          className="dev-splash fixed inset-0 z-[100] grid place-items-center bg-[#050508] px-5"
          exit={{ y: "-100%" }}
          transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }}
        >
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(56,189,248,0.12),transparent_60%)]" />
          <motion.div
            className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-[#0a0d18]/95 shadow-[0_40px_120px_-30px_rgba(56,189,248,0.35)]"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
              <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
              <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
              <span className="h-3 w-3 rounded-full bg-[#28c840]" />
              <span className="dev-mono ml-3 text-[11px] text-slate-500">nouf@portfolio: ~</span>
              <NunMark className="ml-auto h-4 w-4 text-white/70" />
            </div>
            <div className="dev-mono min-h-[210px] space-y-1.5 px-5 py-5 text-[13px] leading-relaxed sm:text-sm">
              {LINES.slice(0, lastShown + 1).map((l, i) => {
                const text = i === pos.line ? l.text.slice(0, pos.ch) : l.text;
                const active = i === lastShown;
                return (
                  <p key={i} className={l.kind === "cmd" ? "text-slate-100" : tones[l.tone ?? "dim"]}>
                    {l.kind === "cmd" && <span className="mr-2 text-sky-400">❯</span>}
                    {text}
                    {active && <span className="ml-0.5 inline-block h-[1.05em] w-[0.55em] translate-y-[0.15em] animate-pulse bg-sky-300/80" />}
                  </p>
                );
              })}
            </div>
          </motion.div>
          <p className="dev-mono absolute bottom-6 text-[10px] uppercase tracking-[0.3em] text-slate-600">press any key to skip</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
