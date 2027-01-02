"use client";
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

type Props = { src: string; poster: string; label: string; className?: string };

/** A silent clip that plays while it is on screen. If you pause it, it stays paused. */
export function LoopVideo({ src, poster, label, className = "" }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const chosen = useRef(false); // true once the visitor has paused it

  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) video.pause();
        else if (!chosen.current) video.play().catch(() => {});
      },
      { threshold: 0.35 },
    );
    seen.observe(video);
    return () => seen.disconnect();
  }, []);

  const toggle = () => {
    const video = ref.current;
    if (!video) return;
    chosen.current = !video.paused;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  };

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <video
        ref={ref}
        src={src}
        poster={poster}
        aria-label={label}
        muted
        loop
        playsInline
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className="h-full w-full object-cover"
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? `Pause: ${label}` : `Play: ${label}`}
        className="absolute bottom-0 right-0 grid h-11 w-11 place-items-center text-white"
      >
        <span className="grid h-8 w-8 place-items-center rounded-full border border-white/60 bg-black/65">
          {playing ? <Pause size={13} className="fill-white" /> : <Play size={13} className="ml-0.5 fill-white" />}
        </span>
      </button>
    </div>
  );
}
