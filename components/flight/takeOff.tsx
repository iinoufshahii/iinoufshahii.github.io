/**
 * Developer to Creative goes by plane. Everything heavy (three.js, the cabin, the card) loads here, on demand.
 * If the flight can't load or fails, the page simply switches.
 */
import { createRoot } from "react-dom/client";
import { contact } from "@/lib/creative";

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

export async function takeOff(commit: () => void) {
  try {
    // The Creative page must be ready before the plane lands on it.
    const [{ playFlight }] = await Promise.all([loadFlight(), import("@/components/creative/CreativePortfolio")]);
    await playFlight({ commit, shot: "/creative/flight/work.jpg", lid: "/creative/flight/lid.jpg", contact: details, card });
  } catch (error) {
    console.error(error);
    document.querySelectorAll(".fl, .fl-boarding").forEach((el) => el.remove());
    document.documentElement.style.overflow = "";
    commit();
  }
}
