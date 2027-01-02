"use client";
/* eslint-disable @next/next/no-img-element -- the site is a static export, so next/image would not optimise these */
/** Off the clock: the spiral of photos, the hobbies, and the album that opens from it. */
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { hobbies, photos } from "./content";
import DepthCarousel from "./DepthCarousel";
import InfiniteSpiral from "./InfiniteSpiral";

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

export function Photos() {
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
