"use client";
/**
 * Holds the current mode ("developer" | "creative") for the whole page.
 */
import { createContext, useContext, useState } from "react";

type Mode = "developer" | "creative";

interface PortfolioContextType {
  mode: Mode;
  setMode: (mode: Mode) => void;
}

const PortfolioContext = createContext<PortfolioContextType>({
  mode: "developer",
  setMode: () => {},
});

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<Mode>("developer");
  return (
    <PortfolioContext.Provider value={{ mode, setMode }}>
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  return useContext(PortfolioContext);
}
