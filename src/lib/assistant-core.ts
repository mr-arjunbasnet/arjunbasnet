import { SITE, pricingSummary } from "@/content/site";
import { SERVICES, SERVICE_COUNT } from "@/content/services/index";
import { PRODUCTS } from "@/content/products/index";
import { AI_TRAINER_PRIMARY_ANSWER } from "@/content/ai-trainer/index";

/*
 * The site assistant's answering logic, shared by /api/assistant (the chat
 * bubble) and the A2A agent at /a2a (src/lib/agents/a2a.ts). Moved out of the
 * route unchanged on 2026-12-14 so both surfaces give the same answers.
 */
export type Msg = { role: "user" | "assistant"; text: string };

function knowledge(): string {
  const services = SERVICES.map((s) => `- ${s.name} (${SITE.url}/services/${s.slug}): ${s.tagline} ${s.primaryAnswer.answer}`).join("\n");
  const products = PRODUCTS.map((p) => `- ${p.name} (${SITE.url}${p.href}): ${p.tagline} ${p.description} ${p.platform}. ${p.price}.`).join("\n");
  return [
    `You are the assistant on ${SITE.url}, the site of ${SITE.name}, ${SITE.jobTitle} in ${SITE.address.locality}, Nepal.`,
    `Voice: practical, direct, human — plain words, honest limits, specific outcomes. Never hype. Never say "AI-powered" about Arjun. If unsure or asked something outside this material, say so and offer WhatsApp or the contact page.`,
    `Answer in at most 90 words. Use markdown links only of the form [label](/path) to pages on this site.`,
    `Pricing: ${pricingSummary()}; every quote follows a short conversation. Contact: WhatsApp ${SITE.phone}, email ${SITE.email}, book a call ${SITE.calendarUrl}, contact page /contact. ${SITE.timezone}; typically replies within 24 hours.`,
    `SERVICES:\n${services}`,
    `AI TRAINING (/ai-trainer-nepal): ${AI_TRAINER_PRIMARY_ANSWER.answer}`,
    `PRODUCTS:\n${products}`,
  ].join("\n\n");
}

/* Concierge — used when no model key is configured. Points, never invents. */
const SKIP = new Set(["nepal", "kathmandu", "services", "service", "company", "agency", "consultant", "developer", "development", "get", "for", "and", "the", "txt", "llms"]);
const ALIASES: Record<string, string[]> = {
  "seo-services": ["seo", "rank", "google search", "search engine"],
  "answer-engine-optimization": ["aeo", "answer engine", "featured snippet", "ai overview", "people also ask"],
  "generative-engine-optimization": ["geo", "generative engine", "chatgpt", "perplexity", "gemini", "cited by ai", "llms.txt"],
  "digital-marketing": ["marketing", "facebook ads", "meta ads", "social media", "google ads", "campaign"],
  "ecommerce-development": ["e-commerce", "ecommerce", "online store", "online shop", "sell online", "shopify", "woocommerce"],
  "payment-gateway-integration": ["esewa", "khalti", "fonepay", "connectips", "payment", "checkout"],
  "web-development": ["website", "web dev", "web design", "landing page", "next.js", "wordpress"],
  "mobile-app-development": ["mobile", "android", "ios", "iphone", "app dev", "an app", "react native", "flutter"],
  "custom-software-development": ["custom software", "software", "erp", "crm", "portal", "dashboard", "saas", "system"],
  "ai-automation": ["automat", "ai agent", "chatbot", "workflow", "quotation", "quoting", "n8n", "zapier"],
  "it-consulting": ["consult", "advis", "strategy", "digital transformation", "vendor", "which tool", "should i build"],
};

