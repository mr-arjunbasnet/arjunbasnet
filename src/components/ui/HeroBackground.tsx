/**
 * Dot grid, three slowly turning rings and two pulsing dots behind hero
 * sections. Pure CSS since 2026-12-14 (keyframes `hero-spin` / `hero-pulse`
 * in globals.css) — the same scene the framer-motion version drew, without
 * loading framer-motion or any JavaScript at all. The old mouse "parallax"
 * fed a 0–1 value to a pixel offset, so it moved the dots by at most 1px; it
 * was dropped rather than reproduced.
 */
export default function HeroBackground() {
  // -z-10 keeps this behind the hero content. Without it the absolutely
  // positioned layer paints ABOVE the (unpositioned) content, and the bottom
  // fade covered the lower edge of the hero CTAs. The hero section must be
  // `isolate` so -z-10 stays inside it.
  return (
    <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none" aria-hidden>
      {/* Dot grid */}
      <div
        className="absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage: "radial-gradient(circle, #C8C2BA 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      {/* Gradient fade — bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-bg to-transparent" />

      {/* Decorative ring — top right */}
      <div
        className="hero-spin absolute -top-32 -right-32 w-[520px] h-[520px] rounded-full border border-border"
        style={{ animationDuration: "80s" }}
      />

      {/* Inner ring — top right, turning the other way */}
      <div
        className="hero-spin absolute -top-16 -right-16 w-[320px] h-[320px] rounded-full border border-border/60"
        style={{ animationDuration: "55s", animationDirection: "reverse" }}
      />

      {/* Floating ring — bottom left */}
      <div
        className="hero-spin absolute -bottom-24 -left-24 w-[380px] h-[380px] rounded-full border border-border/50"
        style={{ animationDuration: "70s" }}
      />

      {/* Pulsing accent dots */}
      <div
        className="hero-pulse absolute top-1/3 right-1/4 w-3 h-3 rounded-full bg-primary opacity-60"
        style={{ "--pulse-scale": 1.4, animationDuration: "3s" } as React.CSSProperties}
      />
      <div
        className="hero-pulse absolute top-1/2 left-1/3 w-2 h-2 rounded-full bg-primary opacity-40"
        style={{ "--pulse-scale": 1.6, animationDuration: "4s", animationDelay: "1s" } as React.CSSProperties}
      />
    </div>
  );
}
