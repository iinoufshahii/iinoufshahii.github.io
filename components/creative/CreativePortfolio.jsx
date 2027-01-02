"use client";
/* eslint-disable @next/next/no-img-element -- the site is a static export, so next/image would not optimise these */
/**
 * The Creative side: a cover, a flight you scroll through (Saudi Arabia, Malaysia, India), what I do, then
 * the work by type. Glass panels over one blue paper sky; the countries lend their patterns.
 * Colours and layout live in CreativePortfolio.css.
 */
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Camera, Clapperboard, Globe, Home, ListChecks, Plane, ShoppingBag, User } from "lucide-react";
import { FaGithub, FaLinkedinIn } from "react-icons/fa";
import { contact, issues, timeline } from "@/lib/creative";
import { NunMark } from "@/components/ui/nun-mark";
import { SkillLoops } from "@/components/ui/skill-loops";
import { LoopVideo } from "./LoopVideo";
import LoofyPet from "./LoofyPet";
import { ShotViewer } from "./ShotViewer";
import { WorkVisual } from "./WorkVisual";
import ProfileCard from "@/components/ProfileCard";
import AccordionGallery from "./AccordionGallery";
import CircleMenu from "./CircleMenu";
import { CoffeePourLoop } from "@/components/ui/coffee-pour-loop";
import DepthCarousel from "./DepthCarousel";
import InfiniteSpiral from "./InfiniteSpiral";
import LightRays from "./LightRays";
import SpecularButton from "./SpecularButton";
import SplitFlapText from "./SplitFlapText";
import TearTicket from "./TearTicket";
import "./CreativePortfolio.css"; // last, so it can restyle the parts above

const T = "/creative/tfc";

/** My freelancing site, a repository of its own. */
const FREELANCE = "https://iinoufshahii.github.io/made-by-nouf/";

/** The three stops: my story there, and the designs it gave me. */
const stops = [
  {
    id: "saudi", code: "KSA", name: "Saudi Arabia", local: "السعودية", lang: "ar", sky: "/creative/stops/saudi-sky.webp", land: "/creative/stops/saudi-land.webp",
    alt: "Paper collage of a mud-brick house with triangle windows, palms, dunes and a coffee pot",
    story: "Where the creativity and the photography began. Live around walls this good-looking and you start framing everything.",
    gave: ["Najdi windows", "Sadu weaving", "Arabic calligraphy"],
  },
  {
    id: "malaysia", code: "MYS", name: "Malaysia", local: "Selamat datang", lang: "ms", land: "/creative/stops/malaysia-land.webp",
    alt: "Paper collage of a city skyline, a train, rainforest, hibiscus, a hornbill and a mug of milk tea",
    story: "Where tech and AI pulled up a chair and ordered a teh tarik. Things started brewing, then spilled right over the cup.",
    gave: ["Batik prints", "Rainforest green", "Extra froth"],
  },
  {
    id: "india", code: "IND", name: "India", local: "भारत", lang: "hi", sky: "/creative/stops/india-sky.webp", land: "/creative/stops/india-land.webp",
    alt: "Paper collage of seafront buildings, a local train, a black and yellow taxi and a glass of chai",
    story: "Where I am now, with the volume all the way up. More colour, more chaos, more chai, and somehow it all matches.",
    gave: ["Marigold strings", "Taxi yellow", "Happy noise"],
  },
];

/** The work, by type. */
const kinds = [
  { id: "web", label: "UI designs and websites" },
  { id: "reels", label: "Reels and AI editing" },
  { id: "products", label: "Digital products" },
  { id: "web-apps", label: "Sharable web apps" },
];

const chapters = [
  { id: "home", label: "Home", icon: Home },
  { id: "trip", label: "Trip", icon: Plane },
  { id: "what-i-do", label: "What I do", icon: ListChecks },
  { id: "web", label: "Web", icon: Globe },
  { id: "reels", label: "Reels & AI", icon: Clapperboard },
  { id: "products", label: "Products", icon: ShoppingBag },
  { id: "about-desk", label: "About", icon: User },
  { id: "photos", label: "Photos", icon: Camera },
];

