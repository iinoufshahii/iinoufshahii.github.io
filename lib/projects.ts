export type Project = {
  slug: string;
  title: string;
  role: string;
  period: string;
  description: string;
  tech: string[];
  github: string;
  type: string;
  /** Path under /public, e.g. "/projects/adaptive-planner/cover.png". Falls back to a generated mockup. */
  image?: string;
};

export type FeaturedProject = Omit<Project, "github"> & {
  /** Leave out when the code can't be shared; hides the "View the code" button. */
  github?: string;
  kicker: string;
  problem: string;
  approach: string;
  /** One-line "what I built", shown in the minimal featured frame. */
  built: string;
  /** Optional "What I learned" line, shown under "What I built". */
  learned?: string;
  impact: string[];
  visual: "phone" | "detection";
};

/** Hero case studies, shown large at the top of the Projects section. */
export const featuredProjects: FeaturedProject[] = [
  {
    slug: "adaptive-planner",
    kicker: "Final Year Project · Generative AI",
    title: "Adaptive Planner & Wellness Journal",
    role: "Researcher & Developer",
    period: "Jun 2025 – Dec 2025",
    type: "AI / Mobile",
    description:
      "A cross-platform Flutter app that uses an LLM to read how you feel, break your tasks down, and re-plan your day around your energy.",
    problem:
      "Static planners ignore mood and energy. People overload their days, burn out, and stop planning at all.",
    approach:
      "Built a Flutter + Firebase app that calls the OpenAI API to split tasks into subtasks, run sentiment analysis on journal entries, and re-prioritise tasks using mood, energy, deadlines and past completion. Also includes Pomodoro focus sessions, notifications, and FL Chart analytics.",
    built:
      "A Flutter + Firebase app where an LLM splits tasks into subtasks, reads journal mood, and re-plans the day around energy. 66 automated tests, all passing.",
    impact: [
      "66 automated tests, 100% passing",
      "AI subtask generation & mood-aware prioritisation",
      "Journal sentiment analysis with personalised insights",
      "Firebase Auth, Firestore & Storage, real-time sync",
    ],
    tech: ["Flutter", "Dart", "OpenAI API", "Firebase", "FL Chart"],
    github: "https://github.com/iinoufshahii/the_adaptive_planner",
    visual: "phone",
  },
  {
    slug: "shelf-detection",
    kicker: "Computer Vision · Deep Learning",
    title: "Recognising products in photos",
    role: "AI/ML Developer",
    period: "2025",
    type: "AI / ML",
    // Internship work: keep this general. No client or product names, screenshots, code or figures.
    description: "An object detection model that recognises products in photos.",
    problem:
      "Checking shelves by hand is slow, and products that look alike are easy to mix up.",
    approach:
      "Prepared and labelled image data, trained an object detection model, and tested it on photos it hadn't seen before.",
    built:
      "I prepared and labelled image data, trained an object detection model, and tested it on photos it hadn't seen before.",
    learned:
      "How AI fits into a real system: how tokens and temperature affect cost and results, why image quality matters, how to train a model, and how to run it with FastAPI and AWS (EC2 and S3).",
    impact: [
      "Prepared and labelled the image data",
      "Trained an object detection model",
      "Tested it on photos it hadn't seen before",
    ],
    tech: ["Python", "Object Detection", "Computer Vision"],
    visual: "detection",
  },
];

/** Remaining coding projects, AI work first. */
export const codingProjects: Project[] = [
  {
    slug: "lilbot",
    title: "Simple ChatBot — Lilbot",
    role: "Developer",
    period: "2024",
    description:
      "JavaScript conversational chatbot exploring natural-language interaction and rule-based response logic.",
    tech: ["JavaScript", "NLP basics"],
    github: "https://github.com/iinoufshahii/Simple-ChatBot-Lilbot",
    type: "AI / Web",
  },
  {
    slug: "cliniccare",
    title: "ClinicCare — Clinic Management App",
    role: "Mobile Application Developer",
    period: "Aug 2025 – Dec 2025",
    description:
      "Kotlin Android app for clinics: patient records, appointments and billing, with Room for offline storage and role-based access for admins, doctors and receptionists.",
    tech: ["Kotlin", "Android Jetpack", "Room DB", "Material Design"],
    github: "https://github.com/iinoufshahii/ClinicCare---Simple-Clinic-Management-App",
    type: "Mobile App",
  },
  {
    slug: "finnexus",
    title: "FinNexus — Android UI",
    role: "UI Developer",
    period: "Aug 2025 – Dec 2025",
    description:
      "Kotlin finance app UI with a Material Design dashboard, transaction management and modular, reusable components.",
    tech: ["Kotlin", "Android SDK", "Material Design"],
    github: "https://github.com/iinoufshahii/FinNexus-Andriod-UI",
    type: "Mobile App",
  },
  {
    slug: "taskflow",
    title: "TaskFlow",
    role: "Developer",
    period: "2024",
    description: "PHP task-management web app for organising and tracking work across projects.",
    tech: ["PHP", "MySQL"],
    github: "https://github.com/iinoufshahii/TaskFlow",
    type: "Web App",
  },
  {
    slug: "bakery",
    title: "Bakery Management System",
    role: "Developer",
    period: "2024",
    description: "Java application for bakery operations: products, orders and basic inventory control.",
    tech: ["Java", "OOP"],
    github: "https://github.com/iinoufshahii/Bakery-Management-System",
    type: "Web App",
  },
];

export const creativeProjects: Project[] = [
  {
    slug: "ktmb-hifi",
    title: "KTMB — High Fidelity Wireframe",
    role: "UX Designer",
    period: "2024",
    description:
      "High-fidelity redesign of Malaysia's KTMB railway app, with polished visual components and interaction flows.",
    tech: ["Figma", "High-Fi Prototype", "UI Design"],
    github: "https://github.com/iinoufshahii/KTMB-Mock-High-Fidelity-Wireframe",
    type: "UX Design",
  },
  {
    slug: "ktmb-lofi",
    title: "KTMB — Low Fidelity Wireframes",
    role: "UX Designer",
    period: "2024",
    description:
      "Lo-fi wireframes for the KTMB app: information architecture, navigation flows and user-journey mapping.",
    tech: ["Figma", "Lo-Fi Prototype", "Wireframing"],
    github: "https://github.com/iinoufshahii/KTMB-Mock-Low-Fidelity-Wireframes",
    type: "UX Design",
  },
  {
    slug: "athletes-edge",
    title: "Athlete's Edge — Ecommerce Wireframe",
    role: "UI Designer",
    period: "2024",
    description: "Sports e-commerce wireframe with clean layouts, intuitive navigation and a performance-driven shopping flow.",
    tech: ["Figma", "Ecommerce UI", "High-Fi Prototype"],
    github: "https://github.com/iinoufshahii/Athlete-s-Edge---Ecommerce-Wireframe-Mock",
    type: "UX Design",
  },
  {
    slug: "space-codeblock",
    title: "Space CodeBlock Animation",
    role: "Creative Developer",
    period: "2024",
    description: "Space-themed code-block animation exploring visual storytelling with CSS/JS motion.",
    tech: ["CSS", "JavaScript", "Animation"],
    github: "https://github.com/iinoufshahii/Space-CodeBlock-Animation",
    type: "Creative Code",
  },
];
