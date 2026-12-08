"use client";
import { SkillLoops } from "@/components/ui/skill-loops";
import { SectionHead } from "@/components/dev/SectionHead";

/** Tech stack as two scrolling logo rows; hover an icon for its name. */
export default function Skills() {
  return (
    <section id="skills" className="relative overflow-hidden py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHead title="Tools I" accent="build with" sub="Hover any logo to see its name." />
      </div>
      <SkillLoops mode="developer" />
    </section>
  );
}
