import type { Faq } from "../types.ts";
import { SERVICE_PRICES, formatNpr } from "../site.ts";

/**
 * The website and app cost calculator.
 *
 * Every number the calculator shows lives in this file. The starting prices
 * and the per-gateway price come from SERVICE_PRICES (set by the owner on
 * 2026-12-20). The add-on ranges below were drafted on 2026-12-22 and agreed
 * with the owner before publishing; change them here and nowhere else.
 *
 * Custom software deliberately gets no band. The custom software price guide
 * says so ("a band without the drivers behind it is a number that will be
 * wrong for you"), so that option shows the floor and the drivers only.
 */
export const CALC_ROUTE = "/website-cost-calculator";
export const CALC_CHECKED_ON = "2026-12-22";

export const CALC_META = {
  title: "Website and App Cost Calculator for Nepal",
  description:
    "Free cost calculator for a website, online store or mobile app in Nepal. Answer a few questions and see a price range in NPR and USD. No sign-up.",
  keywords: [
    "website cost calculator",
    "website price in Nepal",
    "app development cost calculator",
    "ecommerce website cost calculator",
    "mobile app cost calculator",
    "how much does a website cost in Nepal",
  ],
};

/** About NPR 148 to the dollar, rounded up to the next 50, as in SERVICE_PRICES. */
export const NPR_PER_USD = 148;
export const toUsd = (npr: number) => Math.ceil(npr / NPR_PER_USD / 50) * 50;

export type ProjectKind = "website" | "onlineStore" | "mobileApp" | "customSoftware";

/** NPR, low and high. */
export type Range = readonly [number, number];

export interface CalcOption {
  id: string;
  label: string;
  /** Added to the estimate. Omit for "included". */
  add?: Range;
  /** Shown in the result as work that is quoted separately, not added. */
  quotedSeparately?: string;
}

export interface CalcQuestion {
  id: string;
  label: string;
  help?: string;
  /** single: radio buttons. multi: checkboxes. count: a number of payment gateways. */
  type: "single" | "multi" | "count";
  options?: CalcOption[];
  /** For `count`: how many are already in the starting price. */
  included?: number;
  max?: number;
}

export interface Project {
  kind: ProjectKind;
  label: string;
  short: string;
  base: { npr: number; usd: number };
  serviceSlug: string;
  covers: string[];
  questions: CalcQuestion[];
  /** Running costs, each from a published source on the cost guides. */
  running: string[];
  /** Custom software: no range, only the floor and the drivers. */
  noRange?: boolean;
}

const gateways = (included: number): CalcQuestion => ({
  id: "gateways",
  label: "How many payment methods online?",
  help:
    included > 0
      ? "eSewa, Khalti, Fonepay or a bank card gateway. The first one is in the starting price."
      : "eSewa, Khalti, Fonepay or a bank card gateway. Choose 0 if customers pay offline.",
  type: "count",
  included,
  max: 4,
});

const languages: CalcQuestion = {
  id: "languages",
  label: "Which languages?",
  type: "single",
  options: [
    { id: "one", label: "One language" },
    { id: "two", label: "Two, such as English and Nepali", add: [20000, 35000] },
    { id: "more", label: "Three or more", add: [40000, 70000] },
  ],
};

