"use client";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Play } from "lucide-react";
import { ProfileCard } from "@/components/react-bits";
import { SpinBadge } from "./ui";
import { contact } from "@/lib/creative";
import { Loofy, LoofyStyleToggle } from "./loofy";

const guideLines = [
  "Hi, I'm Loofy. Nouf's busy shipping something, so I'm in charge. Look around, but the comfy chair is mine.",
  "She designs the screens first, then builds them herself. Yes, both. I supervise.",
  "The good stuff is in The Nouf Edit below. I've already napped on most of it.",
  "Like what you see? Hit Contact on her card. She replies faster than I come when called.",
];

/** Types one line out; remounted (via key) for each new line. */
function TypedLine({ text }: { text: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (n >= text.length) return;
    const t = setTimeout(() => setN((v) => v + 1), 28);
    return () => clearTimeout(t);
  }, [n, text]);
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {text.slice(0, n)}
        <span className="ml-0.5 inline-block h-3.5 w-2 translate-y-0.5 animate-pulse bg-[#e0353d]" />
      </span>
    </>
  );
}

export default function CreativeHero() {
  const [line, setLine] = useState(0);
  const toContact = () => document.getElementById("say-hi")?.scrollIntoView({ behavior: "smooth" });

  return (
    <section id="home" className="cr-sunburst relative min-h-screen overflow-hidden text-white">
      <div aria-hidden className="cr-dots pointer-events-none absolute inset-0" />
      {/* White wedge, like a page corner folding into view */}
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-0 left-0 h-40 w-[70%] bg-[#f3efe6]"
        style={{ clipPath: "polygon(0 35%, 100% 100%, 0 100%)" }}
      />

      <div className="relative z-10 mx-auto grid min-h-screen max-w-7xl items-center gap-10 px-6 pb-16 pt-24 lg:grid-cols-[0.9fr_1.1fr] lg:pl-24">
        {/* Guide: profile card with a speech bubble */}
        <div className="relative order-2 flex flex-col items-center lg:order-1 lg:items-start">
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 18, delay: 0.6 }}
            className="relative z-20 mb-5 w-full max-w-[330px] rounded-2xl border-2 border-[#e0353d] bg-[#111]/95 p-4 shadow-[5px_5px_0_#e0353d] lg:ml-8"
          >
            <span className="cr-type absolute -top-3 left-4 rounded-full bg-[#e0353d] px-3 py-0.5 text-[10px] font-bold uppercase">
              Loofy
            </span>
            <p className="cr-type min-h-[4.5rem] pt-1 text-[12.5px] leading-relaxed text-white/90" aria-live="polite">
              <TypedLine key={line} text={guideLines[line]} />
            </p>
            <div className="mt-2 flex items-center justify-between">
              <div className="flex gap-1.5">
                {guideLines.map((_, i) => (
                  <span key={i} className={`h-1.5 w-1.5 rounded-full ${i === line ? "bg-[#e0353d]" : "bg-white/25"}`} />
                ))}
              </div>
              <button
                onClick={() => setLine((l) => (l + 1) % guideLines.length)}
                className="cr-type flex items-center gap-1 text-[10px] text-white/60 hover:text-white"
                aria-label="Next message"
              >
                {line + 1} of {guideLines.length} <Play size={11} className="fill-[#e0353d] text-[#e0353d]" />
              </button>
            </div>
            {/* Bubble tail */}
            <span className="absolute -bottom-[9px] left-12 h-4 w-4 rotate-45 border-b-2 border-r-2 border-[#e0353d] bg-[#111]" />
          </motion.div>

          <div className="relative">
            <motion.div
              initial={{ opacity: 0, y: 60, rotate: -10 }}
              animate={{ opacity: 1, y: 0, rotate: -4 }}
              transition={{ type: "spring", stiffness: 120, damping: 16, delay: 0.3 }}
              className="w-[270px] sm:w-[300px]"
            >
              <ProfileCard
                avatarUrl="/creative/profile-face.png"
                miniAvatarUrl="/creative/profile-face-mini.png"
                name="Nouf Salar Dade Shah"
                title="UI/UX & Creative Technologist"
                handle="iinoufshahii"
                status="Open to work"
                contactText="Contact"
                onContactClick={toContact}
                theme="dark"
                enableTilt
              />
            </motion.div>

            {/* Loofy stands guard at the corner of the card */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ type: "spring", stiffness: 160, damping: 14, delay: 0.9 }}
              className="absolute -bottom-6 -right-20 z-30 sm:-right-28"
            >
              <Loofy height={230} />
            </motion.div>
          </div>

          <div className="mt-10 flex items-center gap-2 lg:ml-2">
            <span className="cr-type text-[10px] uppercase tracking-widest text-white/60">Loofy style</span>
            <LoofyStyleToggle />
          </div>
        </div>

        {/* Headline */}
        <div className="order-1 text-center lg:order-2 lg:text-left">
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="cr-tag -rotate-2">
            Open to opportunities
          </motion.span>
          <h1 className="mt-5">
            <span className="sr-only">Nouf Salar Dade Shah, UI/UX designer and creative technologist</span>
            <motion.span
              aria-hidden
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="cr-display block text-6xl sm:text-7xl xl:text-8xl"
            >
              You&apos;re reading
            </motion.span>
            <motion.span
              aria-hidden
              initial={{ opacity: 0, scale: 1.5, rotate: -8 }}
              animate={{ opacity: 1, scale: 1, rotate: -3 }}
              transition={{ type: "spring", stiffness: 240, damping: 14, delay: 0.35 }}
              className="cr-display cr-sticker mt-1 block text-7xl sm:text-8xl xl:text-[9.5rem]"
            >
              The Nouf Edit
            </motion.span>
          </h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="cr-type mx-auto mt-8 max-w-xl text-xs uppercase leading-relaxed tracking-wide text-white/75 sm:text-sm lg:mx-0"
          >
            Nouf Salar Dade Shah; previously interned @Interact Technology.
            <br />
            UI/UX designer &amp; creative technologist who designs, builds &amp; ships. | CS graduate, 2026
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 }}
            className="mt-8 flex flex-wrap items-center justify-center gap-6 lg:justify-start"
          >
            <SpinBadge text="★ VIEW MY WORK ★ VIEW MY WORK " href="#work">
              <Play size={20} className="ml-0.5 fill-white" />
            </SpinBadge>
            <a
              href={contact.cv}
              download
              className="cr-display border-2 border-white bg-white px-6 py-2.5 text-lg text-[#111] shadow-[5px_5px_0_#e0353d] transition-transform hover:-translate-y-0.5"
            >
              Grab my resume
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
