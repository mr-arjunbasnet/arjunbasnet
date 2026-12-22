import type { Faq } from "../types.ts";

/**
 * The llms.txt generator.
 *
 * Format follows the llms.txt proposal v2.1 (llmstxt.org, modified
 * 2026-11-28), read at source on 2026-12-22: an H1 (the only required part),
 * a blockquote summary, an optional `Base URL:` line, free details (H3 and
 * deeper allowed), then H2 sections, each with an optional summary and a list
 * of `- [name](url): notes`. v2.1 dropped the special meaning of a section
 * called "Optional", so the tool treats every section the same. llms-full.txt
 * is not part of the proposal, so the tool does not generate one.
 */
export const LLMS_TOOL_ROUTE = "/llms-txt-generator";
export const LLMS_TOOL_CHECKED_ON = "2026-12-22";

export const LLMS_TOOL_META = {
  title: "llms.txt Generator: Build an llms.txt File for Your Site",
  description:
    "Free llms.txt generator. Fill in your site's name, summary and key pages, and download an llms.txt file in the format of the llmstxt.org proposal. No sign-up.",
  keywords: ["llms.txt generator", "llms.txt file generator", "llms.txt example", "what is llms.txt", "llms.txt format"],
};

export const LLMS_TOOL_SOURCES = [
  { label: "The /llms.txt file, v2.1", publisher: "llmstxt.org (Jeremy Howard, Answer.AI)", url: "https://llmstxt.org/" },
  { label: "Changes to the proposal, v2 and v2.1", publisher: "llmstxt.org", url: "https://llmstxt.org/changes.html" },
  { label: "Search Central documentation updates, 15 June 2026", publisher: "Google", url: "https://developers.google.com/search/updates" },
  { label: "llms.txt audit", publisher: "Chrome for Developers, Lighthouse", url: "https://developer.chrome.com/docs/lighthouse/agentic-browsing/llms-txt" },
];

/** Rendered on the page and as FAQPage schema, from the same objects. */
export const LLMS_TXT_FAQS: Faq[] = [
  {
    id: "llms-what-is",
    question: "What is an llms.txt file?",
    answer:
      "An llms.txt file is a short Markdown file at the root of a website that tells AI assistants and agents what the site is about and which pages matter. Jeremy Howard of Answer.AI proposed it in September 2024. It has a title, a one-paragraph summary, and lists of links with a note on each. You can read mine at arjun-basnet.com.np/llms.txt.",
  },
  {
    id: "llms-does-it-help",
    question: "Will an llms.txt file get my site into ChatGPT or Google's AI answers?",
    answer:
      "Not on its own, and anyone who promises that is guessing. Google said in June 2026 that llms.txt is not needed for Google Search and does not change rankings. Coding agents and some assistants read the file when they visit a site, and Chrome's Lighthouse now checks for one. It is cheap to add, but crawl access, clear pages and structured data matter more.",
  },
  {
    id: "llms-where-upload",
    question: "Where do I put the file once it is made?",
    answer:
      "Upload it to the root of your site, so it opens at yourdomain.com/llms.txt, the same place as robots.txt. On WordPress that usually means the hosting file manager or an SEO plugin that supports it. Open the address in a browser afterwards to check it loads as plain text, not as a page with your theme around it.",
  },
  {
    id: "llms-what-to-list",
    question: "Which pages should I list in llms.txt?",
    answer:
      "List the pages an assistant would need to answer a question about you correctly: what you sell, prices if you publish them, how to contact you, your policies, and your best guides. Leave out tag pages, login pages and anything thin. Twenty good links with a clear note each are more useful than every page on the site.",
  },
];
