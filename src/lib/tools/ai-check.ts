import { FetchRefused, normaliseUrl, safeGet, type Fetched } from "./safe-fetch";

/*
 * The AI search readiness check behind /ai-search-checker.
 *
 * The checks follow the 100-homepage study of September 2026
 * (/blog/nepal-ai-search-readiness-2026, scripts/research/ai-search-readiness.mjs)
 * minus speed, which needs a real browser. Crawler facts, checked 2026-12-22:
 * - Anthropic (support.claude.com 8896518): ClaudeBot is for training;
 *   Claude-SearchBot and Claude-User decide whether Claude can find and cite.
 * - OpenAI: GPTBot trains; OAI-SearchBot and ChatGPT-User serve ChatGPT search.
 * - Google: Google-Extended does not affect Google Search; AI Overviews follow
 *   Googlebot.
 * - Vercel and MERJ (December 2024): the major AI crawlers do not run
 *   JavaScript, so content must be in the HTML.
 */

export type Verdict = "pass" | "warn" | "fail" | "info";

export interface Check {
  id: string;
  label: string;
  verdict: Verdict;
  detail: string;
}

export interface BotResult {
  name: string;
  owner: string;
  purpose: "answers" | "training";
  allowed: boolean;
}

export interface AiCheckResult {
  url: string;
  checkedAt: string;
  checks: Check[];
  bots: BotResult[];
  score: { passed: number; total: number };
}

const BOTS: Omit<BotResult, "allowed">[] = [
  { name: "Googlebot", owner: "Google Search and AI Overviews", purpose: "answers" },
  { name: "Bingbot", owner: "Bing and Microsoft Copilot", purpose: "answers" },
  { name: "OAI-SearchBot", owner: "ChatGPT search", purpose: "answers" },
  { name: "ChatGPT-User", owner: "ChatGPT, when a user asks", purpose: "answers" },
  { name: "Claude-SearchBot", owner: "Claude search", purpose: "answers" },
  { name: "Claude-User", owner: "Claude, when a user asks", purpose: "answers" },
  { name: "PerplexityBot", owner: "Perplexity", purpose: "answers" },
  { name: "GPTBot", owner: "OpenAI model training", purpose: "training" },
  { name: "ClaudeBot", owner: "Anthropic model training", purpose: "training" },
  { name: "Google-Extended", owner: "Gemini training and grounding", purpose: "training" },
  { name: "CCBot", owner: "Common Crawl, used in training", purpose: "training" },
];

interface Group {
  agents: string[];
  rules: { allow: boolean; path: string }[];
}

function parseRobots(txt: string): Group[] {
  const groups: Group[] = [];
  let cur: Group | null = null;
  for (const raw of txt.split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, "").trim();
    const m = line.match(/^([A-Za-z-]+)\s*:\s*(.*)$/);
    if (!m) continue;
    const key = m[1].toLowerCase();
    const val = m[2].trim();
    if (key === "user-agent") {
      if (!cur || cur.rules.length) {
        cur = { agents: [], rules: [] };
        groups.push(cur);
      }
      cur.agents.push(val.toLowerCase());
    } else if ((key === "allow" || key === "disallow") && cur) {
      cur.rules.push({ allow: key === "allow", path: val });
    }
  }
  return groups;
}

/** RFC 9309 for the home page "/": the most specific matching rule wins, and Allow wins a tie. */
function rootAllowed(groups: Group[], bot: string): boolean {
  const name = bot.toLowerCase();
  let matched = groups.filter((g) => g.agents.includes(name));
  if (!matched.length) matched = groups.filter((g) => g.agents.includes("*"));
  const rules = matched.flatMap((g) => g.rules).filter((r) => r.path !== "");
  let best: { allow: boolean; len: number } | null = null;
  for (const r of rules) {
    if (!["/", "/*", "*", "/$"].includes(r.path)) continue;
    const len = r.path.length;
    if (!best || len > best.len || (len === best.len && r.allow)) best = { allow: r.allow, len };
  }
  return best ? best.allow : true;
}

