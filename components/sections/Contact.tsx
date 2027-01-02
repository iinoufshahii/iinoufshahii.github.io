"use client";
/**
 * Contact section (#contact): the draggable lanyard badge (three.js, loaded lazily and
 * client-only) and a row of round contact links.
 */
import dynamic from "next/dynamic";
import { useRef, type ComponentType } from "react";
import { motion } from "motion/react";
import { Phone, FileText } from "lucide-react";
import { FaGithub, FaLinkedinIn } from "react-icons/fa6";
import type { LanyardProps } from "@/components/react-bits";
import { SectionHead } from "@/components/dev/SectionHead";
import { contact } from "@/lib/contact";
import { useNear } from "@/lib/use-near";

const Lanyard = dynamic<LanyardProps>(
  () => import("@/components/Lanyard").then((m) => m.default as unknown as ComponentType<LanyardProps>),
  { ssr: false }
);

const round =
  "group grid h-14 w-14 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-slate-300 backdrop-blur transition-all hover:-translate-y-0.5 hover:border-sky-400/50 hover:bg-sky-400/10 hover:text-white";

function Tip({ children }: { children: string }) {
  return (
    <span className="dev-mono pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-black/80 px-2 py-0.5 text-[10px] text-slate-200 opacity-0 transition-opacity group-hover:opacity-100">
      {children}
    </span>
  );
}

export default function Contact() {
  // The badge brings three.js with it, so it waits until you are most of the way down the page.
  const badge = useRef<HTMLDivElement>(null);
  const { yet } = useNear(badge, "1000px");
  return (
    <section id="contact" className="relative overflow-hidden px-4 pt-24 sm:px-6 md:pt-32">
      {/* Soft glow rising from the bottom, like a stage light */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-1/3 h-[60%] bg-[radial-gradient(ellipse_50%_50%_at_50%_60%,rgba(30,63,216,0.3),transparent_70%)]" />

      <div className="relative mx-auto max-w-4xl">
        <SectionHead
          title="Your turn."
          accent="Say hello"
          sub="Have a role, a project, or just want to talk AI? My inbox is open."
        />

        {/* Badge on a lanyard: drag it around */}
        <div ref={badge} className="relative h-[440px] w-full">
          {yet && <Lanyard frontImage="/lanyard/front.jpg" backImage="/lanyard/back.png" />}
        </div>

        <motion.ul
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mt-6 flex flex-wrap items-center justify-center gap-3"
          aria-label="Contact links"
        >
          <li className="relative">
            <a href={contact.github} target="_blank" rel="noreferrer" aria-label="GitHub" className={round}>
              <FaGithub size={20} />
              <Tip>GitHub</Tip>
            </a>
          </li>
          <li className="relative">
            <a href={contact.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className={round}>
              <FaLinkedinIn size={19} />
              <Tip>LinkedIn</Tip>
            </a>
          </li>
          <li>
            <a
              href={`mailto:${contact.email}`}
              className="dev-mono flex h-14 min-w-[220px] items-center justify-center rounded-full border border-sky-400/30 bg-gradient-to-r from-[#1e3fd8]/40 to-sky-500/20 px-8 text-sm text-white backdrop-blur transition-all hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-[0_0_30px_rgba(56,189,248,0.35)]"
            >
              Email me
            </a>
          </li>
          <li className="relative">
            <a href={`tel:${contact.phone.replaceAll(" ", "")}`} aria-label="Phone" className={round}>
              <Phone size={18} />
              <Tip>{contact.phone}</Tip>
            </a>
          </li>
          <li className="relative">
            <a href={contact.cv} target="_blank" rel="noreferrer" aria-label="Open my resume (PDF)" className={round}>
              <FileText size={18} />
              <Tip>Resume</Tip>
            </a>
          </li>
        </motion.ul>
      </div>
    </section>
  );
}
