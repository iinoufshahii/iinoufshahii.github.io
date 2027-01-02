"use client";
/**
 * Holds the current mode ("developer" | "creative") for the whole page.
 * The address keeps it too (?mode=creative), so the Creative side can be linked to directly.
 */
import { createContext, useCallback, useContext, useEffect, useState } from "react";

type Mode = "developer" | "creative";

interface PortfolioContextType {
  mode: Mode;
  setMode: (mode: Mode) => void;
}

const TITLES: Record<Mode, string> = {
  developer: "Nouf Salar Dade Shah | AI & GenAI Engineer",
  creative: "Nouf Salar Dade Shah | UI/UX & Creative Technologist",
};

const PortfolioContext = createContext<PortfolioContextType>({
  mode: "developer",
  setMode: () => {},
});

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<Mode>("developer");

  // The page is built as Developer, so a Creative link switches just after it loads.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("mode") !== "creative") return;
    const t = setTimeout(() => setModeState("creative"), 0);
    return () => clearTimeout(t);
  }, []);

  // Next.js writes its own title shortly after loading, so ours is put back whenever that happens.
  useEffect(() => {
    const keep = () => {
      if (document.title !== TITLES[mode]) document.title = TITLES[mode];
    };
    keep();
    const watch = new MutationObserver(keep);
    watch.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => watch.disconnect();
  }, [mode]);

  const setMode = useCallback((next: Mode) => {
    setModeState(next);
    const url = new URL(window.location.href);
    if (next === "creative") url.searchParams.set("mode", "creative");
    else url.searchParams.delete("mode");
    url.hash = "";
    window.history.replaceState(window.history.state, "", url);
  }, []);

  return (
    <PortfolioContext.Provider value={{ mode, setMode }}>
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  return useContext(PortfolioContext);
}
