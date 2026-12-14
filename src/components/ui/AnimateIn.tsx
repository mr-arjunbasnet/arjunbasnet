"use client";

import { useRef } from "react";
import { useInView } from "./useInView";

/**
 * Fade-and-rise as a section scrolls into view. Same look, timing and easing
 * as the framer-motion version it replaced on 2026-12-14; now a CSS
 * transition driven by an IntersectionObserver, so this component no longer
 * pulls framer-motion (120 KB, the heaviest script on the homepage) into
 * every page that uses it.
 */
type Direction = "up" | "down" | "left" | "right" | "none";

interface AnimateInProps {
  children: React.ReactNode;
  delay?: number;
  direction?: Direction;
  className?: string;
  once?: boolean;
}

const offsets: Record<Direction, string> = {
  up: "translate3d(0, 32px, 0)",
  down: "translate3d(0, -32px, 0)",
  left: "translate3d(32px, 0, 0)",
  right: "translate3d(-32px, 0, 0)",
  none: "none",
};

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export default function AnimateIn({
  children,
  delay = 0,
  direction = "up",
  className,
  once = true,
}: AnimateInProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once, margin: "-64px" });

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? "none" : offsets[direction],
        transition: `opacity 0.7s ${EASE} ${delay}s, transform 0.7s ${EASE} ${delay}s`,
      }}
    >
      {children}
    </div>
  );
}
