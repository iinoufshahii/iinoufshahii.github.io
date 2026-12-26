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

  useEffect(() => {
    document.title = TITLES[mode];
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
