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

export type FeaturedProject = Project & {
  kicker: string;
  problem: string;
  approach: string;
  /** One-line "what I built", shown in the minimal featured frame. */
  built: string;
  impact: string[];
  visual: "phone" | "detection";
  /** Set while the GitHub repo has no code yet; hides the "View code" button. */
  codePending?: boolean;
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
    title: "Retail Shelf Detection with YOLOv11",
    role: "AI/ML Developer",
    period: "2025",
    type: "AI / ML",
    description:
      "An object-detection pipeline that finds products and empty gaps on retail shelves, so stores can spot out-of-stock items automatically.",
    problem:
      "Shelf audits are manual and slow. Missing stock goes unnoticed for hours and costs sales.",
    approach:
      "Prepared and annotated a shelf-image dataset, fine-tuned a YOLOv11 model in Python, and evaluated it on held-out images to detect products in real time.",
    built:
      "A YOLOv11 pipeline fine-tuned on an annotated shelf dataset that flags products and empty gaps in real time.",
    impact: [
      // TODO(Nouf): replace with your real numbers, e.g. "mAP@50 of 0.xx on N test images"
      "Fine-tuned YOLOv11 on a custom annotated dataset",
      "Real-time inference on shelf images",
      "End-to-end pipeline: data → training → evaluation",
    ],
    tech: ["Python", "YOLOv11", "Ultralytics", "Computer Vision"],
    github: "https://github.com/iinoufshahii/Shelf-Detection-YOLOv11",
    visual: "detection",
    // TODO(Nouf): the GitHub repo is empty. Push the notebook/code, then delete this line.
    codePending: true,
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
