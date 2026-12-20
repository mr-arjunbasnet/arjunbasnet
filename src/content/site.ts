/**
 * The single source of truth for site-wide identity.
 *
 * Before this file, the canonical URL string was duplicated across eight
 * files (layout, sitemap, robots, and inline in every page's JSON-LD — thirteen
 * occurrences in work/page.tsx alone). Nothing outside this file should ever
 * write the domain literally.
 */

export const SITE = {
  /**
   * Canonical host: the apex, without `www.`
   *
   * This must match where the server actually serves the site. In production
   * `www.arjun-basnet.com.np` 301-redirects to the apex, so pointing canonical
   * tags, sitemap entries, and schema @ids at `www.` would declare a canonical
   * URL that immediately redirects — a mixed signal to search engines and a
   * sitemap where every entry is a redirect.
   *
   * If the redirect direction is ever reversed at the DNS/CDN layer, change it
   * here and everything else follows.
   */
  url: "https://arjun-basnet.com.np",

  name: "Arjun Basnet",
  brand: "Arjun Basnet — Digital & AI Consultant",
  jobTitle: "Digital & AI Consultant",
  tagline: "Digital marketing, AI automation, and software delivery for businesses in Nepal.",

  description:
    "Arjun Basnet is a digital and AI consultant in Kathmandu, Nepal, delivering SEO, AEO, GEO, AI automation, web and mobile development, and custom software. 100+ projects delivered, two-time ICC Digital Fan Engagement Award winner.",

  email: "mr.arjunbasnet@gmail.com",
  phone: "+977-9862694813",
  /** Digits only — wa.me rejects punctuation. */
  whatsapp: "9779862694813",
  /** Google Calendar appointment schedule. */
  calendarUrl: "https://calendar.app.google/cD1FCRqUCtA9nR4n6",

  /** GA4 measurement ID. Only src/lib/analytics.ts may consume this. */
  gaId: "G-QE8P00642W",
  /** Microsoft Clarity project ID (session recordings + heatmaps). Loaded once in the root layout. */
  clarityId: "yjicd0rv6f",

  locale: "en_US",
  inLanguage: "en",

  address: {
    locality: "Kathmandu",
    region: "Bagmati Province",
    country: "NP",
  },
  /** Kathmandu. Feeds LocalBusiness geo coordinates. */
  geo: { lat: 27.7172, lng: 85.324 },

  priceRange: "$$",
  currenciesAccepted: "NPR, USD",
  openingHours: "Mo-Fr 09:00-18:00",
  timezone: "Asia/Kathmandu (UTC+5:45)",

  /** Nepal-first, global secondary — mirrored into schema `areaServed`. */
  areaServed: [
    { type: "Country", name: "Nepal" },
    { type: "AdministrativeArea", name: "Bagmati Province" },
    { type: "City", name: "Kathmandu" },
    { type: "City", name: "Lalitpur" },
    { type: "City", name: "Bhaktapur" },
    { type: "City", name: "Pokhara" },
  ],

  sameAs: [
    "https://np.linkedin.com/in/mrarjunbasnet",
    "https://github.com/mr-arjunbasnet",
    "https://scholar.google.com/citations?user=UTzpgdYAAAAJ&hl=en",
    "https://www.researchgate.net/profile/Arjun-Basnet-11",
  ],

  employer: {
    name: "Makura Creations Pvt. Ltd.",
    url: "https://makuracreations.com",
  },

  alumniOf: [
    { name: "Tribhuvan University", url: "https://tu.edu.np" },
    { name: "Madan Bhandari Memorial College" },
  ],

  awards: [
    "ICC Digital Fan Engagement Award 2023",
    "ICC Digital Fan Engagement Award 2024",
    "Tribhuvan University 60% Merit Scholarship (2018)",
    "Best Table Topics Speaker — Lalitpur Toastmasters Club (3× recipient)",
  ],

  languages: ["English", "Nepali"],
} as const;

export interface Price {
  npr: number;
  usd: number;
}

/**
 * The default starting price: every service without an entry in SERVICE_PRICES.
 *
 * Every engagement is still scoped and quoted individually; a starting price
 * sets the expectation of where pricing begins so enquiries arrive
 * pre-qualified.
 */
export const STARTING_PRICE: Price = { npr: 49999, usd: 499 };

/**
 * Starting prices for build work, set by the owner on 2026-12-20. They replace
 * the single global floor for these lines only.
 *
 * USD is the rupee figure at about NPR 148 to the dollar (2026-12-20), rounded
 * up to a clean number. Prices appear nowhere else as literals except
 * blog/posts/custom-software-cost-nepal.md, which is markdown.
 */
export const SERVICE_PRICES = {
  website: { npr: 100000, usd: 700 },
  onlineStore: { npr: 150000, usd: 1050 },
  mobileApp: { npr: 200000, usd: 1400 },
  customSoftware: { npr: 100000, usd: 700 },
  /** An add-on to a site or app, not a service line of its own. */
  paymentIntegration: { npr: 25000, usd: 175 },
} as const satisfies Record<string, Price>;

/** "NPR 49,999" */
export const formatNpr = (n: number = STARTING_PRICE.npr) =>
  `NPR ${n.toLocaleString("en-US")}`;

/** "USD 499" */
export const formatUsd = (n: number = STARTING_PRICE.usd) =>
  `USD ${n.toLocaleString("en-US")}`;

/** "NPR 49,999 / USD 499" */
export const priceLabel = (p: Price = STARTING_PRICE) =>
  `${formatNpr(p.npr)} / ${formatUsd(p.usd)}`;

/** "Starting from NPR 49,999 / USD 499" */
export const startingFromLabel = (p: Price = STARTING_PRICE) =>
  `Starting from ${priceLabel(p)}`;

/** One sentence for places that answer "what do you charge?" across services. */
export const pricingSummary = () =>
  `Websites and custom software start from ${priceLabel(SERVICE_PRICES.website)}, online stores from ${priceLabel(SERVICE_PRICES.onlineStore)}, mobile apps from ${priceLabel(SERVICE_PRICES.mobileApp)}, payment gateway integration from ${priceLabel(SERVICE_PRICES.paymentIntegration)}, and other services from ${priceLabel()}`;

/** Stable JSON-LD node ids. Declare each entity once, reference it everywhere else. */
export const SCHEMA_ID = {
  person: `${SITE.url}/#person`,
  website: `${SITE.url}/#website`,
  business: `${SITE.url}/#business`,
} as const;

/** Absolute URL from a site-relative path. */
export function absoluteUrl(path: string): string {
  if (path.startsWith("http")) return path;
  return `${SITE.url}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Pre-filled WhatsApp deep link. `context` is usually the current pathname. */
export function whatsappUrl(context?: string): string {
  const message = context
    ? `Hi Arjun, I'm looking at ${SITE.url}${context} and would like to discuss a project.`
    : `Hi Arjun, I'd like to discuss a project.`;
  return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(message)}`;
}
