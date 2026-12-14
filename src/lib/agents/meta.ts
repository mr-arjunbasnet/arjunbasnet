import { SITE, absoluteUrl } from "@/content/site";

/*
 * Agent access (2026-12-14, PROJECT-CONTEXT §25).
 *
 * One place for every public address an AI agent can use. The discovery
 * documents under src/app/.well-known/ are generated from these constants and
 * SITE, so the domain is still written only in SITE.url and a path changes in
 * one place. Dynamic work (MCP, A2A, search, markdown, appointment requests)
 * is served by the single catch-all /api/agents/[...path]; next.config.ts
 * rewrites the public addresses onto it.
 */

export const AGENT_API_VERSION = "1.0.0";

export const AGENT_PATHS = {
  mcp: "/mcp",
  a2a: "/a2a",
  search: "/.well-known/search",
  appointments: "/agents/appointments",
  health: "/agents/health",
  openapi: "/openapi.json",
  apiCatalog: "/.well-known/api-catalog",
  serverCard: "/.well-known/mcp/server-card.json",
  agentCard: "/.well-known/agent-card.json",
  skillsIndex: "/.well-known/agent-skills/index.json",
  aiCatalog: "/.well-known/ai-catalog.json",
  docs: "/agents.md",
  llms: "/llms.txt",
} as const;

export const abs = (key: keyof typeof AGENT_PATHS) => absoluteUrl(AGENT_PATHS[key]);

export const SEARCH_INSTRUCTIONS =
  "Use this search API to find relevant content across this site with keywords or natural-language queries, instead of crawling individual pages. Results are returned in Markdown.";

export const SEARCH_DOCUMENTATION = "https://developers.cloudflare.com/ai-search/how-to/search-for-agents/";

export const searchEndpointTemplate = () => `${abs("search")}?q={query}`;

export const AGENT_DESCRIPTION = `${SITE.name} is a digital and AI consultant in ${SITE.address.locality}, Nepal. Agents can search the site, read any page as Markdown, look up the nine service lines and AI training, and request a consultation appointment on a visitor's behalf.`;

export const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Mcp-Session-Id, Mcp-Protocol-Version, A2A-Version",
  "Access-Control-Expose-Headers": "Mcp-Session-Id, x-markdown-tokens",
};

/** Static discovery documents: cached for an hour at the browser, a day at the CDN. */
export function staticDoc(body: string, contentType: string, extra: Record<string, string> = {}) {
  return new Response(body, {
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
      "Access-Control-Allow-Origin": "*",
      ...extra,
    },
  });
}

export const staticJson = (data: unknown, contentType = "application/json; charset=utf-8") =>
  staticDoc(JSON.stringify(data, null, 2), contentType);
