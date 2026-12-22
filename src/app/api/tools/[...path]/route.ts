import { clientIp, rateLimiter } from "@/lib/rate-limit";
import { FetchRefused, normaliseUrl } from "@/lib/tools/safe-fetch";
import { runAiCheck } from "@/lib/tools/ai-check";

/*
 * /api/tools/[...path]: the fifth deliberate dynamic route (2026-12-22, owner's
 * decision: build every free tool). Free tools that must run on the server
 * live here, so a new one is a new branch, not a new route.
 *
 *   GET /api/tools/ai-check?url=example.com   the AI search readiness check
 *
 * It fetches addresses visitors type in; see lib/tools/safe-fetch.ts for the
 * guards. Rate limited per IP; results cached briefly per address.
 */

export const maxDuration = 30;

const limited = rateLimiter(8, 60_000);
const cache = new Map<string, { at: number; body: unknown }>();
const CACHE_MS = 10 * 60_000;

const json = (body: unknown, status = 200, extra: Record<string, string> = {}) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store", ...extra } });

export async function GET(req: Request, ctx: RouteContext<"/api/tools/[...path]">) {
  const [head] = (await ctx.params).path;
  if (head !== "ai-check") return json({ error: "Not found" }, 404);

  const input = new URL(req.url).searchParams.get("url") ?? "";
  const key = input.trim().toLowerCase().replace(/\/+$/, "");
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_MS) return json(hit.body);

  // Bad input is answered without counting against the visitor's limit.
  try {
    normaliseUrl(input);
  } catch (e) {
    if (e instanceof FetchRefused) return json({ error: e.message }, 422);
    throw e;
  }

  if (limited(clientIp(req.headers))) {
    return json({ error: "Too many checks in a minute. Wait a moment and try again." }, 429, { "Retry-After": "60" });
  }

  try {
    const result = await runAiCheck(input);
    cache.set(key, { at: Date.now(), body: result });
    if (cache.size > 500) cache.clear();
    return json(result);
  } catch (e) {
    if (e instanceof FetchRefused) return json({ error: e.message }, 422);
    console.error("[tools/ai-check]", e);
    return json({ error: "The check failed on our side. Try again in a minute." }, 500);
  }
}
