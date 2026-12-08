"use client";
import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { issues } from "@/lib/creative";
import { StickerTitle } from "./ui";

/** Design work laid out like a newspaper: one cover story plus a list of recent issues. */
export default function WorkIssues() {
  const [i, setI] = useState(0);
  const issue = issues[i];
  const go = (d: number) => setI((v) => (v + d + issues.length) % issues.length);

  return (
    <section id="work" className="cr-sunburst relative overflow-hidden px-4 py-28 text-white lg:pl-24">
      <div aria-hidden className="cr-dots pointer-events-none absolute inset-0" />
      <div className="relative mx-auto max-w-6xl">
        <StickerTitle loofy="right" kicker="Pixels, prototypes & late nights" line1="Work you need to see" line2="Designoholic" />

        <div className="relative bg-[#f3efe6] text-[#111] shadow-[10px_10px_0_#e0353d]">
          {/* Masthead */}
          <div className="flex items-end justify-between border-b-4 border-double border-[#111] px-5 pb-3 pt-5 sm:px-8">
            <p className="cr-display text-3xl sm:text-5xl">The Nouf Edit</p>
            <p className="cr-type text-right text-[10px] uppercase leading-tight sm:text-xs">
              Issued
              <br />
              <span className="text-base font-bold sm:text-lg">2026</span>
            </p>
          </div>

          <div className="grid gap-0 md:grid-cols-[1.6fr_1fr]">
            {/* Cover story */}
            <div className="border-[#111] p-5 sm:p-8 md:border-r-2">
              <AnimatePresence mode="wait">
                <motion.article
                  key={issue.slug}
                  initial={{ opacity: 0, rotateX: -12, y: 12 }}
                  animate={{ opacity: 1, rotateX: 0, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.35 }}
                >
                  <div className="mb-3 flex flex-wrap items-center gap-3">
                    <h3 className="cr-display text-3xl sm:text-4xl">{issue.title}</h3>
                    <span className="cr-type border border-[#111] bg-[#a5d8ff] px-2 py-0.5 text-[10px] font-bold uppercase">
                      Status // {issue.status}
                    </span>
                  </div>
                  <p className="cr-type mb-5 text-sm italic text-[#111]/70">{issue.headline}</p>

                  <div className="grid gap-6 sm:grid-cols-[1fr_1.1fr]">
                    <div className="relative aspect-[4/3] overflow-hidden border-2 border-[#111] bg-[#111] shadow-[5px_5px_0_#111]">
                      <Image src={issue.image} alt={`${issue.title} preview`} fill sizes="(max-width: 768px) 90vw, 360px" className="object-cover" />
                    </div>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-3 border-y-2 border-[#111] py-3">
                        <div>
                          <p className="cr-type text-[10px] font-bold uppercase text-[#e0353d]">Role</p>
                          <p className="text-sm font-semibold">{issue.role}</p>
                        </div>
                        <div>
                          <p className="cr-type text-[10px] font-bold uppercase text-[#e0353d]">Duration</p>
                          <p className="text-sm font-semibold">{issue.duration}</p>
                        </div>
                      </div>
                      <p className="text-sm leading-relaxed text-[#111]/80">{issue.summary}</p>
                      <div className="bg-[#111] p-3 text-white">
                        <p className="cr-type text-[10px] font-bold uppercase text-[#f4d58d]">Impact</p>
                        <p className="text-sm">{issue.impact}</p>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {issue.tools.map((t) => (
                          <span key={t} className="cr-type border border-[#111] px-2 py-0.5 text-[10px]">
                            {t}
                          </span>
                        ))}
                      </div>
                      <a
                        href={issue.href}
                        target="_blank"
                        rel="noreferrer"
                        className="cr-display inline-flex items-center gap-1 bg-[#e0353d] px-4 py-2 text-lg text-white shadow-[4px_4px_0_#111] transition-transform hover:-translate-y-0.5"
                      >
                        View project <ArrowUpRight size={18} />
                      </a>
                    </div>
                  </div>
                </motion.article>
              </AnimatePresence>
            </div>

            {/* Recent issues */}
            <aside className="flex flex-col border-t-2 border-[#111] p-5 sm:p-8 md:border-t-0">
              <p className="cr-display mb-3 text-2xl">Recent issues</p>
              <ol className="flex-1 divide-y divide-[#111]/20">
                {issues.map((it, idx) => (
                  <li key={it.slug}>
                    <button
                      onClick={() => setI(idx)}
                      aria-current={idx === i}
                      className={`flex w-full items-baseline gap-3 py-2.5 text-left text-sm transition-colors ${
                        idx === i ? "font-bold text-[#e0353d]" : "hover:text-[#e0353d]"
                      }`}
                    >
                      <span className="cr-type text-[10px] text-[#111]/50">{String(idx + 1).padStart(2, "0")}</span>
                      {it.title}
                    </button>
                  </li>
                ))}
              </ol>
              <div className="mt-4 flex items-center justify-between border-t-2 border-[#111] pt-3">
                <button onClick={() => go(-1)} className="cr-type flex items-center gap-1 text-xs font-bold uppercase hover:text-[#e0353d]">
                  <ChevronLeft size={14} /> Back
                </button>
                <span className="cr-type text-[10px]">
                  {i + 1} of {issues.length}
                </span>
                <button onClick={() => go(1)} className="cr-type flex items-center gap-1 text-xs font-bold uppercase hover:text-[#e0353d]">
                  Next <ChevronRight size={14} />
                </button>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}
