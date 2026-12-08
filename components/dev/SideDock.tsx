"use client";
/**
 * Developer-mode navigation: a transparent vertical icon rail on desktop and a bottom icon
 * bar on phones. Icons grow near the pointer, and the current section is highlighted.
 */
import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from "motion/react";
import { NunMark } from "@/components/ui/nun-mark";
import { Award, FolderGit2, Home, Layers, Mail, User, type LucideIcon } from "lucide-react";

const links: { label: string; href: string; icon: LucideIcon }[] = [
  { label: "Home", href: "#home", icon: Home },
  { label: "Work", href: "#projects", icon: FolderGit2 },
  { label: "About", href: "#about", icon: User },
  { label: "Stack", href: "#skills", icon: Layers },
  { label: "Certificates", href: "#certificates", icon: Award },
  { label: "Contact", href: "#contact", icon: Mail },
];

/** Tracks which section is in the middle of the screen. */
function useActiveSection() {
  const [active, setActive] = useState("#home");
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(`#${e.target.id}`)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    links.forEach((l) => {
      const el = document.querySelector(l.href);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);
  return active;
}

/** One dock button: grows as the pointer gets close (macOS-dock style), with a tooltip. */
function DockItem({ link, pointerY, active }: { link: (typeof links)[number]; pointerY: MotionValue<number>; active: boolean }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const distance = useTransform(pointerY, (y) => {
    const r = ref.current?.getBoundingClientRect();
    return r ? y - (r.top + r.height / 2) : Infinity;
  });
  const size = useSpring(useTransform(distance, [-110, 0, 110], [40, 60, 40], { clamp: true }), { stiffness: 320, damping: 22 });
  const Icon = link.icon;
  return (
    <motion.a
      ref={ref}
      href={link.href}
      aria-label={link.label}
      aria-current={active ? "true" : undefined}
      style={{ width: size, height: size }}
      className={`group relative grid place-items-center transition-colors ${
        active ? "text-sky-300 drop-shadow-[0_0_8px_rgba(56,189,248,0.6)]" : "text-slate-400 hover:text-white"
      }`}
    >
      <Icon className="h-[55%] w-[55%]" strokeWidth={1.8} />
      <span className="dev-mono pointer-events-none absolute left-full ml-3 whitespace-nowrap rounded-md border border-white/10 bg-[#0b1020] px-2 py-1 text-[11px] text-slate-200 opacity-0 shadow-lg transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100">
        {link.label}
      </span>
      {active && <span className="absolute -left-3 h-4 w-1 rounded-full bg-sky-300" />}
    </motion.a>
  );
}

/** Developer-mode navigation: a vertical side dock on desktop, a bottom dock on phones. */
export function SideDock() {
  const active = useActiveSection();
  const pointerY = useMotionValue(Infinity);

  return (
    <>
      <nav aria-label="Main" className="fixed inset-y-0 left-0 z-50 hidden w-20 flex-col items-center justify-between py-6 md:flex">
        <a href="#home" aria-label="Nouf.dev, back to top" className="group flex flex-col items-center gap-1.5">
          <NunMark className="h-10 w-10 text-white drop-shadow-[0_0_12px_rgba(56,189,248,0.75)] transition-transform group-hover:scale-110" />
          <span className="dev-display text-[11px] font-semibold text-white/85">
            Nouf<span className="text-sky-300">.dev</span>
          </span>
        </a>
        <div className="flex flex-col items-center gap-3" onPointerMove={(e) => pointerY.set(e.clientY)} onPointerLeave={() => pointerY.set(Infinity)}>
          {links.map((l) => (
            <DockItem key={l.href} link={l} pointerY={pointerY} active={active === l.href} />
          ))}
        </div>
        <span aria-hidden className="h-11" />
      </nav>

      <nav aria-label="Main" className="fixed inset-x-0 bottom-3 z-50 flex justify-center md:hidden">
        <ul className="flex gap-1.5">
          {links.map((l) => {
            const Icon = l.icon;
            return (
              <li key={l.href}>
                <a
                  href={l.href}
                  aria-label={l.label}
                  className={`grid h-10 w-10 place-items-center ${active === l.href ? "text-sky-300 drop-shadow-[0_0_8px_rgba(56,189,248,0.6)]" : "text-slate-400"}`}
                >
                  <Icon size={18} />
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
