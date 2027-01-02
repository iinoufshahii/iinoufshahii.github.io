"use client";
/* eslint-disable @next/next/no-img-element -- the site is a static export, so next/image would not optimise these */
/** The boarding pass, and the flight you scroll through: Saudi Arabia, Malaysia, India. */
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { stops } from "./content";
import TearTicket from "./TearTicket";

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
export function Flight() {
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
