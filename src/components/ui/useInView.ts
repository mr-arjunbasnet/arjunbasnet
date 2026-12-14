"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * IntersectionObserver in a dozen lines.
 *
 * Replaces framer-motion's `useInView` on the site chrome and the marketing
 * pages. framer-motion was 120 KB of JavaScript and 1.3–1.6 s of main-thread
 * time on a simulated phone (Lighthouse on production, 2026-11-22), loaded on
 * every page for reveal-on-scroll alone. `margin` takes the same CSS shorthand
 * framer did, e.g. "-64px".
 */
export function useInView(
  ref: RefObject<Element | null>,
  { once = true, margin = "0px" }: { once?: boolean; margin?: string } = {},
): boolean {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) io.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { rootMargin: margin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, once, margin]);

  return inView;
}
