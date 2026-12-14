"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";

interface CountUpProps {
  raw: string;
  className?: string;
}

function parseValue(raw: string): { num: number; prefix: string; suffix: string } {
  const match = raw.match(/^([^\d]*)(\d+(?:\.\d+)?)([^\d]*)$/);
  if (!match) return { num: 0, prefix: "", suffix: raw };
  return {
    num: parseFloat(match[2]),
    prefix: match[1],
    suffix: match[3],
  };
}

/**
 * The server HTML always carries the real figure (2026-12-14): it rendered
 * "0" before, so every reader that does not run JavaScript — GPTBot,
 * ClaudeBot, Markdown-for-agents — read "0+ projects delivered". The count
 * now only plays for a figure that starts off-screen; one already on screen
 * at load simply shows its value (no entrance motion above the fold, §24).
 */
export default function CountUp({ raw, className }: CountUpProps) {
  const { num, prefix, suffix } = parseValue(raw);
  const [display, setDisplay] = useState(num);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const armed = useRef(false);
  const started = useRef(false);

  // On mount: arm the animation only when the figure is off-screen, so the
  // reset to 0 is never seen.
  useEffect(() => {
    const el = ref.current;
    if (!el || num === 0) return;
    const { top, bottom } = el.getBoundingClientRect();
    if (top > window.innerHeight || bottom < 0) {
      armed.current = true;
      setDisplay(0);
    }
  }, [num]);

  useEffect(() => {
    if (!inView || !armed.current || started.current) return;
    started.current = true;

    const duration = 1400;
    const steps = 60;
    const increment = num / steps;
    let current = 0;
    const interval = setInterval(() => {
      current += increment;
      if (current >= num) {
        setDisplay(num);
        clearInterval(interval);
      } else {
        setDisplay(Math.floor(current));
      }
    }, duration / steps);

    return () => clearInterval(interval);
  }, [inView, num]);

  const displayStr = num % 1 !== 0 ? display.toFixed(1) : String(display);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {displayStr}
      {suffix}
    </span>
  );
}
