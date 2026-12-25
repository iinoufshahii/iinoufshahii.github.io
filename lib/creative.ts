/** Content for Creative mode. Everything here comes from Nouf's real work; no invented metrics. */

export type Issue = {
  slug: string;
  title: string;
  status: string;
  headline: string;
  role: string;
  duration: string;
  summary: string;
  impact: string;
  tools: string[];
  image: string;
  href: string;
};

/** "The Nouf Edit": design work presented as newspaper issues. */
export const issues: Issue[] = [
  {
    slug: "ktmb-hifi",
    title: "KTMB Railway App Redesign",
    status: "Prototype",
    headline: "Making Malaysia's train app feel effortless.",
    role: "UX Designer",
    duration: "2024",
    summary:
      "A high-fidelity redesign of the KTMB railway app: polished visual components, clearer booking flows and consistent interaction patterns.",
    impact: "Full hi-fi prototype in Figma, built on the lo-fi research.",
    tools: ["Figma", "Prototyping", "UI Design"],
    image: "/projects/tiles/ktmb-hifi.png",
    href: "https://github.com/iinoufshahii/KTMB-Mock-High-Fidelity-Wireframe",
  },
  {
    slug: "ktmb-lofi",
    title: "KTMB: Low-Fidelity Wireframes",
    status: "Research",
    headline: "Mapping the journey before drawing a single pixel.",
    role: "UX Designer",
    duration: "2024",
    summary:
      "Information architecture, navigation flows and user-journey mapping for the KTMB app, used as the foundation for the hi-fi redesign.",
    impact: "IA and journey maps that shaped every hi-fi screen.",
    tools: ["Figma", "Wireframing", "User Journeys"],
    image: "/projects/tiles/ktmb-lofi.png",
    href: "https://github.com/iinoufshahii/KTMB-Mock-Low-Fidelity-Wireframes",
  },
  {
    slug: "athletes-edge",
    title: "Athlete's Edge: Sports E-commerce",
    status: "Prototype",
    headline: "A shopping flow built for people in a hurry to train.",
    role: "UI Designer",
    duration: "2024",
    summary:
      "A sports e-commerce wireframe with clean layouts, intuitive navigation and a performance-driven path from browsing to checkout.",
    impact: "End-to-end shop flow, from landing page to checkout.",
    tools: ["Figma", "E-commerce UI", "Hi-Fi Prototype"],
    image: "/projects/tiles/athletes-edge.png",
    href: "https://github.com/iinoufshahii/Athlete-s-Edge---Ecommerce-Wireframe-Mock",
  },
  {
    slug: "adaptive-planner",
    title: "Adaptive Planner & Wellness Journal",
    status: "Live build",
    headline: "A planner that notices how you feel.",
    role: "Product Designer & Developer",
    duration: "6 months",
    summary:
      "Designed and built a Flutter app that reads journal mood, splits tasks with AI and re-plans the day around your energy, with Pomodoro focus and analytics.",
    impact: "Shipped with 66 automated tests, 100% passing.",
    tools: ["Flutter", "UI Design", "OpenAI API", "Firebase"],
    image: "/projects/tiles/adaptive-planner.png",
    href: "https://github.com/iinoufshahii/the_adaptive_planner",
  },
  {
    slug: "finnexus",
    title: "FinNexus: Finance App UI",
    status: "Built",
    headline: "Money dashboards that don't feel like spreadsheets.",
    role: "UI Developer",
    duration: "Aug – Dec 2025",
    summary:
      "A Kotlin Android finance UI with a Material Design dashboard, transaction management and modular, reusable components.",
    impact: "A reusable component set across every screen.",
    tools: ["Kotlin", "Material Design", "Android"],
    image: "/projects/tiles/finnexus.png",
    href: "https://github.com/iinoufshahii/FinNexus-Andriod-UI",
  },
  {
    slug: "garden-gift",
    title: "Garden Gift 3D",
    status: "Live demo",
    headline: "A greeting card you can walk through.",
    role: "Designer & Developer",
    duration: "2026",
    summary:
      "A sample of a personalised digital gift: a 3D garden that opens in the browser, with story chapters, roses that hold notes and a letter at the end of the path. Type a name to see it made out to someone.",
    impact: "Names, story, notes, colours and objects can all be changed for each person.",
    tools: ["Three.js", "JavaScript", "3D Web", "Interaction Design"],
    image: "/projects/tiles/garden-gift.jpg",
    href: "https://iinoufshahii.github.io/garden-gift-3d/",
  },
];

export type Extra = { title: string; blurb: string; image?: string; href?: string; tag: string };

/** "All the things I do": side work, grouped into tabs. */
export const extras: Record<"Experiments" | "Content & Brand", Extra[]> = {
  Experiments: [
    {
      title: "Space CodeBlock Animation",
      blurb: "A space-themed code block brought to life with CSS and JavaScript motion.",
      image: "/projects/tiles/space-codeblock.png",
      href: "https://github.com/iinoufshahii/Space-CodeBlock-Animation",
      tag: "Creative code",
    },
    {
      title: "Custom GPTs & AI automations",
      blurb: "Custom GPT agents and Make.com + ChatGPT API automations, from the Generative AI Mastermind programme.",
      tag: "AI tooling",
    },
    {
      title: "Multi-modal AI content",
      blurb: "Image and video pieces made with MidJourney and Runway ML, then finished in CapCut.",
      tag: "Gen-AI art",
    },
  ],
  "Content & Brand": [
    {
      title: "Interact Technology website",
      blurb: "Led the WordPress + Elementor redesign: hero, client showcase, solutions pages and custom infographics.",
      tag: "Web redesign",
    },
    {
      title: "Freelance design for 30+ clients",
      blurb: "50+ projects: Figma UI prototypes, responsive pages, decks and social content.",
      tag: "2022 – 2024",
    },
    {
      title: "Social & video content",
      blurb: "Short-form video, posts and brand assets for multiple brands, made in CapCut and Canva.",
      tag: "Content",
    },
  ],
};

export type Role = { period: string; place: string; org: string; role: string; summary: string; metric: string; metricLabel: string };

export const timeline: Role[] = [
  {
    period: "Jan 2026 – May 2026",
    place: "Selangor · On-site",
    org: "Interact Technology",
    role: "Software & Frontend Developer Intern",
    summary: "Redesigned the company website, built platform UI modules and set up client KPI dashboards.",
    metric: "16 wks",
    metricLabel: "Internship",
  },
  {
    period: "May 2022 – Aug 2024",
    place: "Remote",
    org: "Freelance",
    role: "Designer & Editor",
    summary: "UI prototypes, web pages, video and social content across many brands.",
    metric: "30+",
    metricLabel: "Clients",
  },
  {
    period: "Graduated 2026",
    place: "Nilai, Malaysia",
    org: "INTI International University",
    role: "B.S. Computer Science",
    summary: "Cloud Computing, with a final-year project in AI-assisted planning.",
    metric: "BSc",
    metricLabel: "Computer Science",
  },
];

export const contact = {
  email: "Noufshah.cs@gmail.com",
  linkedin: "https://linkedin.com/in/noufshah",
  github: "https://github.com/iinoufshahii",
  cv: "/nouf-shah-cv.pdf",
};
