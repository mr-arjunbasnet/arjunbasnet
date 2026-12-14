import { SITE, absoluteUrl } from "@/content/site";

/**
 * robots.txt — a route handler rather than robots.ts since 2026-12-14,
 * because MetadataRoute.Robots cannot emit Content-Signal or Agentmap lines.
 * The rules themselves are unchanged.
 *
 * AI crawlers are explicitly allowed.
 *
 * For a services business whose content exists to generate enquiries, blocking
 * these guarantees absence from answers competitors appear in. A publisher
 * whose product is the content itself would reasonably choose the opposite.
 *
 * Content Signals (contentsignals.org) say the same thing in the vocabulary
 * AI systems read: search, ai-input (answers that cite the page) and ai-train
 * are all allowed — being in training data is part of being cited (GEO).
 */
const AI_CRAWLERS = [
  "GPTBot",
  "ChatGPT-User",
  "OAI-SearchBot",
  "ClaudeBot",
  "Claude-Web",
  "anthropic-ai",
  "PerplexityBot",
  "Google-Extended",
  "Applebot-Extended",
  "Meta-ExternalAgent",
  "Amazonbot",
  "cohere-ai",
  "YouBot",
  "Diffbot",
];

const CONTENT_SIGNAL = "Content-Signal: search=yes, ai-input=yes, ai-train=yes";

const block = (agent: string, disallow: string) =>
  [`User-Agent: ${agent}`, CONTENT_SIGNAL, "Allow: /", `Disallow: ${disallow}`].join("\n");

export const dynamic = "force-static";

export function GET() {
  const body = [
    `# AI usage preferences: https://contentsignals.org/\n${block("*", "/api/")}`,
    block("Googlebot", "/api/"),
    block("Bingbot", "/api/"),
    // The unlisted Sagarmatha College session pages carry noindex for search
    // engines; AI crawlers don't reliably honour X-Robots-Tag, so they are
    // asked not to fetch them at all.
    ...AI_CRAWLERS.map((a) => block(a, "/ai-training/sagarmatha-college")),
    [
      `Sitemap: ${absoluteUrl("/sitemap.xml")}`,
      `Agentmap: ${absoluteUrl("/.well-known/ai-catalog.json")}`,
      `Host: ${SITE.url}`,
    ].join("\n"),
  ].join("\n\n");

  return new Response(`${body}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600, s-maxage=86400" },
  });
}
