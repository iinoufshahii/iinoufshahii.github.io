"use client";
/**
 * Chooses which site to render for the current mode: the Developer sections or Creative mode.
 */
import { useEffect } from "react";
import { usePortfolio } from "@/context/PortfolioContext";
import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Skills from "@/components/sections/Skills";
import Certificates from "@/components/sections/Certificates";
import Projects from "@/components/sections/Projects";
import Contact from "@/components/sections/Contact";
import DevFooter from "@/components/sections/DevFooter";
import dynamic from "next/dynamic";

// Creative mode is a whole second site; only download it when someone pulls the cord.
const CreativePortfolio = dynamic(() => import("@/components/creative/CreativePortfolio"), {
  loading: () => <div className="min-h-screen bg-[#a6cce9]" />,
});

/** Developer and Creative are two separate sites; the Navbar switch picks one. */
export default function PortfolioBody() {
  const { mode } = usePortfolio();
  // Switching modes swaps the whole page, so start the new one from the top (after it renders).
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [mode]);
  if (mode === "creative") return <CreativePortfolio />;
  return (
    // The side dock floats over the page; phones get room for the bottom dock.
    <div className="pb-16 md:pb-0">
      <Hero />
      <Projects />
      <About />
      <Skills />
      <Certificates />
      <Contact />
      <DevFooter />
    </div>
  );
}
