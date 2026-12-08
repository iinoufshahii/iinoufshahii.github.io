"use client";
/**
 * Hero section (#home): "Hi, I am Nouf Shah" in spring lettering, with the name sitting both
 * behind and in front of a tablet whose screen reveals the real photo under the pixel portrait.
 */
import { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowDown } from "lucide-react";
import { GradientASCII } from "@/components/react-bits";
import { HoverReveal } from "@/components/ui/hover-reveal";
import { SpringLettering } from "@/components/ui/spring-lettering";

const NAME = "Nouf Shah";
const nameSize = "text-[19vw] sm:text-[17vw] lg:text-[13rem]";

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(-1);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  // The tablet starts tipped back and lies flat as you scroll.
  const rotateX = useTransform(scrollYProgress, [0, 0.45], [18, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.45], [0.96, 1.02]);

  return (
    <section ref={ref} id="home" className="relative min-h-screen overflow-hidden mesh-bg grid-pattern pb-16 pt-28 md:pt-32">
      {/* Animated ASCII gradient backdrop */}
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-50 [mask-image:linear-gradient(to_bottom,#000_55%,transparent)]">
        <GradientASCII colors={["#1e3fd8", "#f6f8ff", "#a5d8ff", "#38bdf8"]} shape="horizon" characters=" =+xX0S8#@" cellSize={18} density={0.8} />
      </div>
      <div aria-hidden className="pointer-events-none absolute -left-40 -top-40 h-[600px] w-[600px] rounded-full bg-violet-700/10 blur-[120px]" />

      <div className="relative mx-auto max-w-6xl px-4 text-center">
        <h1 className="sr-only">Hi, I am Nouf Shah</h1>

        <SpringLettering
          text="Hi, I am"
          className="dev-display text-2xl font-medium text-sky-200/90 sm:text-4xl"
          stagger={0.04}
        />

        {/* Name, tablet, then an outlined copy of the name on top: the letters read as both behind and over the screen. */}
        <div className="relative mt-1">
          <div className={`dev-display font-bold leading-[0.85] tracking-[-0.05em] ${nameSize}`}>
            <SpringLettering
              text={NAME}
              delay={0.25}
              active={active}
              onActive={setActive}
              letterClassName="bg-gradient-to-b from-white via-sky-100 to-sky-400 bg-clip-text text-transparent"
            />
          </div>

          <motion.div
            style={{ rotateX, scale, transformPerspective: 1100 }}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="relative z-10 mx-auto -mt-[12vw] w-full max-w-[20rem] rounded-[28px] border-4 border-[#6C6C6C] bg-[#222] p-2 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.8)] sm:max-w-md md:p-3 lg:-mt-40 lg:max-w-lg"
          >
            <div className="h-[19rem] overflow-hidden rounded-2xl bg-[#0b2a6b] sm:h-[22rem] md:h-[25rem]">
              <HoverReveal
                cover="/dev/hero/portrait-pixel.webp"
                reveal="/dev/hero/portrait-photo.jpg"
                alt="Pixel-art portrait of Nouf. Move your cursor over it to reveal the real photo."
                focusY={0.28}
              />
            </div>
          </motion.div>

          <div aria-hidden className={`pointer-events-none absolute inset-x-0 top-0 z-20 dev-display font-bold leading-[0.85] tracking-[-0.05em] ${nameSize}`}>
            <SpringLettering
              text={NAME}
              delay={0.25}
              active={active}
              letterClassName="text-transparent [-webkit-text-stroke:1.5px_rgba(186,230,253,0.9)]"
            />
          </div>
        </div>

        <motion.a
          href="#projects"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.6 }}
          className="mt-10 inline-flex flex-col items-center gap-2 text-slate-300 transition-colors hover:text-white"
        >
          <span className="dev-mono text-xs uppercase tracking-[0.3em]">Scroll</span>
          <motion.span animate={{ y: [0, 6, 0] }} transition={{ repeat: Infinity, duration: 1.4 }}>
            <ArrowDown size={16} />
          </motion.span>
        </motion.a>
      </div>
    </section>
  );
}
