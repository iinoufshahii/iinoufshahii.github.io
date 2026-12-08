/**
 * The single page: splash screen, navigation and the body for the current mode.
 */
import { PortfolioProvider } from "@/context/PortfolioContext";
import Navbar from "@/components/Navbar";
import PortfolioBody from "@/components/PortfolioBody";
import { TerminalSplash } from "@/components/ui/terminal-splash";

export default function Home() {
  return (
    <PortfolioProvider>
      <TerminalSplash />
      <main className="relative bg-[#050508]">
        <Navbar />
        <PortfolioBody />
      </main>
    </PortfolioProvider>
  );
}
