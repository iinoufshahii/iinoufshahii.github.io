"use client";
/* eslint-disable @next/next/no-img-element -- the site is a static export, so next/image would not optimise these */
/** The work by type: websites and apps, reels, products and sharable web apps. */
import { useLayoutEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { issues } from "@/lib/creative";
import { SkillLoops } from "@/components/ui/skill-loops";
import AccordionGallery from "./AccordionGallery";
import { products, reels, screens } from "./content";
import { LoopVideo } from "./LoopVideo";
import { Clouds, GlassTag, Out, Trim } from "./pieces";
import { ShotViewer } from "./ShotViewer";
import { WorkVisual } from "./WorkVisual";

/** All the phones in one pile. They spread out when you get there, and pile up again once you have left. */
function Deck() {
  const box = useRef(null);
  const reduce = useReducedMotion();
  const [stacked, setPiled] = useState(true);
  const piled = stacked && !reduce;
  useLayoutEffect(() => {
    const el = box.current;
    if (reduce) return;
    // How far each phone sits from the middle, so the pile lands in one spot on any screen.
    const measure = () => [...el.children].forEach((x, i) => {
      x.style.setProperty("--dx", `${el.clientWidth / 2 - x.offsetLeft - x.offsetWidth / 2}px`);
      x.style.setProperty("--dy", `${el.clientHeight / 2 - x.offsetTop - x.offsetHeight / 2}px`);
      x.style.setProperty("--turn", `${(i - 3.5) * 5}deg`);
      x.style.setProperty("--i", i);
    });
    measure();
    const size = new ResizeObserver(measure);
    size.observe(el);
    const seen = new IntersectionObserver(([e]) => {
      if (e.intersectionRatio > 0.3) setPiled(false);
      else if (!e.isIntersecting) setPiled(true);
    }, { threshold: [0, 0.32] });
    seen.observe(el);
    return () => { size.disconnect(); seen.disconnect(); };
  }, [reduce]);
  return (
    <div ref={box} className={`nb-deck${piled ? " piled" : ""}`} role="group" aria-label="Reels">
      {reels.map(([file, name, kind]) => (
        <figure key={file}>
          <LoopVideo src={`${file}.mp4`} poster={`${file}.webp`} label={`Reel: ${name}`} className="nb-reel" />
          <figcaption>{name}<span className="cr-type">{kind}</span></figcaption>
        </figure>
      ))}
    </div>
  );
}

/** The products in an accordion. Choosing the panel that is already open shows its pictures full screen. */
const covers = products.map((p) => ({ image: p.shots[0].src, label: p.label, link: "#products" }));
function Shelf() {
  const [small] = useState(() => matchMedia("(max-width: 860px)").matches);
  const [open, setOpen] = useState(null); // { shots, at }
  const pressed = useRef(null);
  const panel = (e) => e.target.closest(".ag-panel--active");
  return (
    <div
      className="nb-shelf nb-glass"
      // Remember what was open before the press: on a touch screen, the first tap only opens the panel.
      onPointerDownCapture={(e) => { pressed.current = panel(e); }}
      onClickCapture={(e) => {
        const link = e.target.closest(".ag-panel");
        if (!link) return;
        e.preventDefault();
        const byKey = e.detail === 0;
        if (panel(e) && (byKey || pressed.current === link)) setOpen({ shots: products[[...link.parentNode.children].indexOf(link)].shots, at: 0 });
      }}
    >
      <AccordionGallery items={covers} defaultIndex={0} expandRatio={small ? 0.5 : 0.58} orientation={small ? "vertical" : "horizontal"} height={small ? 240 : 320} radius={20} trigger="hover" overlayColor="#0b0b0c" accentColor="#ff5a62" />
      <p className="cr-type">{small ? "Tap" : "Click"} the open one to look inside.</p>
      {open && <ShotViewer shots={open.shots} index={open.at} onIndex={(at) => setOpen({ ...open, at })} onClose={() => setOpen(null)} />}
    </div>
  );
}

/** My 3D garden, running inside the page. It loads only when someone steps in. */
function Garden() {
  const [inside, setInside] = useState(false);
  const frame = useRef(null);
  return (
    <article id="garden" className="nb-garden nb-project nb-glass">
      <div ref={frame} className="nb-window">
        {inside
          ? <iframe src="/garden/index.html" title="A little garden, a 3D walk" allow="fullscreen" />
          : <button type="button" onClick={() => setInside(true)} aria-label="Step into the 3D garden"><img src="/garden/pictures/0-wide.webp" alt="A 3D garden in a mountain valley with a stone path, a river and roses" loading="lazy" /><GlassTag id="nb-lens-garden">Step inside</GlassTag></button>}
      </div>
      <div>
        <h4 className="cr-display">A little garden, in 3D</h4>
        <p>A gifting web app you can walk through. Type a name, pick the roses, find the surprises and blow out the candles.</p>
        {inside && (
          <p className="nb-garden-keys">
            <button type="button" className="nb-pill cr-type" onClick={() => frame.current.requestFullscreen?.().catch(() => {})}>Full screen</button>
            <button type="button" className="nb-pill cr-type" onClick={() => setInside(false)}>Leave the garden</button>
          </p>
        )}
      </div>
    </article>
  );
}

/** Small web apps made to be sent to someone: the garden and the lanterns, side by side. */
function Shares() {
  return (
    <div id="web-apps" className="nb-shares">
      <h3 className="cr-display nb-shares-head">Sharable web apps</h3>
      <div className="nb-projects">
        <Garden />
        <article id="lanterns" className="nb-project nb-glass">
          <div className="nb-window">
            <a href="https://amanah-lanterns.vercel.app/p/87nhqkuk" target="_blank" rel="noreferrer" aria-label="Open Amanah Lanterns">
              <img src="/creative/work/amanah-lanterns.webp" alt="A golden crescent moon on a still purple lake, with a glowing lantern hanging from it" loading="lazy" />
              <GlassTag id="nb-lens-lanterns">Open it</GlassTag>
            </a>
          </div>
          <div>
            <h4 className="cr-display">Amanah Lanterns</h4>
            <p>A small web app for leaving someone a message. Each one hangs as a lantern, and only its owner can open it, on the day they picked.</p>
          </div>
        </article>
      </div>
    </div>
  );
}

export function Work() {
  return (
    <>
      <section id="web" data-chapter className="nb-kind">
        <Clouds />
        <Trim kind="najdi" />
        <div className="nb-body">
          <h2 className="cr-display">UI designs and websites</h2>
          <Projects />
        </div>
      </section>

      <section id="reels" data-chapter className="nb-kind">
        <Clouds />
        <Trim kind="marigold" />
        <div className="nb-body">
          <h2 className="cr-display">Reels & AI editing</h2>
          <p className="nb-lead">AI makes the raw pieces. I direct them, cut them and make them move. These are for The Fitrah Code, my own brand. Other brands asked me to keep theirs a secret, so I can make but I can&apos;t tell, hehe.</p>
          <Deck />
        </div>
      </section>

      <section id="products" data-chapter className="nb-kind">
        <Clouds />
        <Trim kind="batik" />
        <div className="nb-body">
          <h2 className="cr-display">Digital products</h2>
          <Shelf />
          <Out href="https://payhip.com/TheFitrahCode">Visit the shop</Out>
          <Shares />
          <div className="nb-toolbox nb-glass">
            <h3 className="cr-display">My toolbox</h3>
            <SkillLoops mode="creative" />
          </div>
        </div>
      </section>
    </>
  );
}

/** Two tabs, two projects side by side in each. Only the open tab is on the page, so the other one costs nothing. */
function Projects() {
  const [at, setAt] = useState(0);
  const tabs = useRef(null);
  const go = (i) => { setAt(i); tabs.current.children[i].focus(); };
  const onKeyDown = (e) => {
    const last = screens.length - 1;
    const to = { ArrowRight: at === last ? 0 : at + 1, ArrowLeft: at === 0 ? last : at - 1, Home: 0, End: last }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    go(to);
  };
  const { id, slugs } = screens[at];
  return (
    <div className="nb-web">
      <div ref={tabs} className="nb-tabs" role="tablist" aria-label="UI designs and websites" onKeyDown={onKeyDown}>
        {screens.map((t, i) => (
          <button key={t.id} type="button" role="tab" id={`tab-${t.id}`} aria-selected={i === at} aria-controls="web-panel" tabIndex={i === at ? 0 : -1} onClick={() => setAt(i)}>{t.label}</button>
        ))}
      </div>
      <div key={id} id="web-panel" role="tabpanel" aria-labelledby={`tab-${id}`} className={`nb-projects nb-${id}`}>
        {slugs.map((slug) => <Project key={slug} issue={issues.find((x) => x.slug === slug)} />)}
      </div>
    </div>
  );
}

function Project({ issue }) {
  return (
    <article id={issue.slug} className="nb-project nb-glass">
      <div>
        <h3 className="cr-display">{issue.title}</h3>
        <p className="nb-meta cr-type">{issue.role}, {issue.duration}</p>
        <p>{issue.headline}</p>
        <Out href={issue.href}>{issue.linkText}</Out>
      </div>
      <div className="nb-figure"><WorkVisual issue={issue} /></div>
    </article>
  );
}