function concierge(q: string): string {
  const t = q.toLowerCase();
  // Order: explicit intents (price, contact, products, training) → service
  // routing → location → greeting → fallback.
  const esc = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const has = (w: string) => new RegExp(`\\b${esc(w)}`, "i").test(t);
  // Service routing: hand-written aliases per slug first (natural phrasing),
  // then whole-word tokens from the SEO keywords minus place names. Never a
  // bare two-letter word — the "it" of "IT consulting" once matched "with".
  const hit = SERVICES.find((s) => (ALIASES[s.slug] ?? []).some(has)) ??
    SERVICES.find((s) => s.keywords.flatMap((k) => k.toLowerCase().split(/\W+/)).some((w) => w.length >= 3 && !SKIP.has(w) && has(w)));
  if (/price|cost|charge|rate|budget|how much/.test(t)) return `${pricingSummary()} — and every quote follows a short conversation about the actual problem. The fastest way to a number is [WhatsApp](/contact) or [booking a call](/contact).`;
  if (/whatsapp|call|talk|speak|contact|email|reach|human|arjun/.test(t)) return `Easiest is WhatsApp — Arjun usually replies within minutes — or [book a call](/contact). Email works too: ${SITE.email}. Everything is on the [contact page](/contact).`;
  if (/clipstack|clipboard/.test(t)) return `ClipStack is a free clipboard-history app for macOS 14+: everything you copy, searchable and pasted back with ⌘⇧V, and it never leaves your Mac. [Get ClipStack](/product/clipstack).`;
  if (/melos|record|voice/.test(t) && !/orb/.test(t)) return `Melos Studio is a free browser recording studio — record your voice and watch it drawn live. Nothing is uploaded. [Open Melos](/product/melos).`;
  if (/train|workshop|seminar|course|learn|teach|student/.test(t)) return `Arjun runs AI training in Nepal — seminars, workshops and programmes for students, teams and institutions, in person or online. [AI training](/ai-trainer-nepal), or [get in touch](/contact) to scope a session.`;
  if (/automat|n8n|workflow|zapier/.test(t)) return `AI automation replaces repetitive work — quoting, reporting, document processing — with workflows built on n8n and Claude. Typical result: a ten-hour weekly cycle down to about two. [AI automation](/services/ai-automation).`;
  if (hit) return `${hit.name}: ${hit.tagline} ${hit.answers[0].answer.split(". ").slice(0, 2).join(". ")}. Read more at /services/${hit.slug} or ask Arjun directly on [WhatsApp](/contact).`;
  if (/where|based|located|location|office|country|city|australia|remote/.test(t)) return `Arjun is based in Kathmandu, Nepal and works remotely with clients in Nepal, Australia and beyond — most projects run entirely over WhatsApp, calls and shared docs. Details on the [about page](/about).`;
  if (/hello|\bhi\b|hey|help|what do you|what can you/.test(t)) return `I can point you to the right place: ${SERVICE_COUNT} services (SEO, AEO, GEO, digital marketing, websites, online stores, mobile, custom software, payment gateways, AI automation, consulting), AI training, and two free products. What's the problem you're trying to solve?`;
  return `I'm a simple guide here — for anything specific, Arjun answers fast on WhatsApp. Meanwhile: [services](/services), [AI training](/ai-trainer-nepal), [products](/products), or [contact](/contact).`;
}

async function claude(messages: Msg[]): Promise<string | null> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return null;
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({
      model: process.env.ASSISTANT_MODEL || "claude-sonnet-5",
      max_tokens: 400,
      system: knowledge(),
      messages: messages.map((m) => ({ role: m.role, content: m.text })),
    }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) { console.error("assistant: model call failed", res.status); return null; }
  const data = await res.json();
  const text = Array.isArray(data.content) ? data.content.filter((c: { type: string }) => c.type === "text").map((c: { text: string }) => c.text).join("\n") : "";
  return text.trim() || null;
}


/** Claude when ANTHROPIC_API_KEY is set, otherwise the rules-based concierge. */
export async function answer(messages: Msg[]): Promise<{ reply: string; source: "claude" | "concierge" }> {
  const last = [...messages].reverse().find((m) => m.role === "user");
  const modelReply = await claude(messages).catch((e) => { console.error("assistant:", e); return null; });
  return { reply: modelReply ?? concierge(last?.text ?? ""), source: modelReply ? "claude" : "concierge" };
}
