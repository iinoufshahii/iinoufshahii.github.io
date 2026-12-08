"use client";
import { useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { timeline } from "@/lib/creative";
import { StickerTitle } from "./ui";

const currently = [
  ["Learning", "Motion design, creative coding & interaction details"],
  ["Exploring", "Where generative AI fits into the design process"],
  ["Making", "A portfolio with two personalities (flip the switch)"],
];

const stats = [
  { value: "30+", label: "Clients" },
  { value: "50+", label: "Designs" },
  { value: "∞", label: "Iterations" },
];

function Polaroid() {
  const [flipped, setFlipped] = useState(false);
  return (
    <button
      onClick={() => setFlipped((f) => !f)}
      aria-pressed={flipped}
      aria-label="Flip the polaroid"
      className="mx-auto block w-64 [perspective:1000px]"
    >
      <motion.div
        animate={{ rotateY: flipped ? 180 : 0, rotate: flipped ? 2 : -5 }}
        transition={{ type: "spring", stiffness: 140, damping: 16 }}
        className="relative h-80 [transform-style:preserve-3d]"
      >
        {/* Front */}
        <div className="absolute inset-0 border border-black/10 bg-white p-3 pb-12 shadow-[6px_8px_0_rgba(0,0,0,0.15)] [backface-visibility:hidden]">
          <div className="relative h-full bg-[#f4d58d]">
            <Image src="/creative/face-ink.png" alt="Line-art sketch of Nouf" fill sizes="240px" className="object-contain p-4" />
          </div>
          <p className="cr-display absolute inset-x-0 bottom-3 text-center text-xl text-[#111]">This is Nouf</p>
        </div>
        {/* Back */}
        <div className="absolute inset-0 flex flex-col justify-center gap-3 border border-black/10 bg-white p-6 text-left shadow-[6px_8px_0_rgba(0,0,0,0.15)] [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <p className="cr-display text-2xl text-[#e0353d]">Peek</p>
          <p className="cr-type text-xs leading-relaxed text-[#111]">
            CS graduate who sits between design and code. I sketch flows in Figma, then build them in Flutter, Kotlin or React.
          </p>
          <p className="cr-type text-[10px] uppercase text-[#111]/50">Mumbai, India</p>
        </div>
      </motion.div>
      <span className="cr-type mt-4 block text-center text-[10px] uppercase tracking-widest text-[#111]/60">Tap polaroid</span>
    </button>
  );
}

/** Light "behind the desk" section: what I'm up to, a flip polaroid and the experience log. */
export default function AboutDesk() {
  const today = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  return (
    <section id="about-desk" className="cr-sunburst-light relative overflow-hidden px-4 py-28 text-[#111] lg:pl-24">
      <div aria-hidden className="cr-dots-dark pointer-events-none absolute inset-0" />
      <div className="relative mx-auto max-w-6xl">
        <StickerTitle loofy="right" kicker="Get to know" line1="A little about Nouf" line2="Behind the desk" dark={false} />

        <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr]">
          <div className="space-y-10">
            {/* Desk note */}
            <motion.div
              initial={{ opacity: 0, rotate: 0, y: 30 }}
              whileInView={{ opacity: 1, rotate: -1.5, y: 0 }}
              viewport={{ once: true }}
              className="cr-shadow-ink border-2 border-[#111] bg-white p-6"
            >
              <p className="cr-type text-[10px] uppercase text-[#111]/50" suppressHydrationWarning>
                {today}
              </p>
              <p className="cr-display mt-2 text-2xl normal-case" style={{ textTransform: "none" }}>
                A little UX, a little code, a lot of figuring things out.
              </p>
              <dl className="cr-type mt-4 space-y-1.5 text-xs">
                {currently.map(([k, v]) => (
                  <div key={k} className="flex gap-2">
                    <dt className="font-bold text-[#e0353d]">{k} ·</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-5 grid grid-cols-3 border-t-2 border-[#111] pt-4 text-center">
                {stats.map((s) => (
                  <div key={s.label}>
                    <p className="cr-display text-4xl">{s.value}</p>
                    <p className="cr-type text-[10px] uppercase">{s.label}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            <Polaroid />
          </div>

          {/* Experience log */}
          <div className="relative border-2 border-[#111] bg-white p-6 shadow-[7px_7px_0_#a5d8ff] sm:p-8">
            <span className="cr-tag absolute -top-4 left-6">Experience</span>
            <ol className="relative space-y-8 border-l-2 border-dashed border-[#111]/30 pl-6">
              {timeline.map((r, idx) => (
                <motion.li
                  key={r.org}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className="relative"
                >
                  <span className="absolute -left-[33px] top-1 h-4 w-4 rounded-full border-2 border-[#111] bg-[#e0353d]" />
                  <div className="cr-type flex flex-wrap justify-between gap-2 text-[10px] uppercase text-[#111]/55">
                    <span>{r.period}</span>
                    <span>{r.place}</span>
                  </div>
                  <p className="mt-1 text-lg font-bold">{r.org}</p>
                  <p className="cr-type text-xs text-[#e0353d]">{r.role}</p>
                  <p className="mt-2 text-sm leading-relaxed text-[#111]/75">{r.summary}</p>
                  <p className="mt-2 flex items-baseline gap-2">
                    <span className="cr-display text-3xl">{r.metric}</span>
                    <span className="cr-type text-[10px] uppercase text-[#111]/55">{r.metricLabel}</span>
                  </p>
                </motion.li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
