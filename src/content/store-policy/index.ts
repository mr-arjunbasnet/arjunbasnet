import type { Faq } from "../types.ts";

/**
 * The store privacy and return policy generator.
 *
 * Every legal statement here and in the generated text comes from
 * src/content/ecommerce-rules/index.ts (written from the official Nepali texts
 * on 2026-12-20, section refs included) or from the Privacy Act, 2075 as
 * published by the Law Commission. Section numbers for the Privacy Act differ
 * between commentaries, so the page cites the Act without one.
 *
 * If the Act or Directive is amended, update ecommerce-rules first, then the
 * clauses in StorePolicyGenerator.tsx that repeat its figures (seven-day
 * refund, 15-day complaint decision, five-year records, 48-hour updates).
 */
export const STORE_POLICY_ROUTE = "/store-policy-generator";
export const STORE_POLICY_CHECKED_ON = "2026-12-22";

export const STORE_POLICY_META = {
  title: "Privacy and Return Policy Generator for Online Stores in Nepal",
  description:
    "Free generator for the privacy policy and return policy an online store in Nepal needs for its e-commerce listing, based on the e-commerce Act 2081. No sign-up.",
  keywords: [
    "privacy policy generator Nepal",
    "return policy generator",
    "return and refund policy template",
    "ecommerce privacy policy Nepal",
    "return policy in Nepal",
    "refund policy online store Nepal",
  ],
};

export const STORE_POLICY_SOURCES = [
  {
    label: "Electronic Commerce Act, 2081 (Nepali)",
    publisher: "Department of Commerce, Supplies and Consumer Protection",
    url: "https://doc.gov.np/content/4/electric-business--e-forever--act-2081/",
  },
  {
    label: "Electronic Commerce Directive, 2082 (Nepali)",
    publisher: "Ministry of Industry, Commerce and Supplies",
    url: "https://moics.gov.np/content/13547/electronic-business--e-commerce--directory--2082/",
  },
  {
    label: "The Privacy Act, 2075",
    publisher: "Nepal Law Commission",
    url: "https://lawcommission.gov.np/content/12261/the-privacy-act-2075/",
  },
];

/** What the law asks for, shown beside the form so the drafts can be checked. */
export const STORE_POLICY_RULES = [
  { text: "A privacy policy and a return policy are among the documents needed to list with the Department.", ref: "Directive 4(3)" },
  { text: "Cancellation and return terms must be shown before purchase, in language ordinary people understand.", ref: "Act s.6" },
  { text: "Goods that do not match their description can be returned unused and undamaged. If the buyer refuses a replacement, the full amount including tax is repaid within seven days.", ref: "Act s.10; Directive 9(3)" },
  { text: "Personal details stay confidential, and customers must be able to correct them and switch off what identifies them.", ref: "Act s.12" },
  { text: "Passwords, phone numbers, addresses, dates of birth and other identifying details are stored encrypted.", ref: "Directive 8(1)" },
  { text: "Complaints are acknowledged at once and decided with reasons within 15 days.", ref: "Act s.33; Directive 12" },
  { text: "Transactions, invoices and complaints are kept for at least five years.", ref: "Directive 14" },
  { text: "Personal information is collected only with the person's consent and after telling them the purpose.", ref: "Privacy Act, 2075" },
];

/** Rendered on the page and as FAQPage schema, from the same objects. */
export const STORE_POLICY_FAQS: Faq[] = [
  {
    id: "store-policy-required",
    question: "Does an online store in Nepal need a privacy policy and a return policy?",
    answer:
      "Yes. The 2082 e-commerce Directive lists a privacy policy and a return policy among the documents you need to list your business with the Department of Commerce, Supplies and Consumer Protection. The Act also asks every store to show its cancellation and return terms before a customer pays, in plain language.",
  },
  {
    id: "store-policy-no-returns",
    question: "Can my store refuse all returns?",
    answer:
      "Not for goods that do not match what you described. Section 10 of the Act lets the buyer return them unused and undamaged, and you must refund the full amount, tax included, within seven days if they refuse a replacement. You can set your own terms for change-of-mind returns, as long as you state them clearly before the sale.",
  },
  {
    id: "store-policy-legal-advice",
    question: "Is a generated policy enough on its own?",
    answer:
      "It is a solid first draft written from the official texts, not legal advice. Read it against how your store really works, because a policy that promises something you do not do is worse than none. If you sell medicine, food or other licensed goods, or run a marketplace for other sellers, ask a lawyer to check it.",
  },
  {
    id: "store-policy-language",
    question: "Should the policies be in Nepali or English?",
    answer:
      "Use the language your customers read first. The Act asks for terms that ordinary people understand, so a store selling mostly inside Nepal is better served by a Nepali version, with English alongside if you also sell to visitors. Translate the generated draft carefully rather than through a machine alone.",
  },
];
