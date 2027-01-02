"use client";
/**
 * The pull-cord that switches between the two sides, plus the Developer side's dock.
 * The Creative side brings its own top bar and menu (see CreativePortfolio).
 */
import { Code2, Palette } from "lucide-react";
import { RopeToggle } from "@/components/ui/rope-toggle";
import { SideDock } from "@/components/dev/SideDock";
import { takeOff, warmUp } from "@/components/flight/takeOff";
import { usePortfolio } from "@/context/PortfolioContext";

export default function Navbar() {
  const { mode, setMode } = usePortfolio();
  const creative = mode === "creative";

  return (
    <>
      {!creative && <SideDock />}
      {/* The cord hangs from the top-right corner on both sides. */}
      <div className="fixed right-3 top-0 z-[60] md:right-6" onPointerOver={creative ? undefined : warmUp}>
        <RopeToggle
          on={creative}
          onToggle={() => (creative ? setMode("developer") : takeOff(() => setMode("creative")))}
          label={creative ? "Switch to Developer mode" : "Switch to Creative mode"}
          bead={creative ? <Code2 size={16} /> : <Palette size={16} />}
          beadColor={creative ? "#2563eb" : "#e0353d"}
          color={creative ? "#111111" : "#cbd5e1"}
          hint="pull"
          length={74}
        />
      </div>
    </>
  );
}
