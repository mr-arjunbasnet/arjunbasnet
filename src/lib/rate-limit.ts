/**
 * Best-effort in-memory rate limit, per serverless instance.
 *
 * The same pattern /api/contact uses, made reusable: concurrent instances do
 * not share the Map, so this is defence in depth, not the primary control.
 */
export function rateLimiter(max: number, windowMs: number) {
  const hits = new Map<string, number[]>();
  return function limited(key: string): boolean {
    const now = Date.now();
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    recent.push(now);
    hits.set(key, recent);
    if (hits.size > 5000) hits.clear(); // crude unbounded-growth guard
    return recent.length > max;
  };
}

/** Client IP as Vercel reports it. */
export function clientIp(h: Headers): string {
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}
