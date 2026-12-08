"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { FaGithub, FaLinkedinIn } from "react-icons/fa6";
import { contact } from "@/lib/creative";
import { Loofy } from "./loofy";

const greetings = ["Hi", "Hello", "Salam", "Hai"];

/** Big red sign-off with contact links. */
export default function SayHi() {
  const [g, setG] = useState(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setG((v) => (v + 1) % greetings.length), 1800);
    return () => clearInterval(t);
  }, [reduce]);

  return (
    <footer id="say-hi" className="cr-sunburst-red relative overflow-hidden text-white">
      <div className="relative mx-auto flex max-w-6xl flex-col gap-8 px-6 pb-10 pt-24 lg:pl-24">
        <h2 className="cr-display flex flex-wrap gap-x-5 text-7xl sm:text-9xl md:text-[11rem]">
          <span>Say</span>
          <span className="relative inline-block min-w-[3ch]">
            <AnimatePresence mode="wait">
              <motion.span
                key={greetings[g]}
                initial={{ y: "60%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: "-60%", opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="inline-block"
              >
                {greetings[g]}
              </motion.span>
            </AnimatePresence>
          </span>
        </h2>

        <a href={`mailto:${contact.email}`} className="w-fit text-2xl font-bold underline-offset-8 hover:underline sm:text-4xl">
          {contact.email}
        </a>

        <div className="flex flex-wrap items-center gap-4">
          <a
            href={contact.cv}
            download
            className="cr-display border-2 border-[#111] bg-white px-6 py-2.5 text-xl text-[#111] shadow-[5px_5px_0_#111] transition-transform hover:-translate-y-0.5"
          >
            See resume
          </a>
          <a href={contact.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="grid h-12 w-12 place-items-center rounded-full border-2 border-white hover:bg-white hover:text-[#e0353d]">
            <FaLinkedinIn size={18} />
          </a>
          <a href={contact.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="grid h-12 w-12 place-items-center rounded-full border-2 border-white hover:bg-white hover:text-[#e0353d]">
            <FaGithub size={20} />
          </a>
        </div>

        {/* Loofy sitting in her box */}
        <div aria-hidden className="absolute bottom-10 right-6 hidden w-56 md:block">
          <motion.div
            initial={{ y: 60 }}
            whileInView={{ y: 0 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 120, damping: 12 }}
            className="relative mx-auto flex w-44 justify-center"
          >
            <Loofy height={170} idle={false} />
          </motion.div>
          <div className="relative -mt-10 h-20 border-2 border-[#111] bg-[#b8222b] shadow-[5px_5px_0_#111]">
            <span className="cr-display absolute inset-0 grid place-items-center text-2xl text-white/90">Hire me</span>
          </div>
        </div>

        <p className="cr-type border-t border-white/30 pt-5 text-center text-[11px] text-white/80">
          © 2026 Nouf Salar Dade Shah. Designed &amp; built by me, with a lot of iterations.
        </p>
      </div>
    </footer>
  );
}
