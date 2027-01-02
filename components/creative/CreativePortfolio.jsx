"use client";
/**
 * The Creative side: a cover, a flight you scroll through (Saudi Arabia, Malaysia, India), what I do, then
 * the work by type. Glass panels over one blue paper sky; the countries lend their patterns.
 * The words and pictures live in content.js, each section in a file of its own, colours and layout in CreativePortfolio.css.
 */
import { useEffect, useRef, useState } from "react";
import { MotionConfig } from "motion/react";
import { contact } from "@/lib/contact";
import { timeline } from "@/lib/creative";
import { NunMark } from "@/components/ui/nun-mark";
import ProfileCard from "@/components/ProfileCard";
import CircleMenu from "./CircleMenu";
import { chapters, currently, stats } from "./content";
import LoofyPet from "./LoofyPet";
import { Photos } from "./Photos";
import { Clouds, goTo } from "./pieces";
import { SayHi } from "./SayHi";
import { Flight } from "./Trip";
import { WhatIDo } from "./WhatIDo";
import { Work } from "./Work";
import "./CreativePortfolio.css"; // last, so it can restyle the parts above

function TopBar() {
  const [here, setHere] = useState("");
  useEffect(() => {
    const seen = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setHere(e.target.id)),
      { rootMargin: "-20% 0px -70%" },
    );
    document.querySelectorAll(".nb [data-chapter]").forEach((el) => seen.observe(el));
    return () => seen.disconnect();
  }, []);
  return (
    <>
      <header className="nb-nav">
        <div>
          <a href="#home" className="nb-logo" aria-label="Nouf.Creative, back to the top">
            <NunMark className="nb-mark" />
            <span className="cr-display"><b>Nouf</b>.Creative</span>
          </a>
          <a className="nb-hire cr-display" href={`mailto:${contact.email}`}>Hire me</a>
        </div>
      </header>
      <CircleMenu items={chapters.map(({ id, label, icon: Icon }) => ({ label, href: `#${id}`, icon: <Icon size={18} />, current: here === id }))} />
    </>
  );
}

function Cover() {
  return (
    <header id="home" data-chapter className="nb-hero">
      <Clouds />
      <div className="nb-hero-in">
        <div>
          <h1 className="cr-display">You&apos;re reading <em className="cr-sticker">The Nouf Edit</em></h1>
          <p className="nb-standfirst">UI/UX designer & creative technologist. Three countries, one suitcase of work.</p>
          <p className="nb-actions">
            <a className="nb-button cr-display" href={contact.cv} target="_blank" rel="noreferrer">Grab my resume</a>
            <a className="nb-ghost cr-type" href="#trip">Start the trip</a>
          </p>
        </div>
        <div className="nb-card">
          <p className="nb-bubble">
            <b>Hey there! Welcome to my creative den.</b> I&apos;m busy making things (very important things, obviously), so
            Loofy will show you around. Hope you like it. If not, blame the cat.
          </p>
          <ProfileCard
            avatarUrl="/creative/portrait-cutout.webp"
            iconUrl="/creative/stops/foil.svg"
            theme="light"
            backdropColor="#d3202b"
            holo={1}
            glare={0.9}
            name="Nouf Salar Dade Shah"
            title="UI/UX & Creative Technologist"
            handle="iinoufshahii"
            status="Open to work"
            contactText="Contact"
            onContactClick={() => goTo("say-hi")}
            enableMobileTilt
          />
        </div>
      </div>
    </header>
  );
}

export default function CreativePortfolio() {
  const freelance = timeline.filter((job) => job.org === "Freelance");
  const page = useRef(null);
  // Sections off screen hold their drifting clouds and shine still.
  useEffect(() => {
    const seen = new IntersectionObserver((entries) => entries.forEach((e) => e.target.classList.toggle("away", !e.isIntersecting)));
    page.current.querySelectorAll("[data-chapter]").forEach((el) => seen.observe(el));
    return () => seen.disconnect();
  }, []);
  return (
    <MotionConfig reducedMotion="user">
      <TopBar />
      <div ref={page} className="nb">
        <Cover />
        <Flight />
        <WhatIDo />
        <Work />

        <section id="about-desk" data-chapter className="nb-desk">
          <Clouds />
          <div className="nb-desk-in">
            <h2 className="cr-display">Behind the desk</h2>
            <div className="nb-about">
              <div className="nb-glass">
                <p className="nb-lead">A little UX, a little code, a lot of figuring things out.</p>
                <dl>{currently.map(([k, v]) => <div key={k}><dt className="cr-type">{k}</dt><dd>{v}</dd></div>)}</dl>
              </div>
              <ul className="nb-stats">{stats.map(([n, label]) => <li key={label} className="nb-glass"><b className="cr-display">{n}</b><span className="cr-type">{label}</span></li>)}</ul>
            </div>
            {freelance.map((job) => (
              <div key={job.org} className="nb-job nb-glass">
                <h3 className="cr-display">Experience</h3>
                <p className="nb-meta cr-type">{job.period} · {job.place}</p>
                <h4>{job.org}, {job.role}</h4>
                <p>{job.summary}</p>
              </div>
            ))}
          </div>
        </section>
        <Photos />
        <SayHi />
        <LoofyPet />
      </div>
    </MotionConfig>
  );
}
