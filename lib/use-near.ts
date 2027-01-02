import { useEffect, useState, type RefObject } from "react";

/** Has it come near the screen yet, and is it near now? Heavy things start late and rest when passed. */
export function useNear(ref: RefObject<Element | null>, margin = "0px") {
  const [near, setNear] = useState({ yet: false, now: false });
  useEffect(() => {
    if (!ref.current) return;
    const seen = new IntersectionObserver(
      ([e]) => setNear((was) => ({ yet: was.yet || e.isIntersecting, now: e.isIntersecting })),
      { rootMargin: margin },
    );
    seen.observe(ref.current);
    return () => seen.disconnect();
  }, [ref, margin]);
  return near;
}
