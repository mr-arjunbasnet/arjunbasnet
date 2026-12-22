import type { Faq } from "../types.ts";

/**
 * The FAQ schema generator.
 *
 * Facts read at source on 2026-12-22 (developers.google.com/search/updates):
 * Google restricted FAQ rich results to well-known government and health
 * sites in August 2023, deprecated the feature on 8 May 2026 (no longer shown
 * from 7 May 2026) and removed its documentation in June 2026. FAQPage remains
 * a schema.org type. No AI assistant has documented that it reads FAQPage, so
 * the page claims no more than that the markup states questions and answers
 * in a form machines can parse.
 */
export const FAQ_TOOL_ROUTE = "/faq-schema-generator";
export const FAQ_TOOL_CHECKED_ON = "2026-12-22";

export const FAQ_TOOL_META = {
  title: "FAQ Schema Generator: FAQPage JSON-LD Markup",
  description:
    "Free FAQ schema generator. Type your questions and answers and copy clean FAQPage JSON-LD to paste into any page, with checks for common mistakes. No sign-up.",
  keywords: ["faq schema generator", "faq schema markup generator", "faq schema json ld", "FAQPage schema", "faq structured data"],
};

export const FAQ_TOOL_SOURCES = [
  { label: "FAQPage type", publisher: "schema.org", url: "https://schema.org/FAQPage" },
  { label: "Changes to HowTo and FAQ rich results, August 2023", publisher: "Google Search Central Blog", url: "https://developers.google.com/search/blog/2023/08/howto-faq-changes" },
  { label: "Search Central documentation updates, May and June 2026", publisher: "Google", url: "https://developers.google.com/search/updates" },
  { label: "Schema Markup Validator", publisher: "schema.org", url: "https://validator.schema.org/" },
];

/** Rendered on the page and as FAQPage schema, from the same objects. */
export const FAQ_SCHEMA_FAQS: Faq[] = [
  {
    id: "faq-schema-google",
    question: "Does FAQ schema still show extra results in Google?",
    answer:
      "No. Google limited FAQ rich results to well-known government and health sites in August 2023, and stopped showing them altogether from 7 May 2026. Adding FAQ schema will not put expandable questions under your listing. I still add it to my own pages, because it states each question and answer in a form any machine can read without guessing.",
  },
  {
    id: "faq-schema-worth-it",
    question: "Is FAQ schema worth adding in 2026?",
    answer:
      "It is worth adding when the page already answers real questions in visible text. It costs a few minutes and does no harm. It is not worth writing questions just to fill the markup. No AI assistant has said it reads FAQ schema, so the value comes from the answers themselves being clear, complete and on the page.",
  },
  {
    id: "faq-schema-visible",
    question: "Do the answers have to be visible on the page?",
    answer:
      "Yes. Every question and answer in the markup should also be readable on the page, word for word or very close. Markup that says something the page does not is the pattern search engines treat as spam. On my own site the visible answers and the schema are generated from the same text, so they cannot drift apart.",
  },
  {
    id: "faq-schema-where-paste",
    question: "Where do I paste the code?",
    answer:
      "Paste the whole script block into the page that shows those questions, either in the head or anywhere in the body. On WordPress, use a custom HTML block on that page or a header-code plugin. Then check it at validator.schema.org. Use one FAQ block per page, and do not repeat the same questions on several pages.",
  },
];
