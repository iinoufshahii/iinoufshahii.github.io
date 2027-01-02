/**
 * Developer to Creative goes by plane. Everything heavy (three.js, the cabin, the card) loads here, on demand.
 * If the flight can't load or fails, the page simply switches.
 */
import { createRoot } from "react-dom/client";
import { contact } from "@/lib/contact";

/** Set once someone has flown in this tab, so a reload goes straight to the page. Also read in app/layout.tsx. */
export const FLOWN_KEY = "nouf:flight-seen";

const loadFlight = () => import("./flight");

/** Fetch the flight and the Creative page early, as the cursor reaches the cord. */
export function warmUp() {
  loadFlight().catch(() => {});
  import("@/components/creative/CreativePortfolio").catch(() => {});
}

/** The live contact card that lifts off the tray: resolves to mount(element), which returns its unmount. */
async function card() {
  const { default: ContactCard } = await import("./ContactCard");
  return (el: HTMLElement) => {
    const root = createRoot(el);
    root.render(<ContactCard {...details} />);
    return () => root.unmount();
  };
}

const details = { name: "Nouf Salar Dade Shah", role: "UI/UX & Creative Technologist", status: "Open to work", ...contact };

/** How long the pulled cord swings back before the heavy loading starts, which would freeze it mid-swing. */
const CORD_SWING = 600;

type Options = {
  /** What the plane slices open; the page itself unless given. */
  source?: HTMLElement | null;
  /** True once the visitor has skipped while the flight was still loading. */
  cancelled?: () => boolean;
};

export async function takeOff(land: () => void, { source, cancelled }: Options = {}) {
  const commit = () => {
    try {
      sessionStorage.setItem(FLOWN_KEY, "1");
    } catch {}
    land();
  };
  try {
    // The Creative page must be ready before the plane lands on it.
    const swing = new Promise((done) => setTimeout(done, source ? 0 : CORD_SWING));
    const [{ playFlight }] = await Promise.all([loadFlight(), import("@/components/creative/CreativePortfolio"), swing]);
    if (cancelled?.()) return;
    await playFlight({ commit, cancelled, source: source ?? undefined, early: !source, landed: () => !!document.querySelector("main .nb"), shot: "/creative/flight/work.jpg", lid: "/creative/flight/lid.jpg", contact: details, card });
  } catch (error) {
    console.error(error);
    document.querySelectorAll(".fl, .fl-boarding").forEach((el) => el.remove());
    document.documentElement.style.overflow = "";
    commit();
  }
}
