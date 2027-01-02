"use client";
/* eslint-disable @next/next/no-img-element -- the site is a static export, so next/image would not optimise these */
/** Small parts shared by the Creative sections: paper trims, clouds, links and the liquid glass. */
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { useNear } from "@/lib/use-near";
import SpecularButton from "./SpecularButton";

export const goTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
export const Trim = ({ kind }) => <div className={`nb-trim nb-trim-${kind}`} aria-hidden="true" />;
export const Clouds = () => <div className="nb-clouds" aria-hidden="true">{[1, 2, 3].map((i) => <img key={i} src="/creative/stops/cloud.webp" alt="" />)}</div>;

export const Out = ({ href, children }) => (
  <a className="nb-link" href={href} target="_blank" rel="noreferrer">
    {children} <ArrowUpRight size={18} aria-hidden />
  </a>
);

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
export function GlassTag({ id, children }) {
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
export function LiquidLink({ href, children, ...rest }) {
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
