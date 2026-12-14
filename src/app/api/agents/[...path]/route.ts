import { SITE } from "@/content/site";
import { clientIp } from "@/lib/rate-limit";
import { CORS_HEADERS, AGENT_API_VERSION } from "@/lib/agents/meta";
import { handleMcp } from "@/lib/agents/mcp";
import { handleA2a } from "@/lib/agents/a2a";
import { searchMarkdown } from "@/lib/agents/search";
import { htmlToMarkdown, estimateTokens } from "@/lib/agents/markdown";
import { requestAppointment } from "@/lib/agents/booking";

/*
 * /api/agents/[...path] — the fourth deliberate dynamic route (2026-12-14,
 * owner's decision: full agent access). Never linked directly; next.config.ts
 * rewrites the public addresses onto it:
 *
 *   POST /mcp                  → mcp           MCP server (Streamable HTTP)
 *   POST /a2a                  → a2a           A2A agent (JSON-RPC)
 *   GET  /.well-known/search   → search        site search, Markdown
 *   GET  <any page> + Accept: text/markdown → md/<page>  the page as Markdown
 *   POST /agents/appointments  → appointments  appointment request (REST)
 *   GET  /agents/health        → health
 */

export const maxDuration = 30;

const md = (body: string, status = 200, extra: Record<string, string> = {}) =>
  new Response(body, {
    status,
    headers: {
      ...CORS_HEADERS,
      "Content-Type": "text/markdown; charset=utf-8",
      "x-markdown-tokens": String(estimateTokens(body)),
      Vary: "Accept",
      ...extra,
    },
  });

const notFound = () => Response.json({ error: "Not found" }, { status: 404, headers: CORS_HEADERS });

export async function GET(req: Request, ctx: RouteContext<"/api/agents/[...path]">) {
  const [head, ...rest] = (await ctx.params).path;
  const url = new URL(req.url);

  if (head === "search") {
    const q = (url.searchParams.get("q") ?? "").slice(0, 200).trim();
    if (!q) return md(`# Search\n\nAdd a query: ${SITE.url}/.well-known/search?q={query}\n`, 400);
    return md(searchMarkdown(q), 200, {
      "Accept-Query": "text/plain",
      "Cache-Control": "public, max-age=300, s-maxage=3600",
    });
  }

  if (head === "md") {
    const path = `/${rest.join("/")}`;
    const res = await fetch(new URL(path, url.origin), { headers: { Accept: "text/html" }, redirect: "follow" });
    const type = res.headers.get("content-type") ?? "";
    if (!res.ok || !type.includes("text/html")) {
      return md(`# Not found\n\n${SITE.url}${path} has no Markdown version. See ${SITE.url}/llms.txt for the site's pages.\n`, res.ok ? 406 : res.status);
    }
    return md(htmlToMarkdown(await res.text(), `${SITE.url}${path === "/" ? "" : path}`), 200, {
      "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
    });
  }

  if (head === "health") return Response.json({ status: "ok", version: AGENT_API_VERSION }, { headers: { ...CORS_HEADERS, "Cache-Control": "no-store" } });

  if (head === "mcp" || head === "a2a") {
    // Streamable HTTP: no server-initiated stream is offered on GET.
    return new Response(null, { status: 405, headers: { ...CORS_HEADERS, Allow: "POST, OPTIONS" } });
  }
  return notFound();
}

export async function POST(req: Request, ctx: RouteContext<"/api/agents/[...path]">) {
  const [head] = (await ctx.params).path;
  const ip = clientIp(req.headers);

  if (head === "mcp") return handleMcp(req, ip);
  if (head === "a2a") return handleA2a(req, ip);
  if (head === "appointments") {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") return Response.json({ error: "Send a JSON body." }, { status: 400, headers: CORS_HEADERS });
    try {
      const r = await requestAppointment(body, "rest", ip);
      return r.ok
        ? Response.json({ status: "requested", message: r.summary, bookingUrl: SITE.calendarUrl }, { headers: CORS_HEADERS })
        : Response.json({ error: r.error }, { status: r.status, headers: CORS_HEADERS });
    } catch (err) {
      console.error("agent appointment failed:", err);
      return Response.json({ error: `Could not send the request. Book directly at ${SITE.calendarUrl}.` }, { status: 500, headers: CORS_HEADERS });
    }
  }
  return notFound();
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: { ...CORS_HEADERS, "Access-Control-Max-Age": "86400" } });
}
