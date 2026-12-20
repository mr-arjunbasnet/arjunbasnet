import { SITE, absoluteUrl, pricingSummary } from "@/content/site";
import { SERVICES, serviceStartingFrom } from "@/content/services/index";
import { RULES_META, RULES_ROUTE, RULE_GROUPS } from "@/content/ecommerce-rules/index";
import { PRODUCTS } from "@/content/products/index";
import { FAQS } from "@/content/faq/index";
import { getAllPostMeta } from "@/content/blog/index";
import { AI_TRAINER_META, AI_TRAINER_PRIMARY_ANSWER, AI_TRAINER_FAQS, AI_TRAINER_ROUTE } from "@/content/ai-trainer/index";

/*
 * Site search for agents: GET /.well-known/search?q=… (and the MCP
 * search_site tool). A keyword index over the content layer — the same
 * objects the pages render from — so results can never describe something
 * the site does not say.
 */

type Doc = { title: string; path: string; kind: string; summary: string; text: string };

const PAGES: Doc[] = [
  { title: "Home", path: "/", kind: "Page", summary: SITE.description, text: SITE.tagline },
  { title: "Services", path: "/services", kind: "Page", summary: "Every service line: SEO, AEO, GEO, digital marketing, websites, online stores, mobile apps, custom software, AI automation and IT consulting.", text: pricingSummary() },
  { title: "Work — case studies", path: "/work", kind: "Page", summary: "Case studies including Cricket Nepal, nationwide LMS platforms, and AI automation workflows.", text: "portfolio projects results clients" },
  { title: "About Arjun Basnet", path: "/about", kind: "Page", summary: "Background, timeline, awards and credentials.", text: `${SITE.awards.join(" ")} Makura Creations B.Sc. CSIT Tribhuvan University` },
  { title: "Research", path: "/research", kind: "Page", summary: "Peer-reviewed publication in computer vision.", text: "research paper publication computer vision" },
  { title: "Contact and booking", path: "/contact", kind: "Page", summary: `Enquiries, WhatsApp ${SITE.phone}, email ${SITE.email}, or book a call on the calendar.`, text: "contact book appointment call meeting consultation enquiry quote price" },
  { title: "Blog", path: "/blog", kind: "Page", summary: "Writing on SEO, AI automation, AI training and digital problem solving.", text: "articles posts guides" },
  { title: RULES_META.title, path: RULES_ROUTE, kind: "Page", summary: RULES_META.description, text: RULE_GROUPS.flatMap((g) => g.items.map((i) => `${i.label}. ${i.detail}`)).join(" ") },
  { title: "Products", path: "/products", kind: "Page", summary: "Free, single-purpose software built by Arjun Basnet.", text: "apps tools software free" },
];

function buildIndex(): Doc[] {
  const services: Doc[] = SERVICES.map((s) => ({
    title: s.name,
    path: `/services/${s.slug}`,
    kind: "Service",
    summary: `${s.tagline} ${serviceStartingFrom(s)}.`,
    text: [s.metaDescription, s.heading, s.primaryAnswer.answer, ...s.answers.map((a) => `${a.question} ${a.answer}`), ...s.faqs.map((f) => `${f.question} ${f.answer}`), ...s.keywords, ...s.deliverables].join(" "),
  }));
  const training: Doc = {
    title: AI_TRAINER_META.title,
    path: AI_TRAINER_ROUTE,
    kind: "Service",
    summary: AI_TRAINER_META.description,
    text: [AI_TRAINER_PRIMARY_ANSWER.answer, ...AI_TRAINER_FAQS.map((f) => `${f.question} ${f.answer}`)].join(" "),
  };
  const posts: Doc[] = getAllPostMeta().map((p) => ({
    title: p.title,
    path: `/blog/${p.slug}`,
    kind: "Article",
    summary: p.description,
    text: [...(p.keyTakeaways ?? []), ...(p.tags ?? []), ...(p.keywords ?? [])].join(" "),
  }));
  const products: Doc[] = PRODUCTS.map((p) => ({
    title: p.name,
    path: p.href,
    kind: "Product",
    summary: `${p.tagline} ${p.price}. ${p.platform}.`,
    text: p.description,
  }));
  const faqs: Doc[] = FAQS.map((f) => ({ title: f.question, path: `/faq#${f.id}`, kind: "FAQ", summary: f.answer, text: "" }));
  return [...services, training, ...PAGES, ...posts, ...products, ...faqs];
}

let INDEX: Doc[] | null = null;

const STOP = new Set(["a", "an", "the", "and", "or", "of", "to", "in", "on", "for", "with", "is", "are", "do", "does", "how", "what", "who", "can", "i", "you", "me", "my", "your", "about", "it", "be", "this", "that"]);
const terms = (q: string) =>
  q.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 1 && !STOP.has(w));

function count(hay: string, term: string) {
  let n = 0;
  for (let i = hay.indexOf(term); i !== -1; i = hay.indexOf(term, i + term.length)) n++;
  return n;
}

export type SearchHit = { title: string; url: string; kind: string; summary: string; score: number };

export function searchSite(query: string, limit = 8): SearchHit[] {
  INDEX ??= buildIndex();
  const ts = terms(query);
  if (!ts.length) return [];
  const phrase = query.toLowerCase().trim();
  return INDEX.map((d) => {
    const title = d.title.toLowerCase();
    const summary = d.summary.toLowerCase();
    const text = d.text.toLowerCase();
    let score = 0;
    let matched = 0;
    for (const t of ts) {
      const s = count(title, t) * 6 + count(summary, t) * 3 + Math.min(count(text, t), 5);
      if (s) matched++;
      score += s;
    }
    score *= matched / ts.length; // documents that match every term rank first
    if (phrase.length > 3 && (title.includes(phrase) || summary.includes(phrase))) score += 10;
    return { title: d.title, url: absoluteUrl(d.path), kind: d.kind, summary: d.summary, score };
  })
    .filter((h) => h.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export function searchMarkdown(query: string): string {
  const hits = searchSite(query);
  const host = SITE.url.replace(/^https?:\/\//, "");
  const lines = [`# Search results for: "${query.replace(/"/g, "'")}"`, ""];
  if (!hits.length) {
    lines.push(`No pages on ${host} matched. Try other keywords, or read ${absoluteUrl("/llms.txt")} for an overview of the whole site.`);
  } else {
    lines.push(`${hits.length} result${hits.length === 1 ? "" : "s"} from ${host}. Request any URL with \`Accept: text/markdown\` to read it as Markdown.`, "");
    hits.forEach((h, i) => lines.push(`## ${i + 1}. [${h.title}](${h.url})`, "", `${h.kind}. ${h.summary}`, ""));
  }
  lines.push("", `To book a consultation: ${SITE.calendarUrl}, or the request_appointment tool on the MCP server at ${absoluteUrl("/mcp")}.`);
  return lines.join("\n");
}
