"use client";
/**
 * Projects section (#projects): two featured case studies in phone frames (with animated app
 * demos), then the "More projects" folder that opens into a card for each remaining repo.
 */
import { useState } from "react";
import Image from "next/image";
import { PlannerDemo } from "@/components/ui/planner-demo";
import { ShelfDemo } from "@/components/ui/shelf-demo";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { FaGithub } from "react-icons/fa6";
import {
  featuredProjects,
  codingProjects,
  type FeaturedProject,
  type Project,
} from "@/lib/projects";
import { FrameBorder } from "@/components/ui/frame-border";
import { DeviceFrame } from "@/components/ui/device-frame";
import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { FolderProps } from "@/components/react-bits";
import { SectionHead } from "@/components/dev/SectionHead";
import { WaveLettering } from "@/components/ui/wave-lettering";

/** One featured project: a floating phone beside a serif heading, the problem, what I built, what I learned and a code link. */
function Featured({ p, i }: { p: FeaturedProject; i: number }) {
  const flip = i % 2 === 1;
  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.6 }}
      className={`grid items-center gap-8 px-6 py-9 sm:px-10 md:gap-12 md:py-11 ${flip ? "md:grid-cols-[1fr_minmax(0,190px)]" : "md:grid-cols-[minmax(0,190px)_1fr]"}`}
    >
      <DeviceFrame
        label={`${p.title} on a phone`}
        className={`mx-auto w-[160px] sm:w-[180px] ${flip ? "md:order-2" : ""}`}
      >
        {p.slug === "adaptive-planner" ? (
          <PlannerDemo />
        ) : p.slug === "shelf-detection" ? (
          <ShelfDemo />
        ) : (
          p.image && (
            <Image
              src={p.image}
              alt=""
              fill
              sizes="180px"
              className="object-cover"
            />
          )
        )}
      </DeviceFrame>

      <div className={flip ? "md:order-1 md:text-right" : ""}>
        <p className="dev-mono text-[11px] uppercase tracking-[0.2em] text-sky-300/70">
          {p.kicker}
        </p>
        <h3 className="dev-serif mt-2 text-3xl leading-[1.05] text-white sm:text-4xl">
          {p.title}
        </h3>

        <dl
          className={`mt-5 max-w-lg space-y-3 text-sm leading-relaxed ${flip ? "md:ml-auto" : ""}`}
        >
          <div>
            <dt className="dev-serif text-base italic text-rose-200/90">
              The problem
            </dt>
            <dd className="text-slate-400">{p.problem}</dd>
          </div>
          <div>
            <dt className="dev-serif text-base italic text-emerald-200/90">
              What I built
            </dt>
            <dd className="text-slate-300">{p.built}</dd>
          </div>
          {p.learned && (
            <div>
              <dt className="dev-serif text-base italic text-sky-200/90">
                What I learned
              </dt>
              <dd className="text-slate-300">{p.learned}</dd>
            </div>
          )}
        </dl>

        {p.github && (
          <div className="mt-6">
            <a
              href={p.github}
              target="_blank"
              rel="noreferrer"
              className="dev-mono inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-400/5 px-4 py-2 text-xs text-sky-100 transition-colors hover:border-sky-300 hover:bg-sky-400/10"
            >
              <FaGithub size={14} /> View the code <ArrowUpRight size={13} />
            </a>
          </div>
        )}
      </div>
    </motion.article>
  );
}

