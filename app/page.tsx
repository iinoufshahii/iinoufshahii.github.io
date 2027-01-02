/**
 * The single page: splash screens (a terminal for Developer, the flight for a Creative link), navigation and the body for the current mode.
 */
import { PortfolioProvider } from "@/context/PortfolioContext";
import Navbar from "@/components/Navbar";
import PortfolioBody from "@/components/PortfolioBody";
import { FlightSplash } from "@/components/flight/FlightSplash";
import { TerminalSplash } from "@/components/ui/terminal-splash";

export default function Home() {
  return (
    <PortfolioProvider>
      <TerminalSplash />
      <FlightSplash />
      <main className="relative bg-[#050508]">
        <Navbar />
        <PortfolioBody />
      </main>
    </PortfolioProvider>
  );
}
