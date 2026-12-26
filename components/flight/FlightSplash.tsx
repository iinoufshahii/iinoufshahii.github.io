"use client";
/**
 * The Creative side's splash: a link to ?mode=creative opens on this blue sky, and the plane slices it open.
 * The small script in app/layout.tsx decides before the first paint (html[data-start]):
 *   "fly"       first visit in this tab: play the flight
 *   "creative"  already flown, or reduced motion: hold the sky only until the page is ready
 */
import { useEffect, useRef } from "react";
import { NunMark } from "@/components/ui/nun-mark";
import { FLOWN_KEY, takeOff } from "./takeOff";

const reveal = () => {
  delete document.documentElement.dataset.start;
};

export function FlightSplash() {
  const sky = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  const skipped = useRef(false);

  useEffect(() => {
    const start = document.documentElement.dataset.start;
    if (!start || started.current) return;
    started.current = true;
    if (start === "fly") takeOff(reveal, { source: sky.current, cancelled: () => skipped.current });
    else import("@/components/creative/CreativePortfolio").then(() => setTimeout(reveal, 60), reveal);
  }, []);

  const skip = () => {
    skipped.current = true;
    document.querySelectorAll(".fl-boarding").forEach((el) => el.remove());
    try {
      sessionStorage.setItem(FLOWN_KEY, "1");
    } catch {}
    reveal();
  };

  return (
    <div ref={sky} className="cr-takeoff">
      {/* eslint-disable-next-line @next/next/no-img-element -- static export */}
      {[1, 2, 3].map((n) => <img key={n} src="/creative/stops/cloud.webp" alt="" loading="lazy" />)}
      <div className="cr-takeoff-name">
        <NunMark className="h-14 w-14" />
        <p className="cr-display"><b>Nouf</b>.Creative</p>
        <p className="cr-type">Flight to the creative side</p>
      </div>
      <button type="button" onClick={skip}>Skip</button>
    </div>
  );
}
