import type { Faq } from "../types.ts";

/**
 * The AI search readiness checker. The checks themselves are in
 * src/lib/tools/ai-check.ts; this file holds the page's words.
 */
export const AI_CHECK_ROUTE = "/ai-search-checker";
export const AI_CHECK_CHECKED_ON = "2026-12-22";
export const AI_CHECK_API = "/api/tools/ai-check";

export const AI_CHECK_META = {
  title: "AI Search Readiness Checker: Can ChatGPT Read Your Site?",
  description:
    "Free check of whether ChatGPT, Claude, Perplexity and Google's AI can reach and read your website: robots.txt, noindex, structured data, sitemap and more.",
  keywords: [
    "AI visibility checker",
    "is my website AI ready",
    "AI search readiness check",
    "robots.txt AI crawler checker",
    "can ChatGPT see my website",
    "GPTBot ClaudeBot checker",
  ],
};

export const AI_CHECK_SOURCES = [
  { label: "Does Anthropic crawl data from the web? (ClaudeBot, Claude-SearchBot, Claude-User)", publisher: "Anthropic", url: "https://support.claude.com/en/articles/8896518" },
  { label: "Overview of OpenAI crawlers", publisher: "OpenAI", url: "https://platform.openai.com/docs/bots" },
  { label: "Overview of the Google-Extended token", publisher: "Google", url: "https://developers.google.com/crawling/docs/google-extended" },
  { label: "The rise of the AI crawler", publisher: "Vercel and MERJ, December 2024", url: "https://vercel.com/blog/the-rise-of-the-ai-crawler" },
];

/** Rendered on the page and as FAQPage schema, from the same objects. */
export const AI_CHECK_FAQS: Faq[] = [
  {
    id: "ai-check-what-it-checks",
    question: "What does the AI search checker look at?",
    answer:
      "It fetches your home page, robots.txt, sitemap and llms.txt the way a crawler would, without running JavaScript. Then it reports whether the crawlers behind ChatGPT search, Claude, Perplexity, Bing and Google may read the page, whether the page asks not to be indexed, and whether its text, title, description and structured data are there for a machine to read.",
  },
  {
    id: "ai-check-training-vs-search",
    question: "Should I block AI crawlers?",
    answer:
      "Block training crawlers if you want, but not the search ones. GPTBot, ClaudeBot and Google-Extended collect pages for training, and blocking them is a fair business choice. OAI-SearchBot, Claude-SearchBot and PerplexityBot decide whether those assistants can find and cite you. Blocking them takes you out of their answers, which is rarely what a business wants.",
  },
  {
    id: "ai-check-javascript",
    question: "Why does it matter if my page needs JavaScript?",
    answer:
      "Because the main AI crawlers do not run it. Vercel and MERJ measured crawler traffic in December 2024 and found that the crawlers from OpenAI and Anthropic fetched JavaScript files but did not execute them. A page that builds its text in the browser can look empty to them, even if it looks complete to you.",
  },
  {
    id: "ai-check-how-common",
    question: "How many websites in Nepal pass these checks?",
    answer:
      "Very few. In my test of 100 Nepali business homepages in September 2026, only one passed all four basics: AI crawlers allowed, the business described in structured data, a meta description, and a fast first paint on a slow mobile connection. 58 had no structured data at all. Most of the fixes are small once someone knows they are needed.",
  },
];
