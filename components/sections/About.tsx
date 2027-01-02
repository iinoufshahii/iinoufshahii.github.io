"use client";
/**
 * About section (#about): bento grid with the intro, the turntable character, education,
 * work experience, quick facts and a pointer to Creative mode.
 */
import { contact } from "@/lib/contact";
import { motion } from "motion/react";
import { ArrowUpRight, MapPin, Languages, Zap } from "lucide-react";
import { Prism } from "@/components/react-bits";
import { SectionHead } from "@/components/dev/SectionHead";
import { SpriteSpin } from "@/components/ui/sprite-spin";

const education = [
  { period: "Graduated 2026", title: "B.S. Computer Science", place: "INTI International University", note: "Cloud Computing" },
  { period: "Completed Dec 2023", title: "Foundation in IT", place: "INTI International University", note: "Nilai, Malaysia" },
];

const work = [
  {
    period: "May 2022 – Aug 2024",
    role: "Designer & Editor",
    org: "Freelance",
    line: "50+ UI prototypes, web pages and content pieces for 20+ clients.",
  },
  {
    period: "Jan – May 2026",
    role: "Jr. Software Dev & AI Engineer (Intern)",
    org: "Interact Technology",
    line: "Trained object detection models to recognise products in store photos, helped design an LLM step that tells look-alikes apart, and built the React screens that show the results.",
  },
];

const card = "rounded-3xl border border-white/10 bg-[#0a0d18]/80 p-6 backdrop-blur-xl sm:p-7";
const label = "dev-mono text-[11px] uppercase tracking-[0.2em] text-sky-300/80";

function Tile({ className = "", delay = 0, children }: { className?: string; delay?: number; children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.5, delay }}
      className={`${card} ${className}`}
    >
      {children}
    </motion.div>
  );
}

