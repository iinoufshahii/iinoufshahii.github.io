"use client";
/**
 * Rows of tech logos scrolling in alternating directions, used by the Skills section.
 */
import type { ReactNode } from "react";
import { LogoLoop } from "@/components/react-bits";
import {
  SiPython, SiCplusplus, SiJavascript, SiTypescript, SiDart, SiKotlin, SiMysql, SiHtml5, SiCss,
  SiNodedotjs, SiReact, SiFlutter, SiFirebase, SiGooglegemini, SiLangchain, SiUltralytics,
  SiFastapi, SiDocker, SiKubernetes, SiGit, SiGitlab, SiPostman, SiAndroidstudio, SiAndroid,
  SiApachesuperset, SiFigma, SiNotion, SiWordpress, SiElementor, SiMake, SiMaterialdesign,
  SiClaude, SiGithubcopilot,
} from "react-icons/si";
import { RiOpenaiFill } from "react-icons/ri";
import { TbBrandOpenai } from "react-icons/tb";
import { FaAws, FaJava } from "react-icons/fa6";

type Logo = { node: ReactNode; title: string; hoverColor?: string };

/** Brands without an icon in react-icons render as a word mark. */
const Word = ({ children }: { children: string }) => (
  <span className="font-mono text-[0.55em] font-bold tracking-tight">{children}</span>
);

const devLanguages: Logo[] = [
  { node: <SiPython />, title: "Python", hoverColor: "#3776ab" },
  { node: <FaJava />, title: "Java", hoverColor: "#f89820" },
  { node: <SiCplusplus />, title: "C++", hoverColor: "#00599c" },
  { node: <SiJavascript />, title: "JavaScript", hoverColor: "#f7df1e" },
  { node: <SiTypescript />, title: "TypeScript", hoverColor: "#3178c6" },
  { node: <SiDart />, title: "Dart", hoverColor: "#0175c2" },
  { node: <SiKotlin />, title: "Kotlin", hoverColor: "#7f52ff" },
  { node: <SiMysql />, title: "SQL", hoverColor: "#4479a1" },
  { node: <SiHtml5 />, title: "HTML", hoverColor: "#e34f26" },
  { node: <SiCss />, title: "CSS", hoverColor: "#1572b6" },
  { node: <SiNodedotjs />, title: "Node.js", hoverColor: "#5fa04e" },
  { node: <SiReact />, title: "React", hoverColor: "#61dafb" },
];

const devTools: Logo[] = [
  { node: <TbBrandOpenai />, title: "OpenAI API", hoverColor: "#10a37f" },
  { node: <SiGooglegemini />, title: "Gemini API", hoverColor: "#8e75b2" },
  { node: <SiLangchain />, title: "LangChain", hoverColor: "#1c3c3c" },
  { node: <SiUltralytics />, title: "YOLO / Ultralytics", hoverColor: "#0b23a9" },
  { node: <SiFlutter />, title: "Flutter", hoverColor: "#02569b" },
  { node: <SiAndroid />, title: "Android Jetpack", hoverColor: "#3ddc84" },
  { node: <SiFirebase />, title: "Firebase", hoverColor: "#ffca28" },
  { node: <FaAws />, title: "AWS", hoverColor: "#ff9900" },
  { node: <Word>OCI</Word>, title: "Oracle Cloud", hoverColor: "#f80000" },
  { node: <SiFastapi />, title: "FastAPI", hoverColor: "#009688" },
  { node: <SiDocker />, title: "Docker", hoverColor: "#2496ed" },
  { node: <SiKubernetes />, title: "Kubernetes", hoverColor: "#326ce5" },
  { node: <SiGit />, title: "Git", hoverColor: "#f05032" },
  { node: <SiGitlab />, title: "GitLab", hoverColor: "#fc6d26" },
  { node: <SiPostman />, title: "Postman", hoverColor: "#ff6c37" },
  { node: <SiApachesuperset />, title: "Apache Superset", hoverColor: "#20a6c9" },
  { node: <SiAndroidstudio />, title: "Android Studio", hoverColor: "#3ddc84" },
];

const creativeDesign: Logo[] = [
  { node: <SiFigma />, title: "Figma", hoverColor: "#f24e1e" },
  { node: <Word>Canva</Word>, title: "Canva", hoverColor: "#008a91" },
  { node: <Word>CapCut</Word>, title: "CapCut", hoverColor: "#111111" },
  { node: <SiNotion />, title: "Notion", hoverColor: "#111111" },
  { node: <SiMake />, title: "Make.com", hoverColor: "#6d00cc" },
];

const creativeAi: Logo[] = [
  { node: <SiClaude />, title: "Claude", hoverColor: "#d97757" },
  { node: <RiOpenaiFill />, title: "ChatGPT", hoverColor: "#10a37f" },
  { node: <SiGooglegemini />, title: "Gemini", hoverColor: "#3b6fe0" },
  { node: <SiGithubcopilot />, title: "Copilot", hoverColor: "#111111" },
  { node: <Word>Antigravity</Word>, title: "Antigravity", hoverColor: "#3b6fe0" },
  { node: <Word>Higgsfield</Word>, title: "Higgsfield", hoverColor: "#111111" },
  { node: <Word>Flow</Word>, title: "Google Flow", hoverColor: "#3b6fe0" },
  { node: <Word>MidJourney</Word>, title: "MidJourney", hoverColor: "#111111" },
  { node: <Word>Runway</Word>, title: "Runway ML", hoverColor: "#111111" },
];

const creativeBuild: Logo[] = [
  { node: <SiHtml5 />, title: "HTML", hoverColor: "#e34f26" },
  { node: <SiCss />, title: "CSS", hoverColor: "#1572b6" },
  { node: <SiJavascript />, title: "JavaScript", hoverColor: "#f7df1e" },
  { node: <SiReact />, title: "React", hoverColor: "#61dafb" },
  { node: <SiFlutter />, title: "Flutter", hoverColor: "#02569b" },
  { node: <SiKotlin />, title: "Kotlin", hoverColor: "#7f52ff" },
  { node: <SiMaterialdesign />, title: "Material Design", hoverColor: "#757575" },
  { node: <SiWordpress />, title: "WordPress", hoverColor: "#21759b" },
  { node: <SiElementor />, title: "Elementor", hoverColor: "#92003b" },
  { node: <SiFirebase />, title: "Firebase", hoverColor: "#ffca28" },
];

export function SkillLoops({ mode }: { mode: "developer" | "creative" }) {
  const rows =
    mode === "creative"
      ? [
          { label: "Design", logos: creativeDesign, dir: "left" as const },
          { label: "AI crew", logos: creativeAi, dir: "right" as const },
          { label: "Frontend & build", logos: creativeBuild, dir: "left" as const },
        ]
      : [
          { label: "Languages", logos: devLanguages, dir: "left" as const },
          { label: "AI, cloud & tooling", logos: devTools, dir: "right" as const },
        ];

  return (
    <div className="space-y-8 text-slate-300">
      {rows.map((row) => (
        <div key={row.label}>
          <p className={`mb-3 text-center font-mono text-xs uppercase tracking-widest ${mode === "creative" ? "text-white/75" : "text-slate-500"}`}>{row.label}</p>
          <LogoLoop
            key={mode + row.label}
            logos={row.logos}
            speed={60}
            direction={row.dir}
            logoHeight={40}
            gap={56}
            hoverSpeed={0}
            scaleOnHover
            labels={mode === "creative" ? "below" : "hover"}
            muted={0.4}
            ariaLabel={row.label}
          />
        </div>
      ))}
    </div>
  );
}