const screens = [
  { id: "sites", label: "Websites", slugs: ["ktmb", "athletes-edge"] },
  { id: "apps", label: "Phone apps", slugs: ["finnexus", "adaptive-planner"] },
];

/** Every reel once: file, name, what it is. */
const reels = [
  [`${T}/reel-hero-stars`, "The Hero Code: stars", "Comic trailer"],
  [`${T}/reel-tasbih`, "The 99 + 1 game", "Game reel"],
  [`${T}/reel-hourglass`, "2 hours of scrolling", "Made with AI"],
  [`${T}/reel-intro`, "What fitrah means", "Brand intro"],
  ["/creative/work/tfc-reel", "5 things before Ramadan", "Explainer"],
  [`${T}/reel-plant`, "Ramadan is 60 days away", "Made with AI"],
  [`${T}/reel-five`, "5 things to do in Rajab", "Made with AI"],
  [`${T}/reel-hero-garden`, "The Hero Code: garden", "Comic trailer"],
];
/** Each product, with a few pictures of it. The first one is the cover in the gallery. */
const pic = (file, label) => ({ src: `${T}/${file}.webp`, label, w: 1000, h: 750 });
const products = [
  { name: "The Hero Code", label: "The Hero Code, in the works", shots: [pic("hero-cover", "Two kids reading on the sofa"), pic("hero-pages", "Three pages from the comic")] },
  {
    name: "The Prophets Year 2027", label: "The Prophets Year 2027",
    shots: [pic("prophets-01-cover", "Cover"), pic("prophets-02-months", "All twelve months"), pic("prophets-03-inside", "Inside a month"), pic("prophets-04-goodnotes-tablet", "On a tablet")],
  },
  { name: "The Sunnah Year 2027", label: "The Sunnah Year 2027", shots: [pic("sunnah-01-cover", "Cover"), pic("sunnah-03-inside", "Inside a month"), pic("sunnah-04-year", "Year at a glance")] },
  { name: "From Knowing to Doing", label: "From Knowing to Doing", shots: [pic("planner", "Cover"), pic("planner-pages", "Three pages from the planner")] },
];

const currently = [
  ["Learning", "Motion design, creative coding & interaction details"],
  ["Exploring", "Where generative AI fits into the design process"],
  ["Making", "Websites, and growing my Instagram page"],
];

const stats = [
  ["3", "Countries"],
  ["20+", "Clients"],
  ["50+", "Designs"],
];

const greetings = ["Hi", "Salam", "Hai"];

const goTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
const Trim = ({ kind }) => <div className={`nb-trim nb-trim-${kind}`} aria-hidden="true" />;
const Clouds = () => <div className="nb-clouds" aria-hidden="true">{[1, 2, 3].map((i) => <img key={i} src="/creative/stops/cloud.webp" alt="" />)}</div>;

const Out = ({ href, children }) => (
  <a className="nb-link" href={href} target="_blank" rel="noreferrer">
    {children} <ArrowUpRight size={18} aria-hidden />
  </a>
);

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

/** Has it come near the screen yet, and is it near now? Heavy things start late and rest when passed. */
function useNear(ref, margin = "0px") {
  const [near, setNear] = useState({ yet: false, now: false });
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => setNear((was) => ({ yet: was.yet || e.isIntersecting, now: e.isIntersecting })), { rootMargin: margin });
    seen.observe(ref.current);
    return () => seen.disconnect();
  }, [ref, margin]);
  return near;
}

/** What the glass bends: red moves the picture sideways, blue up and down, and the grey middle stays still. */
const lens = (w, h) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="x"><stop stop-color="red"/><stop offset="1" stop-color="#000"/></linearGradient><linearGradient id="y" x2="0" y2="1"><stop stop-color="blue"/><stop offset="1" stop-color="#000"/></linearGradient><filter id="b"><feGaussianBlur stdDeviation="7"/></filter></defs><rect width="100%" height="100%"/><rect width="100%" height="100%" rx="${h / 2}" fill="url(#x)"/><rect width="100%" height="100%" rx="${h / 2}" fill="url(#y)" style="mix-blend-mode:screen"/><rect x="9" y="9" width="${w - 18}" height="${h - 18}" rx="${h / 2 - 9}" fill="rgb(128,128,128)" filter="url(#b)"/></svg>`)}`;

