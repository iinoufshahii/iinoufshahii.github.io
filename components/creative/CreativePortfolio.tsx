"use client";
import Dock from "./Dock";
import CreativeHero from "./CreativeHero";
import WorkIssues from "./WorkIssues";
import Extras from "./Extras";
import AboutDesk from "./AboutDesk";
import SayHi from "./SayHi";
import { LoofyProvider } from "./loofy";
import LoofyPet from "./LoofyPet";

/** Creative mode: its own page, theme and navigation. */
export default function CreativePortfolio() {
  return (
    <LoofyProvider>
      <div className="bg-[#0d0d0d]">
        <Dock />
        <CreativeHero />
        <WorkIssues />
        <Extras />
        <AboutDesk />
        <SayHi />
        <LoofyPet />
      </div>
    </LoofyProvider>
  );
}
