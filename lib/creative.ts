/** Content for Creative mode. Everything here comes from Nouf's real work; no invented metrics. */

export type Shot = { src: string; label: string; w: number; h: number; before?: string };

export type Issue = {
  slug: string;
  title: string;
  headline: string;
  role: string;
  duration: string;
  href: string;
  linkText: string;
  /** How it is shown: a before/after slider, a set of screens, or a phone playing the app. */
  visual: "compare" | "screens" | "planner" | "finnexus";
  shots: Shot[];
};

const W = "/creative/work";
const ktmb = (id: string, label: string, h: number): Shot => ({
  src: `${W}/ktmb-${id}.webp`,
  before: `${W}/ktmb-${id}-wireframe.webp`,
  label,
  w: 1100,
  h
});
const athlete = (id: string, label: string, h = 730): Shot => ({ src: `${W}/athlete-${id}.webp`, label, w: 1100, h });

/** The four projects on the Creative page. */
export const issues: Issue[] = [
  {
    slug: "ktmb",
    title: "KTMB Train Booking Redesign",
    headline: "Making Malaysia's train booking feel effortless.",
    role: "UX Designer",
    duration: "2024",
    href: "https://github.com/iinoufshahii/KTMB-Mock-High-Fidelity-Wireframe",
    linkText: "See every screen",
    visual: "compare",
    shots: [
      ktmb("home", "Home and ticket search", 1495),
      ktmb("booking", "Route, date, fare and seat", 1999),
      ktmb("payment", "Payment", 1125),
      ktmb("confirmed", "Booking confirmed", 1511),
      ktmb("history", "Booking history", 1373)
    ]
  },
  {
    slug: "athletes-edge",
    title: "Athlete's Edge: Sports E-⁠commerce",
    headline: "A shopping flow built for people in a hurry to train.",
    role: "UI Designer",
    duration: "2024",
    href: "https://github.com/iinoufshahii/Athlete-s-Edge---Ecommerce-Wireframe-Mock",
    linkText: "See every screen",
    visual: "screens",
    shots: [
      athlete("home", "Homepage"),
      athlete("product", "Product page"),
      athlete("cart", "Cart"),
      athlete("thanks", "Order placed"),
      athlete("orders", "Track an order"),
      athlete("dashboard", "Team dashboard", 755),
      athlete("sales", "Sales", 755),
      athlete("stock", "Stock details", 755)
    ]
  },
  {
    slug: "adaptive-planner",
    title: "Adaptive Planner & Wellness Journal",
    headline: "A planner that notices how you feel.",
    role: "Product Designer & Developer",
    duration: "6 months",
    href: "https://github.com/iinoufshahii/the_adaptive_planner",
    linkText: "View project",
    visual: "planner",
    shots: []
  },
  {
    slug: "finnexus",
    title: "FinNexus: Finance App UI",
    headline: "Money dashboards that don't feel like spreadsheets.",
    role: "UI Developer",
    duration: "Aug – Dec 2025",
    href: "https://github.com/iinoufshahii/FinNexus-Andriod-UI",
    linkText: "View project",
    visual: "finnexus",
    shots: []
  }
];

export type Extra = { title: string; tag: string; href?: string };

/** Smaller things, mentioned and not shown. */
export const extras: Extra[] = [
  { title: "Space Exploration animation", tag: "Creative code", href: "https://github.com/iinoufshahii/Space-CodeBlock-Animation" },
  { title: "Custom GPTs & AI automations", tag: "AI tooling" },
  { title: "Notion OS", tag: "Productivity system" },
];

export type Role = { period: string; place: string; org: string; role: string; summary: string };

/** Experience that belongs on the Creative side. The rest is on the Developer side. */
export const timeline: Role[] = [
  {
    period: "May 2022 – Aug 2024",
    place: "Remote",
    org: "Freelance",
    role: "Designer & Editor",
    summary: "UI prototypes, web pages, video and social content across many brands.",
  },
];

export const contact = {
  email: "Noufshah.cs@gmail.com",
  linkedin: "https://linkedin.com/in/noufshah",
  github: "https://github.com/iinoufshahii",
  cv: "/nouf-shah-cv.pdf",
};