/** The size of an element whose glass can bend what is behind it, or null where the browser can't do that. */
function useLens(box) {
  const [size, setSize] = useState(null);
  useEffect(() => {
    // Only Chrome and Edge can bend what is behind an element; the others keep frosted glass.
    if (!navigator.userAgentData?.brands?.some((b) => b.brand === "Chromium")) return;
    const watch = new ResizeObserver(() => box.current && setSize([box.current.offsetWidth, box.current.offsetHeight]));
    watch.observe(box.current);
    return () => watch.disconnect();
  }, [box]);
  return size;
}

/** The bending itself. Each button needs its own, cut to its size. */
const Lens = ({ id, size }) => (
  <svg width="0" height="0" aria-hidden="true">
    <filter id={id} x="0" y="0" width={size[0]} height={size[1]} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
      <feImage href={lens(...size)} width={size[0]} height={size[1]} preserveAspectRatio="none" result="map" />
      <feDisplacementMap in="SourceGraphic" in2="map" scale="46" xChannelSelector="R" yChannelSelector="B" />
    </filter>
  </svg>
);

/** A liquid glass label for a picture that is already a link or a button. */
function GlassTag({ id, children }) {
  const box = useRef(null);
  const size = useLens(box);
  return (
    <span ref={box} className="nb-peek cr-display" style={size ? { backdropFilter: `url(#${id}) blur(1.5px) saturate(1.6)` } : undefined}>
      {size && <Lens id={id} size={size} />}
      {children}
    </span>
  );
}

