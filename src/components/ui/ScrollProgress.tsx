"use client";

import { useEffect, useRef } from "react";

/**
 * The 2px brand bar along the top that tracks reading progress.
 *
 * Writes `transform` straight to the element once per frame. No React state
 * and no framer-motion (this sits in the root layout, so whatever it imports
 * loads on every page).
 */
export default function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = bar.current;
      if (!el) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      el.style.transform = `scaleX(${p})`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      ref={bar}
      aria-hidden
      className="fixed top-0 left-0 right-0 z-[200] h-[2px] origin-left bg-brand pointer-events-none transition-transform duration-150 ease-out"
      style={{ transform: "scaleX(0)" }}
    />
  );
}
