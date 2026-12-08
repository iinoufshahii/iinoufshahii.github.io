/** Nouf's logo mark: the Arabic letter nūn (ن), drawn as an SVG so it stays sharp at any size. */
export function NunMark({ className = "", title }: { className?: string; title?: string }) {
  return (
    <svg viewBox="12 12 78 82" className={className} fill="currentColor" role={title ? "img" : undefined} aria-hidden={title ? undefined : true}>
      {title && <title>{title}</title>}
      <path d="M55.5 15.5 L63 23 L55.5 31 L48 23 Z" />
      <path d="M34 35 C 20 48, 13 64, 19 76 C 25 88, 44 90, 60 85 C 75 80, 86 70, 85 56 C 84 46, 79 39, 74 34 L 68 43 C 74 49, 78 56, 77 61 C 75 68, 66 73, 54 75 C 42 77, 30 74, 26 66 C 22 57, 26 45, 34 35 Z" />
    </svg>
  );
}
