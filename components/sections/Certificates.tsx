"use client";
/**
 * Certificates section (#certificates): brand logos orbit a centre panel; clicking a logo
 * shows that certificate's details in the middle.
 */
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { OrbitImages } from "@/components/react-bits";
import { SectionHead } from "@/components/dev/SectionHead";

const certificates = [
  {
    slug: "oci-genai-pro",
    name: "OCI Generative AI Professional",
    issuer: "Oracle Cloud Infrastructure",
    issued: "Oct 2025",
    blurb:
      "Building, tracing and deploying LLM apps on OCI: prompt engineering, fine-tuning and RAG with LangChain.",
  },
  {
    slug: "claude-code-101",
    name: "Claude Code 101",
    issuer: "Claude Academy",
    issued: "Dec 2026",
    blurb:
      "Coding with an AI agent: the Explore, Plan, Code, Commit workflow, CLAUDE.md, subagents, MCP servers and hooks.",
  },
  {
    slug: "mckinsey-forward",
    name: "McKinsey.org Forward Program",
    issuer: "McKinsey.org",
    issued: "Dec 2026",
    blurb:
      "Structured problem-solving, clear communication, an adaptable mindset and a foundational digital toolkit.",
  },
  {
    slug: "outskill-genai",
    name: "Generative AI Mastermind",
    issuer: "Outskill",
    issued: "Jun 2025",
    blurb:
      "Neural networks and diffusion models; custom GPTs and agents; Make.com + ChatGPT API automations.",
  },
  {
    slug: "oci-ai-foundations",
    name: "OCI AI Foundations Associate",
    issuer: "Oracle Cloud Infrastructure",
    issued: "Oct 2025",
    blurb:
      "AI, ML and deep learning fundamentals, LLMs, and the OCI AI services portfolio.",
  },
  {
    slug: "claude-101",
    name: "Claude 101",
    issuer: "Claude Academy",
    issued: "Dec 2026",
    blurb:
      "Working with Claude end to end: setting goals, giving context, checking results, connected apps, projects and skills.",
  },
  {
    slug: "oci-cloud-foundations",
    name: "OCI Cloud Foundations Associate",
    issuer: "Oracle Cloud Infrastructure",
    issued: "Oct 2025",
    blurb:
      "OCI architecture, VCN networking, compute and storage, IAM and the shared security model.",
  },
  {
    slug: "ccna-itn",
    name: "CCNA: Introduction to Networks",
    issuer: "Cisco Networking Academy",
    issued: "Feb 2025",
    blurb:
      "Switch and router configuration, IPv4/IPv6 addressing, the OSI model and network security basics.",
  },
  {
    slug: "ai-masterclass",
    name: "AI Masterclass 1.0",
    issuer: "ReallyMaktoob",
    issued: "Dec 2026",
    blurb:
      "Certificate of completion for the AI Masterclass 1.0.",
  },
  {
    slug: "aws-cloud-101",
    name: "AWS Educate Cloud Computing 101",
    issuer: "Amazon Web Services",
    issued: "Sep 2024",
    blurb:
      "Cloud deployment models, core AWS services and the case for cloud adoption.",
  },
];

/** Certificates orbit an ellipse; the selected one is described in the middle. */
export default function Certificates() {
  const [active, setActive] = useState<number | null>(null);
  const c = active === null ? null : certificates[active];

  return (
    <section
      id="certificates"
      className="relative overflow-hidden px-4 py-24 sm:px-6 md:py-32"
    >
      <div className="mx-auto max-w-6xl">
        <SectionHead title="Certificates &" accent="awards" />

        <OrbitImages
          images={certificates.map((x) => ({
            src: `/certs/${x.slug}.png`,
            alt: x.name,
          }))}
          shape="ellipse"
          radiusX={560}
          radiusY={190}
          rotation={-6}
          itemSize={150}
          duration={36}
          depth={0.55}
          itemRadius={18}
          showPath
          pathColor="rgba(56,189,248,0.18)"
          pathDash={6}
          onItemClick={(i: number) => setActive(i)}
          centerContent={
            <div
              className="pointer-events-none w-[220px] text-center sm:w-[300px]"
              aria-live="polite"
            >
              <AnimatePresence mode="wait">
                {c ? (
                  <motion.div
                    key={c.slug}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25 }}
                  >
                    <p className="dev-mono text-[10px] uppercase tracking-[0.25em] text-sky-300/80">
                      {c.issuer} · {c.issued}
                    </p>
                    <p className="dev-display mt-2 text-base font-bold text-white sm:text-2xl">
                      {c.name}
                    </p>
                    <p className="mt-2 hidden text-xs leading-relaxed text-slate-400 md:block">
                      {c.blurb}
                    </p>
                  </motion.div>
                ) : (
                  <motion.p
                    key="hint"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="dev-mono text-xs text-slate-500"
                  >
                    Click a logo to see the certificate
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          }
        />
      </div>
    </section>
  );
}
