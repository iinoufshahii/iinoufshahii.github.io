/**
 * Background of repeated text where each letter bobs on a sine wave, staggered so a ripple
 * travels along every row. Pure CSS animation (see .wave-letter in globals.css).
 */
export function WaveLettering({
  text,
  rows = 5,
  repeat = 3,
  className = "",
}: {
  text: string;
  rows?: number;
  /** How many times the text repeats on each row. */
  repeat?: number;
  className?: string;
}) {
  const line = Array.from(`${text} · `.repeat(repeat));
  return (
    <div aria-hidden className={`pointer-events-none select-none overflow-hidden ${className}`}>
      <div className="flex h-full flex-col justify-center gap-[0.15em]">
        {Array.from({ length: rows }, (_, r) => (
          <p key={r} className="whitespace-nowrap text-center leading-none" style={{ marginLeft: r % 2 ? "-1.2em" : "0" }}>
            {line.map((ch, i) => (
              <span key={i} className="wave-letter" style={{ animationDelay: `${-(i * 0.09 + r * 0.35)}s` }}>
                {ch === " " ? " " : ch}
              </span>
            ))}
          </p>
        ))}
      </div>
    </div>
  );
}
