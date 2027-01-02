"use client";
/* eslint-disable @next/next/no-img-element -- the site is a static export, so next/image would not optimise these */
/** What I do: the handwritten list, on paper you can crumple. */
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { useNear } from "@/lib/use-near";
import { kinds } from "./content";
import LightRays from "./LightRays";
import { Clouds } from "./pieces";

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

export function WhatIDo() {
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
