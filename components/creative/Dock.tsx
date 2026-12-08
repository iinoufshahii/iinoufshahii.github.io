"use client";
import { FolderOpen, Sparkles, UserRound, MessageCircleHeart, Mail } from "lucide-react";
import { FaLinkedinIn } from "react-icons/fa6";
import { contact } from "@/lib/creative";

const links = [
  { href: "#work", label: "Work", Icon: FolderOpen },
  { href: "#extras", label: "Extras", Icon: Sparkles },
  { href: "#about-desk", label: "About", Icon: UserRound },
  { href: "#say-hi", label: "Say hi", Icon: MessageCircleHeart },
];

const btn =
  "group relative grid h-10 w-10 place-items-center rounded-xl text-white/70 transition-colors hover:bg-[#e0353d] hover:text-white";

function Tip({ children }: { children: string }) {
  return (
    <span className="cr-type pointer-events-none absolute left-12 whitespace-nowrap rounded bg-[#111] px-2 py-1 text-[10px] uppercase text-white opacity-0 transition-opacity group-hover:opacity-100">
      {children}
    </span>
  );
}

/** Slim left dock for Creative mode (desktop only). */
export default function Dock() {
  return (
    <>
      <nav aria-label="Sections" className="fixed left-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-1 rounded-2xl border border-white/10 bg-[#111]/85 p-1.5 backdrop-blur lg:flex">
        {links.map(({ href, label, Icon }) => (
          <a key={href} href={href} aria-label={label} className={btn}>
            <Icon size={18} />
            <Tip>{label}</Tip>
          </a>
        ))}
      </nav>
      <div className="fixed bottom-5 left-4 z-40 hidden flex-col gap-1 rounded-2xl border border-white/10 bg-[#111]/85 p-1.5 backdrop-blur lg:flex">
        <a href={`mailto:${contact.email}`} aria-label="Email" className={btn}>
          <Mail size={17} />
          <Tip>Email</Tip>
        </a>
        <a href={contact.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className={btn}>
          <FaLinkedinIn size={15} />
          <Tip>LinkedIn</Tip>
        </a>
      </div>
    </>
  );
}
