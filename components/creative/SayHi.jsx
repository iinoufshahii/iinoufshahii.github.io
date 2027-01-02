"use client";
/** The footer: say hi, and a coffee that pours when you get there. */
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { FaGithub, FaLinkedinIn } from "react-icons/fa";
import { contact } from "@/lib/contact";
import { useNear } from "@/lib/use-near";
import { CoffeePourLoop } from "@/components/ui/coffee-pour-loop";
import { FREELANCE, greetings, offer } from "./content";
import { Clouds, LiquidLink } from "./pieces";
import SplitFlapText from "./SplitFlapText";

/** The coffee pours when you reach it, not while it is still far below the screen. */
function CoffeeCorner() {
  const box = useRef(null);
  const { yet, now } = useNear(box, "-80px 0px");
  return (
    <div className="nb-coffee-corner">
      <div className="nb-board">
        {now && (
          <SplitFlapText words={offer} charset="alpha" padTo={15} flipDuration={0.09} stagger={0.045} flipsPerChar={5} cycleDelay={2600} gap={3} tileRadius={5} tileColor="#17181c" textColor="#fff8ea" depth={0.6} glare={0.35} fontSize="calc((100cqi - 42px) / 11.7)" />
        )}
      </div>
      <div ref={box} className="nb-coffee">{yet && <CoffeePourLoop playing={now} />}</div>
      <LiquidLink href={FREELANCE} className="cr-display" radius={99} textColor="#111" baseColor="#ffffff" idleIntensity={0.7} thickness={1.8} glow={1.4} shineSize={26}>
        Click here to discuss it over a coffee
      </LiquidLink>
    </div>
  );
}

/** On its own, so changing the word does not redraw the whole footer. */
function Greeting() {
  const [g, setG] = useState(0);
  const still = useReducedMotion();
  useEffect(() => {
    if (still) return;
    const t = setInterval(() => setG((v) => (v + 1) % greetings.length), 1800);
    return () => clearInterval(t);
  }, [still]);
  return (
    <span className="cr-sticker">
      <AnimatePresence mode="wait">
        <motion.em key={greetings[g]} initial={{ y: "40%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: "-40%", opacity: 0 }} transition={{ duration: 0.25 }}>
          {greetings[g]}
        </motion.em>
      </AnimatePresence>
    </span>
  );
}

export function SayHi() {
  return (
    <footer id="say-hi" data-chapter className="nb-hi">
      <Clouds />
      <div className="nb-hi-in">
        <div>
          <h2 className="cr-display" aria-label="Say hi">Say <Greeting /></h2>
          <a className="nb-email" href={`mailto:${contact.email}`}>{contact.email}</a>
          <p className="nb-social">
            <a className="nb-button cr-display" href={contact.cv} target="_blank" rel="noreferrer">See resume</a>
            <a className="nb-round" href={contact.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><FaLinkedinIn size={18} /></a>
            <a className="nb-round" href={contact.github} target="_blank" rel="noreferrer" aria-label="GitHub"><FaGithub size={20} /></a>
          </p>
        </div>
        <CoffeeCorner />
        <p className="nb-copy cr-type">© 2026 Nouf Salar Dade Shah. Designed & built by me, with a lot of iterations.</p>
      </div>
    </footer>
  );
}