const metaContent = (html: string, name: string) => {
  const re1 = new RegExp(`<meta[^>]+(?:name|property)=["']${name}["'][^>]*content=["']([^"']*)["']`, "i");
  const re2 = new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*(?:name|property)=["']${name}["']`, "i");
  return (html.match(re1) ?? html.match(re2))?.[1]?.trim() ?? "";
};

function jsonLdTypes(html: string) {
  const blocks = [...html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  const types = new Set<string>();
  let invalid = 0;
  for (const b of blocks) {
    try {
      const walk = (n: unknown): void => {
        if (Array.isArray(n)) return n.forEach(walk);
        if (n && typeof n === "object") {
          const o = n as Record<string, unknown>;
          if (o["@type"]) ([] as unknown[]).concat(o["@type"]).forEach((t) => types.add(String(t)));
          if (o["@graph"]) walk(o["@graph"]);
        }
      };
      walk(JSON.parse(b[1].trim()));
    } catch {
      invalid++;
    }
  }
  return { count: blocks.length, invalid, types: [...types] };
}

function visibleText(html: string) {
  return html
    .replace(/<(script|style|noscript|template|svg)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const decodeEntities = (s: string) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));

const ORG_TYPES = /Organization|LocalBusiness|Corporation|Store|Restaurant|Hotel|School|Hospital|MedicalOrganization|EducationalOrganization|NGO|ProfessionalService|TravelAgency|Person/i;

async function tryGet(url: URL, opts?: Parameters<typeof safeGet>[1]): Promise<Fetched | null> {
  try {
    return await safeGet(url, opts);
  } catch {
    return null;
  }
}

export async function runAiCheck(input: string): Promise<AiCheckResult> {
  const start = normaliseUrl(input);
  const home = await safeGet(start);
  if (!home.ok) {
    throw new FetchRefused(
      [401, 403, 429, 503].includes(home.status)
        ? `${start.hostname} refused the check (status ${home.status}). Many sites block automated visitors, and the same setting often blocks AI crawlers too. Ask whoever runs the site's firewall or Cloudflare settings.`
        : `${start.hostname} answered with status ${home.status}, so the page could not be checked.`,
    );
  }
  const final = new URL(home.url);
  const origin = final.origin;

  const [robotsRes, llmsRes] = await Promise.all([
    tryGet(new URL("/robots.txt", origin), { timeoutMs: 5000, maxBytes: 200_000, accept: "text/plain,*/*" }),
    tryGet(new URL("/llms.txt", origin), { timeoutMs: 5000, maxBytes: 200_000, accept: "text/plain,text/markdown,*/*" }),
  ]);
  const looksHtml = (t: string) => /<html|<!doctype/i.test(t.slice(0, 500));
  const robotsTxt = robotsRes?.ok && !looksHtml(robotsRes.text) ? robotsRes.text : "";
  const groups = parseRobots(robotsTxt);
  const sitemapLine = robotsTxt.match(/^\s*sitemap\s*:\s*(\S+)/im)?.[1];
  const sitemapRes = await tryGet(new URL(sitemapLine ?? "/sitemap.xml", origin), {
    timeoutMs: 5000,
    maxBytes: 500_000,
    accept: "application/xml,text/xml,*/*",
  });

  const html = home.text;
  const checks: Check[] = [];
  const add = (id: string, label: string, verdict: Verdict, detail: string) => checks.push({ id, label, verdict, detail });

  // 1. HTTPS
  add(
    "https",
    "Served over HTTPS",
    final.protocol === "https:" ? "pass" : "fail",
    final.protocol === "https:" ? "The page loads over a secure connection." : "The page loads over plain http. Search engines and browsers treat that as unsafe.",
  );

  // 2. Not blocked from indexing
  const robotsMeta = metaContent(html, "robots").toLowerCase();
  const xRobots = (home.headers.get("x-robots-tag") ?? "").toLowerCase();
  const noindex = robotsMeta.includes("noindex") || xRobots.includes("noindex");
  add(
    "indexable",
    "Allowed in search results",
    noindex ? "fail" : "pass",
    noindex
      ? "The page tells search engines not to index it (noindex). Nothing on it can appear in Google or be cited from search."
      : "No noindex instruction on the page or in its headers.",
  );

  // 3. Answer crawlers allowed
  const bots: BotResult[] = BOTS.map((b) => ({ ...b, allowed: robotsTxt ? rootAllowed(groups, b.name) : true }));
  const blockedAnswers = bots.filter((b) => b.purpose === "answers" && !b.allowed);
  add(
    "answer-bots",
    "AI search crawlers can reach the site",
    blockedAnswers.length ? "fail" : "pass",
    blockedAnswers.length
      ? `robots.txt blocks ${blockedAnswers.map((b) => b.name).join(", ")}. Those services cannot read the site, so they cannot cite it.`
      : robotsTxt
        ? "robots.txt lets the crawlers behind Google, Bing, ChatGPT search, Claude and Perplexity read the home page."
        : "There is no robots.txt, which allows every crawler by default.",
  );
  const blockedTraining = bots.filter((b) => b.purpose === "training" && !b.allowed);
  add(
    "training-bots",
    "Training crawlers",
    "info",
    blockedTraining.length
      ? `Blocked: ${blockedTraining.map((b) => b.name).join(", ")}. That only keeps your pages out of model training, and it is a fair choice. It does not stop AI search from citing you.`
      : "Training crawlers are allowed. Blocking them is a business choice; it does not affect being cited in AI search.",
  );
  if (/BEGIN Cloudflare Managed content|Content-Signal:/i.test(robotsTxt)) {
    add(
      "cloudflare",
      "Cloudflare manages part of robots.txt",
      "info",
      "Cloudflare adds its own rules to this robots.txt. If you change its AI crawler settings, run this check again, because they can block AI search without anyone on your team deciding to.",
    );
  }

  // 4. Content in the HTML
  const text = visibleText(html);
  const words = text ? text.split(" ").length : 0;
  add(
    "server-html",
    "Text is readable without JavaScript",
    words >= 150 ? "pass" : words >= 40 ? "warn" : "fail",
    words >= 150
      ? `The page HTML carries about ${words} words of text before any script runs.`
      : `The page HTML carries only about ${words} words before scripts run. AI crawlers do not run JavaScript, so they may see an almost empty page.`,
  );

  // 5. Title and description
  const title = decodeEntities((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "").replace(/\s+/g, " ").trim());
  const description = decodeEntities(metaContent(html, "description"));
  add(
    "title",
    "Page title",
    title.length >= 10 && title.length <= 65 ? "pass" : title ? "warn" : "fail",
    title ? `"${title.slice(0, 90)}" (${title.length} characters). Aim for about 30 to 65.` : "The page has no title.",
  );
  add(
    "description",
    "Meta description",
    description.length >= 70 && description.length <= 165 ? "pass" : description ? "warn" : "fail",
    description
      ? `${description.length} characters. Aim for about 120 to 160, describing what the business does and where.`
      : "No meta description. Search engines and AI tools then guess a summary from the page.",
  );

  // 6. Structured data
  const ld = jsonLdTypes(html);
  const hasOrg = ld.types.some((t) => ORG_TYPES.test(t));
  add(
    "organisation-schema",
    "Business described in structured data",
    hasOrg ? "pass" : "fail",
    hasOrg
      ? `Found ${ld.types.filter((t) => ORG_TYPES.test(t)).join(", ")} in the page's structured data.`
      : ld.count
        ? `The page has structured data (${ld.types.slice(0, 4).join(", ") || "unreadable"}), but nothing that says who the business is.`
        : "No structured data. A machine-readable description of the business helps search engines and AI tools confirm who you are.",
  );
  if (ld.invalid) {
    add("schema-invalid", "Broken structured data", "fail", `${ld.invalid} JSON-LD block${ld.invalid > 1 ? "s do" : " does"} not parse, so search engines ignore it.`);
  }

  // 7. Sitemap
  const sitemapOk = Boolean(sitemapRes?.ok && /<(urlset|sitemapindex)/i.test(sitemapRes.text));
  add(
    "sitemap",
    "Sitemap",
    sitemapOk ? "pass" : "warn",
    sitemapOk
      ? `Found${sitemapLine ? " (declared in robots.txt)" : " at /sitemap.xml"}.`
      : "No sitemap found at /sitemap.xml or in robots.txt. A sitemap helps crawlers find every page.",
  );

  // 8. llms.txt (optional)
  const llmsOk = Boolean(llmsRes?.ok && llmsRes.text.trim() && !looksHtml(llmsRes.text));
  add(
    "llms-txt",
    "llms.txt",
    "info",
    llmsOk
      ? "Found. It is an optional summary of the site written for AI tools."
      : "Not found. It is optional: a proposed summary file for AI tools, not yet confirmed as used by the major ones.",
  );

  // 9. Language
  add(
    "lang",
    "Page language declared",
    /<html[^>]+lang=/i.test(html) ? "pass" : "warn",
    /<html[^>]+lang=/i.test(html) ? "The page states its language." : "The page does not state its language in the html tag.",
  );

  // 10. Weight
  const kb = Math.round(home.bytes / 1024);
  add(
    "weight",
    "HTML size",
    home.truncated || kb > 500 ? "warn" : "info",
    home.truncated ? "The HTML is over 2 MB, which is very heavy for one page." : `The HTML document is ${kb} KB, before images and scripts.`,
  );

  const scored = checks.filter((c) => c.verdict !== "info");
  return {
    url: final.toString(),
    checkedAt: new Date().toISOString(),
    checks,
    bots,
    score: { passed: scored.filter((c) => c.verdict === "pass").length, total: scored.length },
  };
}