export const PROJECTS: Project[] = [
  {
    kind: "website",
    label: "Business website",
    short: "Website",
    base: SERVICE_PRICES.website,
    serviceSlug: "web-development",
    covers: [
      "Up to about 8 pages, designed for phones first",
      "A fast build, set up for Google search",
      "A contact form and enquiry tracking",
      "Hosting set up in your own account",
    ],
    questions: [
      {
        id: "pages",
        label: "How many pages?",
        type: "single",
        options: [
          { id: "small", label: "Up to 8" },
          { id: "medium", label: "9 to 20", add: [20000, 40000] },
          { id: "large", label: "21 to 50", add: [40000, 80000] },
        ],
      },
      languages,
      {
        id: "features",
        label: "Anything else the site should do?",
        type: "multi",
        options: [
          { id: "blog", label: "A blog or news section your staff update", add: [15000, 25000] },
          { id: "listings", label: "Listings people can search and filter, such as trips, rooms or courses", add: [25000, 50000] },
          { id: "booking", label: "Online booking or appointments", add: [40000, 80000] },
          { id: "members", label: "A login area for members or customers", add: [60000, 120000] },
        ],
      },
      gateways(0),
      {
        id: "existing",
        label: "Is this replacing a website?",
        type: "single",
        options: [
          { id: "new", label: "No, it is new" },
          { id: "replace", label: "Yes, and it gets visits from Google that I want to keep", add: [15000, 30000] },
        ],
      },
      {
        id: "content",
        label: "Who writes the pages?",
        type: "single",
        options: [
          { id: "client", label: "I will supply the text and photos" },
          { id: "help", label: "I need help writing them", quotedSeparately: "Writing the pages" },
        ],
      },
    ],
    running: [
      ".com.np domain: free with a company registration or citizenship",
      "Hosting: about NPR 3,000 to 8,000 a year shared, NPR 15,000 to 40,000 cloud",
    ],
  },
  {
    kind: "onlineStore",
    label: "Online store",
    short: "Store",
    base: SERVICE_PRICES.onlineStore,
    serviceSlug: "ecommerce-development",
    covers: [
      "A storefront designed for phones, with categories and search",
      "One Nepali payment gateway, plus cash on delivery",
      "Simple delivery charges and order emails with an invoice",
      "The business details, return terms and complaint form the law asks for",
    ],
    questions: [
      {
        id: "products",
        label: "How many products, counting each size and colour?",
        help: "40 items in six sizes and five colours is 1,200 combinations.",
        type: "single",
        options: [
          { id: "small", label: "Up to 200" },
          { id: "medium", label: "200 to 1,000", add: [20000, 40000] },
          { id: "large", label: "More than 1,000", add: [50000, 100000] },
        ],
      },
      gateways(1),
      {
        id: "delivery",
        label: "How is delivery charged?",
        type: "single",
        options: [
          { id: "flat", label: "A flat rate, or one inside and one outside the Valley" },
          { id: "rules", label: "By district or weight", add: [30000, 60000] },
          { id: "courier", label: "Through a courier, with live tracking", add: [50000, 100000] },
        ],
      },
      {
        id: "stock",
        label: "Do you also sell from a shop?",
        type: "single",
        options: [
          { id: "online", label: "No, or stock is counted separately" },
          { id: "linked", label: "Yes, and the stock count should match the shop's billing system", add: [80000, 200000] },
        ],
      },
      languages,
      {
        id: "data",
        label: "Who prepares the product photos and details?",
        type: "single",
        options: [
          { id: "client", label: "I will fill in the product spreadsheet" },
          { id: "help", label: "I need someone to do it", quotedSeparately: "Product photos and details" },
        ],
      },
    ],
    running: [
      "Cloud hosting: about NPR 15,000 to 40,000 a year",
      "Payment provider fees: set by each provider, ask them in writing",
    ],
  },
  {
    kind: "mobileApp",
    label: "Mobile app",
    short: "App",
    base: SERVICE_PRICES.mobileApp,
    serviceSlug: "mobile-app-development",
    covers: [
      "One app for Android and iOS from one codebase",
      "One type of user, with a login if needed",
      "A handful of screens around one main task",
      "A web page where staff manage content, and release to both stores",
    ],
    questions: [
      {
        id: "users",
        label: "How many types of user?",
        help: "A booking app with customers, staff and a manager has three.",
        type: "single",
        options: [
          { id: "one", label: "One" },
          { id: "two", label: "Two", add: [80000, 150000] },
          { id: "three", label: "Three or more", add: [150000, 300000] },
        ],
      },
      {
        id: "features",
        label: "Anything else the app should do?",
        type: "multi",
        options: [
          { id: "push", label: "Notifications on the phone", add: [15000, 30000] },
          { id: "offline", label: "Work without signal and sync later", add: [100000, 250000] },
          { id: "live", label: "Live maps, tracking or chat", add: [100000, 250000] },
          { id: "connect", label: "Connect to software you already use", add: [50000, 150000] },
        ],
      },
      gateways(0),
    ],
    running: [
      "Apple Developer Program: 99 US dollars a year",
      "Google Play developer account: 25 US dollars, once",
      "Maintenance: keep 15 to 20 percent of the build cost a year",
    ],
  },
  {
    kind: "customSoftware",
    label: "Custom software",
    short: "Software",
    base: SERVICE_PRICES.customSoftware,
    serviceSlug: "custom-software-development",
    noRange: true,
    covers: [
      "A small, single-purpose internal system",
      "One or two types of user",
      "No connections to other systems, no old data to move",
    ],
    questions: [
      {
        id: "drivers",
        label: "Which of these apply?",
        help: "These five things decide the price of custom software. Each one you tick adds to it.",
        type: "multi",
        options: [
          { id: "roles", label: "Three or more types of user" },
          { id: "integrations", label: "Connections to other systems, such as accounting, SMS or email" },
          { id: "migration", label: "Old records to move from spreadsheets or another system" },
          { id: "offline", label: "People using it where there is no signal" },
          { id: "support", label: "Ongoing support after launch" },
        ],
      },
    ],
    running: ["Hosting and support: agreed before launch, because a retainer costs less than an emergency"],
  },
];

export const CALC_SOURCES = [
  { label: "How much a website costs in Nepal", href: "/blog/website-cost-nepal" },
  { label: "How much an online store costs in Nepal", href: "/blog/ecommerce-website-cost-nepal" },
  { label: "How much a mobile app costs in Nepal", href: "/blog/mobile-app-cost-nepal" },
  { label: "What custom software costs in Nepal", href: "/blog/custom-software-cost-nepal" },
];

/** Rendered on the page and as FAQPage schema, from the same objects. */
export const CALC_FAQS: Faq[] = [
  {
    id: "calc-how-accurate",
    question: "How accurate is the estimate?",
    answer:
      `The starting prices are my real ones, and each payment gateway adds ${formatNpr(SERVICE_PRICES.paymentIntegration.npr)}. The other ranges are my own estimates for that kind of work, so treat the result as a budget to plan with, not a quote. A written quote follows once I have seen what you need, and it can come in below the range as well as above it.`,
  },
  {
    id: "calc-why-higher",
    question: "Why is this higher than other prices in Nepal?",
    answer:
      "Published 2026 guides put a basic 3 to 5 page site at about NPR 20,000 to 55,000. Those prices usually buy a template with little set-up for search or speed. If a simple page with your address and phone number is all you need, a template site is the sensible choice, and I will tell you so.",
  },
  {
    id: "calc-vat",
    question: "Does the estimate include VAT and yearly costs?",
    answer:
      "No. The estimate is the build only. Hosting, domains, app store fees and maintenance are listed under the result as yearly costs, because they are paid to other companies or each year. Ask any developer you compare whether their price includes VAT, so you compare the same thing.",
  },
  {
    id: "calc-custom-software",
    question: "Why is there no price range for custom software?",
    answer:
      `Because a range without the details behind it would be wrong for most people who read it. Custom software starts from ${formatNpr(SERVICE_PRICES.customSoftware.npr)} for a small tool. Above that, the price depends on the number of user types, connections to other systems, old data to move, offline use and support. The calculator shows which of those apply to you.`,
  },
];