/** A liquid glass button with a real link laid over it, so it opens everywhere and works with the keyboard. */
function LiquidLink({ href, children, ...rest }) {
  const box = useRef(null);
  const size = useLens(box);
  const { yet } = useNear(box, "500px");
  const press = (e) => box.current.querySelector("button")?.dispatchEvent(new PointerEvent("pointerdown", { clientX: e.clientX, clientY: e.clientY }));
  return (
    <span ref={box} className={`nb-liquid${size ? " bends" : ""}`}>
      {size && <Lens id="nb-lens" size={size} />}
      {yet && <SpecularButton {...rest} tabIndex={-1} aria-hidden="true">{children}</SpecularButton>}
      <a href={href} target="_blank" rel="noreferrer" onPointerDown={press}>{children}</a>
    </span>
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

/** Scrolls at a flying pace. Any scroll, touch or key from the visitor takes over. */
function flyTo(id, still) {
  const el = document.getElementById(id);
  if (!el) return;
  if (still) return el.scrollIntoView();
  const from = scrollY, by = el.getBoundingClientRect().top - 64, t0 = performance.now();
  let on = true;
  const stop = () => { on = false; };
  const taken = ["wheel", "touchstart", "keydown"];
  taken.forEach((e) => addEventListener(e, stop, { once: true, passive: true }));
  const step = (now) => {
    const t = Math.min(1, (now - t0) / 2200);
    if (on) scrollTo({ top: from + by * (t * t * (3 - 2 * t)), behavior: "instant" });
    if (on && t < 1) requestAnimationFrame(step);
    else taken.forEach((e) => removeEventListener(e, stop));
  };
  requestAnimationFrame(step);
}

/** Tear the stub to take off. The link under it does the same without tearing. */
function Boarding({ still }) {
  const [torn, setTorn] = useState(false);
  return (
    <div className="nb-boarding">
      <h2 className="cr-display">Three stops where<br />my creatives come from</h2>
      <TearTicket
        image="/creative/stops/sky.webp"
        imageAlt=""
        scrim={false}
        torn={torn}
        onTear={() => { setTorn(true); setTimeout(() => flyTo("saudi", still), 450); }}
        ariaLabel="Tear off the stub to take off"
        width={760}
        height={330}
        stubSize={190}
        holes={16}
        rotate={-2}
        background="#fff8ea"
        stubBackground="#111111"
        color="#111111"
        stub={
          <div className="nb-stub">
            <b className="cr-display">Tear to board</b>
            <span className="cr-type">Seat 1A, window</span>
            <i aria-hidden="true" />
          </div>
        }
      >
        <div className="nb-pass">
          <p className="cr-type">Boarding pass · Nouf Air</p>
          <p className="nb-route cr-display">{stops.map((s) => <span key={s.id}>{s.code}</span>)}</p>
        </div>
      </TearTicket>
      <p className="nb-after cr-type">
        {torn ? <button type="button" onClick={() => setTorn(false)}>Print a new ticket</button> : <span>Scroll to fly, or <a href="#what-i-do">skip the flight</a></span>}
      </p>
    </div>
  );
}

/** A torn paper edge, drawn once: white fibre behind, the panel's colour in front. */
const tear = (dx) => "M60 0" + Array.from({ length: 41 }, (_, i) => `L${dx + ((i * 37) % 17)} ${i * 25}`).join("") + "L60 1000Z";
const TornEdge = () => (
  <svg className="nb-torn" viewBox="0 0 60 1000" preserveAspectRatio="none" aria-hidden="true">
    <path d={tear(8)} fill="#fff8ea" /><path d={tear(22)} fill="var(--bg)" />
  </svg>
);

// The flight, in screens of scrolling: wait, then fly and wait for each stop.
const WAIT = 0.25, FLY = 1, HOLD = 0.45;
const LENGTH = WAIT + stops.length * (FLY + HOLD);
const stopAt = (n) => (WAIT + n * (FLY + HOLD) + FLY + HOLD / 2) / LENGTH;
const smooth = (t) => t * t * t * (t * (6 * t - 15) + 10);

/**
 * Scroll flies the plane from left to right and slides the countries past under it, one stop at a time.
 * With reduced motion, or on a very short screen, the stops are simply stacked.
 */
function Flight() {
  const reduce = useReducedMotion();
  const [short] = useState(() => matchMedia("(max-height: 520px)").matches);
  const still = reduce || short;
  const root = useRef(null);
  useEffect(() => {
    const el = root.current;
    if (still || !el) return;
    const q = (c) => el.querySelector(c);
    const stage = q(".nb-stage"), track = q(".nb-track"), plane = q(".nb-plane"), body = q(".nb-plane img");
    const panels = [...el.querySelectorAll(".nb-panel")], skies = panels.map((x) => x.querySelector(".nb-sky"));
    let raf = 0;
    const draw = () => {
      raf = 0;
      const w = stage.clientWidth, h = stage.clientHeight;
      const at = Math.max(0, Math.min(1, (64 - el.getBoundingClientRect().top) / (el.offsetHeight - h))) * LENGTH;
      // `pos` runs 0 (gate) to 3 (last stop); `leg` is how far into the current hop we are.
      let pos = 0, leg = 0;
      for (let n = 0; n < stops.length; n++) {
        const t = Math.max(0, Math.min(1, (at - WAIT - n * (FLY + HOLD)) / FLY));
        pos += smooth(t);
        if (t > 0 && t < 1) leg = smooth(t);
      }
      const climb = Math.sin(leg * Math.PI);
      const margin = w * 0.04, room = w - plane.offsetWidth - margin - Math.max(84, w * 0.08);
      track.style.transform = `translate3d(${-pos * w}px,0,0)`;
      plane.style.transform = `translate3d(${margin + (room * pos) / stops.length}px,${-climb * h * 0.035}px,0)`;
      body.style.rotate = `${(leg ? (leg - 0.5) * 14 * climb : 0) + 6}deg`;
      panels.forEach((x, i) => {
        if (skies[i]) skies[i].style.transform = `translate3d(${(i - pos) * w * 0.22}px,0,0)`;
        if (i) x.classList.toggle("here", pos > i - 0.12);
      });
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(draw); };
    draw();
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    return () => { removeEventListener("scroll", ask); removeEventListener("resize", ask); cancelAnimationFrame(raf); };
  }, [still]);
  return (
    <section id="trip" ref={root} data-chapter className={`nb-flight${still ? " still" : ""}`} style={{ "--length": LENGTH }} aria-label="The flight">
      {!still && stops.map((s, i) => <i key={s.id} id={s.id} className="nb-anchor" style={{ "--at": stopAt(i) }} />)}
      <div className="nb-stage">
        <div className="nb-track">
          <div className="nb-panel nb-gate"><Boarding still={still} /></div>
          {stops.map((s, i) => (
            <div key={s.id} id={still ? s.id : undefined} className={`nb-panel nb-${s.id}`}>
              <TornEdge />
              <div className="nb-place">
                <p className="cr-tag nb-tag">Stop {i + 1} of {stops.length}</p>
                <h2 className="cr-display">{s.name}</h2>
                <p className="nb-local" lang={s.lang} dir={s.lang === "ar" ? "rtl" : undefined}>{s.local}</p>
                <p className="nb-line">{s.story}</p>
                <ul className="nb-gave cr-type" aria-label={`Designs from ${s.name}`}>{s.gave.map((g) => <li key={g}>{g}</li>)}</ul>
              </div>
              <div className="nb-scene">
                {s.sky && <img className="nb-sky" src={s.sky} alt="" />}
                <img className="nb-land" src={s.land} alt={s.alt} />
              </div>
              <span className="nb-stamp cr-display" aria-hidden="true"><small className="cr-type">Arrived</small>{s.code}<small className="cr-type">Nouf Air</small></span>
            </div>
          ))}
        </div>
        <div className="nb-plane" aria-hidden="true"><span><img src="/creative/stops/plane.webp" alt="" /></span></div>
      </div>
    </section>
  );
}

/** The handwritten list, on paper you can crumple. The 3D part loads only when it is nearly on screen. */
const LIST = "/creative/what-i-do.webp";
const LIST_ALT = "Handwritten list: web design, portfolio making, AI editing and digital products";
function Paper() {
  const box = useRef(null);
  const [Crumple, setCrumple] = useState(null);
  const [small] = useState(() => matchMedia("(max-width: 860px)").matches);
  const { yet } = useNear(box, "700px");
  useEffect(() => {
    if (yet) import("./PaperCrumple").then((m) => setCrumple(() => m.default)).catch(() => {}); // the picture stays
  }, [yet]);
  const w = small ? 300 : 440, h = Math.round(w * 1.29);
  return (
    <div ref={box} className="nb-paper" style={{ minHeight: h + 120 }}>
      {Crumple
        ? <Crumple src={LIST} alt={LIST_ALT} width={w} height={h} sceneHeight={h + 120} imageFit="contain" rotation={3} paperColor="#fffdf3" shadowOpacity={0.16} />
        : <img src={LIST} alt={LIST_ALT} width={w} height={h} />}
    </div>
  );
}

function WhatIDo() {
  const still = useReducedMotion();
  const box = useRef(null);
  const { yet } = useNear(box, "500px");
  return (
    <section id="what-i-do" ref={box} data-chapter className="nb-do">
      {!still && yet && <LightRays className="nb-rays" raysOrigin="top-left" raysColor="#ffffff" raysSpeed={0.7} lightSpread={0.7} rayLength={4} raySharpness={0.7} glow={0.5} intensity={1.6} followMouse mouseInfluence={0.08} cursorShadow={false} clickPulse={false} maxDevicePixelRatio={1} />}
      <Clouds />
      <div className="nb-body">
        <div>
          <h2 className="cr-display">What I do?</h2>
          <p className="nb-lead">Glad you asked. I wrote it down so I&apos;d stop saying &quot;a bit of everything&quot;.</p>
          <p className="nb-lead">Go on, grab the paper and crumple it. It bounces back, just like my drafts.</p>
          <ul className="nb-index">{kinds.map((k) => <li key={k.id}><a href={`#${k.id}`}>{k.label}<span aria-hidden="true">↓</span></a></li>)}</ul>
        </div>
        <Paper />
      </div>
    </section>
  );
}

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

function Work() {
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

/** Side hobby. Each photo is two files in creative/photos: name.webp (full) and name-s.webp (card). */
const photos = [
  ["moonrise", "Full moon rising over snowy mountains at dusk"],
  ["dome", "Stained glass windows around the inside of a mosque dome"],
  ["blue-boat", "Blue boat resting on clear turquoise water"],
  ["clock-tower", "Brick clock tower lit up at night"],
  ["towers", "Apartment towers, half in golden light and half in shade"],
  ["boat-sunset", "Sunset over a lake, framed by the curtains of a wooden boat"],
  ["kite", "Black kite perched on a street light, mountains behind"],
  ["mihrab", "Carved prayer niche with a pool of warm light"],
  ["island-boats", "Yellow and teal boat in front of a forested island"],
  ["pines", "Tall pine in front of a misty snow-topped mountain"],
  ["coffee", "Two cappuccinos on a gold tray in the sun"],
  ["red-sky", "Trees in silhouette against a deep red sky"],
  ["river", "River running past mountains at first light"],
  ["from-the-window", "Mountains and clouds seen from a plane window"],
  ["mural", "Painted wall at night reading Crime Scene Do Not Cross"],
  ["ducks", "A line of ducks crossing a still lake"],
  ["pagoda", "Pagoda glowing red at night"],
  ["beach-table", "Black handbag on a beach table, boats in the bay"],
  ["snow-line", "Soft clouds resting on a snowy ridge"],
  ["river-deck", "Chair on a wooden deck beside a mountain river"],
].map(([file, alt]) => ({ id: file, alt, src: `/creative/photos/${file}-s.webp`, full: `/creative/photos/${file}.webp` }));

/** What I do off the clock, as paper cutouts scattered around the text: file, what it shows, its place. */
const hobbies = [
  ["camera", "Paper cutout of a camera"],
  ["cafe", "Paper cutout of a small cafe with a striped awning"],
  ["cod-mobile", "Paper cutout of Call of Duty: Mobile being played on a phone"],
  ["gta-v", "Paper cutout of a sports car and palm trees at sunset, for GTA V"],
];

/** The album: a deep stack of photos you drag, scroll or arrow through. It starts on the photo you picked. */
function Album({ at, close }) {
  const box = useRef(null);
  const [items] = useState(() => [...photos.slice(at), ...photos.slice(0, at)].map((p) => ({ image: p.full, alt: p.alt })));
  const [now, setNow] = useState(0);
  // The biggest 3:4 card that leaves room for its neighbours and the bar below.
  const [w] = useState(() => Math.round(Math.min(innerWidth * 0.74, (innerHeight - 190) * 0.75, 460)));
  useEffect(() => { box.current?.showModal(); }, []);
  return (
    <dialog ref={box} className="nb-album" aria-label="Photo album" onClose={close}>
      <div className="nb-stack">
        <DepthCarousel items={items} cardWidth={w} cardHeight={Math.round((w * 4) / 3)} depth={220} spread={innerWidth < 860 ? 34 : 120} tilt={22} tiltDirection="right" perspective={1400} visibleCards={4} falloff={0.2} blur={6} radius={22} tint="#0b2a48" loop showIndicators={false} onChange={setNow} />
      </div>
      <p className="nb-album-bar cr-type">
        <span aria-live="polite">{items[now].alt}</span>
        <span>{((at + now) % photos.length) + 1} of {photos.length}</span>
        <button type="button" onClick={() => box.current.close()}>Close</button>
      </p>
    </dialog>
  );
}

function Photos() {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(null);
  const [paused, setPaused] = useState(false);
  // Dragging would swallow a finger's scroll, so touch screens get the turning spiral without it.
  const [mouse] = useState(() => matchMedia("(hover: hover) and (pointer: fine)").matches);
  const [small] = useState(() => matchMedia("(max-width: 860px)").matches);
  const pick = (e) => {
    const src = e.target.closest(".infinite-spiral__item")?.querySelector("img").getAttribute("src");
    if (src) setOpen(photos.findIndex((p) => p.src === src));
  };
  const card = small ? 112 : 156;
  return (
    <section id="photos" data-chapter className="nb-photos">
      <div className="nb-body">
        <div>
          <h2 className="cr-display">Off the clock</h2>
          <p className="nb-lead">When I&apos;m not designing, I&apos;m out with a camera. Or in a cafe or on my couch playing video games.</p>
          <p className="nb-album-open">
            <button type="button" className="nb-button cr-display" onClick={() => setOpen(0)}>Open the album</button>
            {!reduce && <button type="button" className="nb-pause cr-type" onClick={() => setPaused(!paused)}>{paused ? "Play" : "Pause"}</button>}
          </p>
        </div>
        <ul className="nb-hobbies">
          {hobbies.map(([file, alt]) => <li key={file}><img src={`/creative/hobbies/${file}.webp`} alt={alt} loading="lazy" /></li>)}
        </ul>
        {reduce ? (
          <ul className="nb-prints">
            {photos.map((p, i) => <li key={p.id}><button type="button" onClick={() => setOpen(i)}><img src={p.src} alt={p.alt} loading="lazy" /></button></li>)}
          </ul>
        ) : (
          <div className="nb-spiral" onClick={pick}>
            <InfiniteSpiral
              items={photos}
              animationMode={paused ? (mouse ? "drag" : "none") : mouse ? "all" : "auto"}
              speed={0.4}
              radius={small ? 118 : 215}
              cardWidth={card}
              cardHeight={(card * 4) / 3}
              verticalSpacing={small ? 50 : 68}
              cardsPerTurn={6}
              cardRadius={18}
              centerScale={1.25}
              edgeFade={0.05}
              edgeBlur={0}
            />
          </div>
        )}
      </div>
      {open !== null && <Album at={open} close={() => setOpen(null)} />}
    </section>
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

/** Both are 15 letters long, so the board never changes width. */
const offer = ["WANT A WEBSITE?", "OR A PORTFOLIO?"];

/** The coffee pours when you reach it, not while it is still far below the screen. */
function CoffeeCorner() {
  const box = useRef(null);
  const { yet, now } = useNear(box, "-80px 0px");
  return (
    <div className="nb-coffee-corner">
      <div className="nb-board">
        {now && (
          <SplitFlapText words={offer} charset="alpha" padTo={15} flipDuration={0.09} stagger={0.045} flipsPerChar={5} cycleDelay={2600} gap={3} tileRadius={5} tileColor="#17181c" textColor="#fff8ea" depth={0.6} glare={0.35} fontSize="calc((100cqi - 42px) / 11.7)" />
        )}
      </div>
      <div ref={box} className="nb-coffee">{yet && <CoffeePourLoop playing={now} />}</div>
      <LiquidLink href={FREELANCE} className="cr-display" radius={99} textColor="#111" baseColor="#ffffff" idleIntensity={0.7} thickness={1.8} glow={1.4} shineSize={26}>
        Click here to discuss it over a coffee
      </LiquidLink>
    </div>
  );
}

/** On its own, so changing the word does not redraw the whole footer. */
function Greeting() {
  const [g, setG] = useState(0);
  const still = useReducedMotion();
  useEffect(() => {
    if (still) return;
    const t = setInterval(() => setG((v) => (v + 1) % greetings.length), 1800);
    return () => clearInterval(t);
  }, [still]);
  return (
    <span className="cr-sticker">
      <AnimatePresence mode="wait">
        <motion.em key={greetings[g]} initial={{ y: "40%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: "-40%", opacity: 0 }} transition={{ duration: 0.25 }}>
          {greetings[g]}
        </motion.em>
      </AnimatePresence>
    </span>
  );
}

function SayHi() {
  return (
    <footer id="say-hi" data-chapter className="nb-hi">
      <Clouds />
      <div className="nb-hi-in">
        <div>
          <h2 className="cr-display" aria-label="Say hi">Say <Greeting /></h2>
          <a className="nb-email" href={`mailto:${contact.email}`}>{contact.email}</a>
          <p className="nb-social">
            <a className="nb-button cr-display" href={contact.cv} target="_blank" rel="noreferrer">See resume</a>
            <a className="nb-round" href={contact.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><FaLinkedinIn size={18} /></a>
            <a className="nb-round" href={contact.github} target="_blank" rel="noreferrer" aria-label="GitHub"><FaGithub size={20} /></a>
          </p>
        </div>
        <CoffeeCorner />
        <p className="nb-copy cr-type">© 2026 Nouf Salar Dade Shah. Designed & built by me, with a lot of iterations.</p>
      </div>
    </footer>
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