/** The card that springs out of the folder for the picked project. */
function ProjectCard({ p }: { p: Project }) {
  return (
    <motion.a
      key={p.slug}
      href={p.github}
      target="_blank"
      rel="noreferrer"
      initial={{ opacity: 0, y: 50, rotate: -8, scale: 0.85 }}
      animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
      exit={{ opacity: 0, y: 30, rotate: 6, scale: 0.9 }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
      whileHover={{ y: -6, rotate: -1 }}
      className="block w-[260px] overflow-hidden rounded-2xl border border-white/10 bg-[#0b1020] shadow-2xl shadow-black/60 outline-none transition-colors hover:border-sky-400/50 focus-visible:border-sky-400"
    >
      <div className="space-y-2 p-5">
        <p className="dev-mono text-[10px] uppercase tracking-widest text-sky-300/80">
          {p.type}
        </p>
        <p className="dev-serif text-2xl leading-tight text-white">{p.title}</p>
        <p className="text-xs leading-relaxed text-slate-400">
          {p.description}
        </p>
        <p className="dev-mono flex items-center gap-1.5 pt-1 text-[11px] text-sky-200">
          <FaGithub size={12} /> open on GitHub <ArrowUpRight size={12} />
        </p>
      </div>
    </motion.a>
  );
}

// The folder reads colours from a canvas, so it can only render in the browser.
const Folder = dynamic<FolderProps>(
  () =>
    import("@/components/Folder").then(
      (m) => m.default as unknown as ComponentType<FolderProps>,
    ),
  { ssr: false },
);

/** Documents inside the folder: one per repo (the component shows at most six). */
const FOLDER_ITEMS = codingProjects.map((p) => ({
  title: p.title.split(" — ")[0],
  content: (
    <div className="folder-doc">
      <span
        style={{
          color: "#0b1020",
          fontSize: 13,
          fontWeight: 700,
          lineHeight: 1.15,
        }}
      >
        {p.title.split(" — ")[0]}
      </span>
      <span style={{ color: "#2563eb", fontSize: 10, marginTop: 4 }}>
        {p.type}
      </span>
      <span className="folder-doc-line" style={{ width: "92%" }} />
      <span className="folder-doc-line" style={{ width: "84%" }} />
      <span className="folder-doc-block" />
      <span className="folder-doc-line" style={{ width: "70%" }} />
    </div>
  ),
}));

export default function Projects() {
  const [picked, setPicked] = useState<string | null>(null);
  const current = codingProjects.find((p) => p.slug === picked);

  return (
    <section
      id="projects"
      className="relative overflow-hidden px-4 py-24 sm:px-6 md:py-32"
    >
      <div className="mx-auto max-w-6xl">
        <SectionHead title="Things I" accent="built" />

        <FrameBorder className="mx-auto max-w-5xl">
          <div className="divide-y divide-white/10">
            {featuredProjects.map((p, i) => (
              <Featured key={p.slug} p={p} i={i} />
            ))}
          </div>
        </FrameBorder>

        {/* More projects live in a folder: open it, then pick a document to pull its card out. */}
        <div className="relative mt-28 py-16">
          <WaveLettering
            text="MORE PROJECTS"
            rows={5}
            className="dev-display absolute inset-0 text-[11vw] font-bold text-transparent [-webkit-text-stroke:1px_rgba(56,189,248,0.22)] [mask-image:radial-gradient(ellipse_at_center,#000_35%,transparent_75%)] md:text-8xl"
          />
          <div className="relative flex flex-col items-center gap-16 lg:flex-row lg:items-center lg:justify-center lg:gap-12">
            <div className="flex w-full max-w-[540px] shrink-0 justify-center pt-52 pb-4 text-center">
              <Folder
                items={FOLDER_ITEMS}
                label="More projects"
                color="#2563eb"
                paperColor="#eff6ff"
                size={1.15}
                zoomOnClick={false}
                onItemClick={(_, i) =>
                  setPicked(codingProjects[i]?.slug ?? null)
                }
                onOpenChange={(open) => {
                  // Closing the folder also puts the picked project card away.
                  if (!open) setTimeout(() => setPicked(null), 0);
                }}
                className="dev-mono"
              />
            </div>

            <div className="relative z-10 flex min-h-[300px] w-[260px] shrink-0 items-center justify-center lg:mt-40">
              <AnimatePresence mode="wait">
                {current ? (
                  <ProjectCard key={current.slug} p={current} />
                ) : (
                  <motion.p
                    key="hint"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="dev-mono text-center text-xs leading-relaxed text-slate-500"
                  >
                    Open the folder,
                    <br />
                    then pick a project.
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
