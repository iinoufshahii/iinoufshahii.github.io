"use client";
import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { extras } from "@/lib/creative";
import { SkillLoops } from "@/components/ui/skill-loops";
import { StickerTitle } from "./ui";

type Tab = keyof typeof extras;
const tabs = Object.keys(extras) as Tab[];
const tilts = [-3, 2, -1.5];

/** Side work in folder tabs, plus the creative toolbox. */
export default function Extras() {
  const [tab, setTab] = useState<Tab>(tabs[0]);

  return (
    <section id="extras" className="cr-sunburst relative overflow-hidden px-4 pb-28 pt-10 text-white lg:pl-24">
      <div aria-hidden className="cr-dots pointer-events-none absolute inset-0" />
      <div className="relative mx-auto max-w-6xl">
        <StickerTitle loofy="left" kicker="Take a break" line1="All the things I do" line2="Extrasss" />

        {/* Folder */}
        <div role="tablist" aria-label="Side work" className="flex gap-1 pl-3">
          {tabs.map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`cr-display rounded-t-lg px-6 py-2.5 text-lg transition-colors sm:text-xl ${
                tab === t ? "bg-[#e0353d] text-white" : "bg-[#f3efe6]/80 text-[#111]/60 hover:text-[#111]"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="border-t-8 border-[#e0353d] bg-[#f3efe6] p-6 text-[#111] sm:p-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              role="tabpanel"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3"
            >
              {extras[tab].map((x, idx) => {
                const Card = x.href ? motion.a : motion.div;
                return (
                  <Card
                    key={x.title}
                    {...(x.href ? { href: x.href, target: "_blank", rel: "noreferrer" } : {})}
                    initial={{ opacity: 0, y: 40, rotate: 0 }}
                    animate={{ opacity: 1, y: 0, rotate: tilts[idx % tilts.length] }}
                    whileHover={{ rotate: 0, y: -6 }}
                    transition={{ type: "spring", stiffness: 220, damping: 18, delay: idx * 0.08 }}
                    className="cr-shadow relative block border-2 border-[#111] bg-white p-4"
                  >
                    <p className="cr-type mb-3 text-[11px] font-bold uppercase leading-snug">{x.title}</p>
                    <div className="relative mb-3 aspect-[4/3] overflow-hidden border border-[#111] bg-[#111]">
                      {x.image ? (
                        <Image src={x.image} alt="" fill sizes="(max-width: 640px) 90vw, 300px" className="object-cover" />
                      ) : (
                        <div className="cr-sunburst grid h-full place-items-center">
                          <span className="cr-display cr-sticker text-4xl">{x.tag}</span>
                        </div>
                      )}
                    </div>
                    <p className="text-sm leading-relaxed text-[#111]/75">{x.blurb}</p>
                    <span className="cr-type absolute -right-3 top-6 rotate-90 bg-[#e0353d] px-2 py-0.5 text-[9px] font-bold uppercase text-white">
                      {x.tag}
                    </span>
                  </Card>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Toolbox */}
        <div className="mt-20">
          <p className="cr-display mb-6 text-center text-3xl text-white">My toolbox</p>
          <SkillLoops mode="creative" />
        </div>
      </div>
    </section>
  );
}