export default function About() {

  return (
    <section id="about" className="relative overflow-hidden px-4 py-24 sm:px-6 md:py-32">
      {/* Prism light behind the bento, faded at the edges */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_50%_50%,#000_30%,transparent_75%)]"
      >
        <Prism animationType="rotate" timeScale={0.3} glow={0.9} scale={3.2} colors={["#1e3fd8", "#38bdf8", "#a78bfa"]} noise={0} />
      </div>

      <div className="relative mx-auto max-w-6xl">
        <SectionHead title="A bit about" accent="me" />

        <div className="grid gap-4 md:grid-cols-3">
          {/* Context */}
          <Tile className="md:col-span-2">
            <p className={label}>&gt; some_context</p>
            <h3 className="dev-display mt-3 text-3xl font-bold text-white">Engineer by degree, designer by habit.</h3>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-400 sm:text-base">
              <p>
                I&apos;m a Computer Science graduate with a major in Cloud Computing from INTI International University, Malaysia and an{" "}
                <span className="text-sky-300">Oracle Certified Generative AI Professional</span>. I build AI systems end to end:
                data, models, APIs and the app people actually touch.
              </p>
              <p>
                I&apos;m happiest where LLMs, computer vision and cloud meet a clean interface. I pick things up fast, and I
                like the messy problems.
              </p>
            </div>
          </Tile>

          {/* Avatar */}
          <Tile delay={0.05} className="relative flex min-h-[380px] items-end justify-center overflow-hidden !p-0">
            <div className="dev-grid-bg absolute inset-0 bg-gradient-to-br from-[#1e3fd8]/40 via-[#0b1020] to-[#7c3aed]/30" />
            {/* Spotlight behind the turntable, plus a floor shadow */}
            <div aria-hidden className="absolute left-1/2 top-[12%] h-[75%] w-[80%] -translate-x-1/2 rounded-full bg-sky-400/20 blur-3xl" />
            <div aria-hidden className="absolute bottom-[6%] left-1/2 h-4 w-28 -translate-x-1/2 rounded-[50%] bg-black/70 blur-md" />
            <SpriteSpin
              src="/dev/about/character-turntable.webp"
              cols={12}
              rows={6}
              aspect={167 / 520}
              label="3D model of Nouf slowly turning around"
              className="relative mb-6 h-[330px] [filter:drop-shadow(0_0_1px_rgba(186,230,253,0.7))_drop-shadow(0_0_14px_rgba(56,189,248,0.35))]"
            />
            <span className="dev-mono absolute bottom-3 left-3 rounded-full border border-white/15 bg-black/50 px-3 py-1 text-[10px] text-emerald-300 backdrop-blur">
              ● Available Now
            </span>
          </Tile>

          {/* Education */}
          <Tile delay={0.1}>
            <p className={label}>&gt; education</p>
            <ol className="mt-5 space-y-5">
              {education.map((e) => (
                <li key={e.title} className="border-l border-sky-400/30 pl-4">
                  <p className="dev-mono text-[11px] text-slate-500">{e.period}</p>
                  <p className="font-semibold text-white">{e.title}</p>
                  <p className="text-xs text-slate-400">
                    {e.place} · {e.note}
                  </p>
                </li>
              ))}
            </ol>
          </Tile>

          {/* Work experience */}
          <Tile delay={0.15} className="md:col-span-2">
            <div className="flex items-center justify-between">
              <p className={label}>&gt; work_experience</p>
              <a href={contact.cv} target="_blank" rel="noreferrer" className="dev-mono inline-flex items-center gap-1 text-xs text-slate-300 hover:text-sky-300">
                resume <ArrowUpRight size={13} />
              </a>
            </div>
            <ol className="relative mt-6 grid gap-6 sm:grid-cols-2">
              <span aria-hidden className="absolute left-0 right-0 top-[5px] hidden h-px bg-gradient-to-r from-sky-400/50 via-white/15 to-transparent sm:block" />
              {work.map((w) => (
                <li key={w.org} className="relative">
                  <span aria-hidden className="relative z-10 block h-[11px] w-[11px] rounded-full border-2 border-sky-300 bg-[#0a0d18]" />
                  <p className="dev-mono mt-3 text-[11px] text-slate-500">{w.period}</p>
                  <p className="font-semibold text-white">{w.role}</p>
                  <p className="text-xs text-sky-300/80">{w.org}</p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{w.line}</p>
                </li>
              ))}
            </ol>
          </Tile>

          {/* Quick facts */}
          <Tile delay={0.2} className="md:col-span-2">
            <p className={label}>&gt; quick_facts</p>
            <ul className="mt-5 grid gap-4 sm:grid-cols-3">
              {[
                { Icon: MapPin, k: "Based in", v: "Mumbai, India", s: "Open to relocation" },
                { Icon: Languages, k: "Speaks", v: "English (TOEFL 100)", s: "Urdu, Hindi, Arabic" },
                { Icon: Zap, k: "Status", v: "Available now", s: "Full time" },
              ].map(({ Icon, k, v, s }) => (
                <li key={k} className="flex gap-3">
                  <Icon size={18} className="mt-0.5 shrink-0 text-sky-300" />
                  <div>
                    <p className="dev-mono text-[10px] uppercase tracking-widest text-slate-500">{k}</p>
                    <p className="text-sm font-medium text-white">{v}</p>
                    <p className="text-xs text-slate-500">{s}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Tile>

          {/* Creative side teaser */}
          <Tile delay={0.25} className="bg-gradient-to-br from-[#e0353d]/20 to-[#0a0d18]/80">
            <p className={label}>&gt; off_the_clock</p>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              I also design interfaces, edit video and make things move. That lives in a whole other world.
            </p>
            <p className="dev-mono mt-4 inline-flex items-center gap-1 text-xs text-rose-300">
              pull the cord, top right <ArrowUpRight size={13} />
            </p>
          </Tile>
        </div>
      </div>
    </section>
  );
}
