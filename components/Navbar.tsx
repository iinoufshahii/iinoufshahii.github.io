"use client";
/**
 * Site navigation for both modes, plus the pull-cord that switches between them.
 */
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Code2, Menu, Palette, X } from "lucide-react";
import { NunMark } from "@/components/ui/nun-mark";
import { RopeToggle } from "@/components/ui/rope-toggle";
import { SideDock } from "@/components/dev/SideDock";
import { usePortfolio } from "@/context/PortfolioContext";

const creativeLinks = [
  { label: "Work", href: "#work" },
  { label: "Extras", href: "#extras" },
  { label: "About", href: "#about-desk" },
  { label: "Say hi", href: "#say-hi" },
];

/** Developer mode gets the side dock; Creative mode keeps its sticker-style top bar. The pull-cord switches between them. */
export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { mode, setMode } = usePortfolio();
  const creative = mode === "creative";

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  // The cord hangs from the top-right corner in both modes.
  const rope = (
    <div className="fixed right-3 top-0 z-[60] md:right-6">
      <RopeToggle
        on={creative}
        onToggle={() => setMode(creative ? "developer" : "creative")}
        label={creative ? "Switch to Developer mode" : "Switch to Creative mode"}
        bead={creative ? <Code2 size={16} /> : <Palette size={16} />}
        beadColor={creative ? "#2563eb" : "#e0353d"}
        color={creative ? "#f5f5f5" : "#cbd5e1"}
        hint="pull"
        length={74}
      />
    </div>
  );

  if (!creative)
    return (
      <>
        <SideDock />
        {rope}
      </>
    );

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled ? "bg-[#0d0d0d]/90 backdrop-blur-xl border-b-2 border-[#e0353d]" : "bg-transparent"
        }`}
      >
        <nav className="max-w-7xl mx-auto pl-4 pr-24 sm:pl-6 lg:pl-8 lg:pr-28 h-16 flex items-center justify-between">
          <a href="#home" className="text-xl font-bold tracking-tight flex items-center gap-1">
            <NunMark className="mr-2 h-9 w-9 text-white drop-shadow-[3px_3px_0_#e0353d]" />
            <span className="cr-display text-[#e0353d]">Nouf</span>
            <span className="cr-display text-white">.Creative</span>
          </a>

          <ul className="hidden md:flex items-center gap-1">
            {creativeLinks.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="cr-type px-3 py-1.5 text-xs uppercase text-white/70 hover:text-[#e0353d] transition-colors">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>

          <a
            href="#say-hi"
            className="hidden md:inline-block cr-display bg-[#e0353d] px-5 py-1.5 text-lg text-white shadow-[3px_3px_0_#fff] transition-transform hover:-translate-y-0.5"
          >
            Hire Me
          </a>

          <button
            className="md:hidden p-2 text-white/70 hover:text-[#e0353d] transition-colors"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </nav>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="md:hidden overflow-hidden bg-[#0d0d0d]/95 backdrop-blur-xl border-b-2 border-[#e0353d]"
            >
              <div className="px-6 py-5 space-y-1">
                {creativeLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="cr-type block py-3 text-white/70 hover:text-[#e0353d] transition-colors border-b border-white/5 last:border-0 text-sm uppercase"
                    onClick={() => setMobileOpen(false)}
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
      {rope}
    </>
  );
}
