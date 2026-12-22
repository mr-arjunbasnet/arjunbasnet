import type { Service } from "../types.ts";
import { SERVICE_PRICES, priceLabel } from "../site.ts";

/*
 * Facts checked on 2026-12-22:
 * - Speed and schema figures: the site's own 100-homepage study, September
 *   2026 (/blog/nepal-ai-search-readiness-2026): travel median paint 12.0 s,
 *   hotels 17.4 s, 0 of 20 under 2.5 s; hotels load 21 third-party scripts;
 *   half of both sectors carry Organization schema.
 * - Card gateways: NMB Bank with NCHL (The Himalayan Times, Dec 2025) accepts
 *   Visa and Mastercard from any bank; Himalayan Bank offers merchant accounts
 *   to tour operators. Stripe did not list Nepal (checked Dec 2026).
 * - Guide rule: Nepal Tourism Board guidelines of 1 April 2023 (Kathmandu
 *   Post). Khumbu did not apply it. Details vary by area, so the page says
 *   "most trekking areas" and tells agencies to date the information.
 * - Nepal Wellness Year 2027: announced 15 April 2026 (NTB trade site).
 * - Booking.com publishes no single commission; each property's agreement
 *   sets it, so no figure is stated.
 * No travel project is written up on /work, so proof is empty.
 */
const ROUTE = "/services/travel-website-development";

export const travelWebsiteDevelopment: Service = {
  slug: "travel-website-development",
  name: "Travel Website Development",
  navLabel: "Travel & Trekking Sites",
  group: "build",
  order: 11,
  featured: false,
  startingPrice: SERVICE_PRICES.website,
  icon: "Mountain",
  serviceType: "Travel Website Development",
  tagline: "Fast trek, tour and hotel sites that turn foreign visitors into enquiries.",
  heading: "Travel and Trekking Website Development in Nepal",
  metaDescription:
    "Travel and trekking website development in Nepal: fast trip pages, enquiries and deposits from foreign travellers, card payments, and direct hotel bookings.",
  keywords: [
    "travel website development Nepal",
    "trekking website Nepal",
    "trekking agency website design",
    "tour operator website Nepal",
    "hotel website Nepal",
    "travel agency website Kathmandu",
  ],

  primaryAnswer: {
    id: "what-a-trekking-agency-website-needs",
    question: "What does a trekking or travel agency website in Nepal need?",
    answer:
      "A trekking or travel agency website in Nepal has one job: to turn a stranger comparing several agencies into an enquiry. That stranger is usually abroad, reading on a phone, and judging you on speed, clarity and trust before your price. Speed is where most of the sector loses. In my test of 100 Nepali business homepages in September 2026, the median travel site took 12 seconds to show its main content on a slow mobile connection, and hotels took 17. None of the 20 travel and hotel sites came in under Google's 2.5-second mark. After speed, each trip needs its own page with the day-by-day route, highest altitude, group dates, what the price includes, and the permits and guide arrangements. Then the enquiry has to be easy: a short form, WhatsApp, and a reply the same day. I build those pages to load fast, and I keep search set-up and enquiry tracking in from the start.",
    primaryRoute: ROUTE,
    supporting: [
      "Worth building: you sell your own treks or tours and want enquiries that do not depend on a listing site.",
      "Worth skipping for now: a guesthouse with a few rooms that fills through Booking.com and Google Maps, where a good profile matters more than a website.",
    ],
  },

  answers: [
    {
      id: "travel-website-cost-nepal",
      question: "How much does a travel or trekking website cost in Nepal?",
      answer: `A travel or trekking website starts from ${priceLabel(SERVICE_PRICES.website)} with me. That covers the design, a fast build, the main pages and a trip page layout that every trek or tour uses, so adding the next route does not mean paying for a new design. Enquiry forms, WhatsApp links and enquiry tracking are included. The price goes up with online booking and deposits, a departure calendar with live seat counts, several languages, or moving a large old site without losing its search rankings. Card or wallet payments are priced per gateway, from ${priceLabel(SERVICE_PRICES.paymentIntegration)} each. You supply the facts: routes, prices, dates and your own photos. I can edit the text, but I do not invent itineraries or reviews. If most of your bookings already come from agents abroad who send you groups, a smaller site may be enough, and I will tell you so.`,
      primaryRoute: ROUTE,
    },
    {
      id: "foreign-card-payments-travel-nepal",
      question: "How can a travel company in Nepal take card payments from foreign travellers?",
      answer:
        "A travel company in Nepal usually takes foreign card payments through a card payment gateway from a Nepali bank, because Stripe did not list Nepal among its supported countries when I checked in December 2026. NMB Bank launched a gateway with Nepal Clearing House in December 2025 that accepts Visa and Mastercard issued by any bank, at home or abroad, and Himalayan Bank offers merchant accounts to tour operators. The bank decides who is approved and what each payment costs, so get the fee in writing before you choose. I suggest taking a deposit online and the balance on arrival in Kathmandu. That keeps card fees on a smaller amount and makes cancellations simpler to refund. The website records every deposit against the booking, and only a confirmed payment from the bank marks it paid. eSewa or Khalti can sit beside the card option for travellers from Nepal.",
      primaryRoute: ROUTE,
    },
    {
      id: "hotel-direct-bookings-nepal",
      question: "Should a hotel in Nepal take bookings on its own website?",
      answer:
        "A hotel in Nepal should take direct bookings on its own website when it has the staff to answer them, because every direct booking avoids a listing site's commission. Booking.com sets that commission in each property's own agreement, so check yours rather than trusting an average. Speed matters most here. Hotels were the slowest of the ten sectors I tested in September 2026, with a median of 17 seconds before the main content appeared and 21 scripts loaded from other companies on a typical homepage. A guest who waits that long goes back to the listing site and books there. A direct booking page should show real availability and the full price, take a deposit, and send a confirmation at once. Google can also show your own booking link next to the listing sites in hotel search once your rates reach it through a booking engine. A hotel that fills almost entirely through agents may not need any of this.",
      primaryRoute: ROUTE,
    },
    {
      id: "trek-page-search-ai-nepal",
      question: "How does a trekking agency get found on Google and by AI assistants?",
      answer:
        "A trekking agency gets found by giving each route a page that answers a traveller's questions better than the rest. Those questions are predictable: how many days, how hard, the highest point, the best months, the cost and what it includes, and the rules. Since April 2023 the Nepal Tourism Board has required foreign trekkers in most areas to walk with a licensed guide. Travellers ask about this before almost anything else, so state your arrangement plainly on every trek page and date it. Assistants such as ChatGPT and Google's AI Overviews repeat clear, dated statements like that, and pass over pages written only to sell. In my September 2026 study, half of the travel sites tested described their business in structured data that a search engine can read. I add it to every page, along with a sitemap and fast loading. Reviews belong on Google and Tripadvisor, where travellers trust them, not as stars you mark up on your own site.",
      primaryRoute: ROUTE,
    },
  ],

  faqs: [
    {
      id: "faq-travel-redesign-keep-rankings",
      question: "Can you rebuild our old travel site without losing Google rankings?",
      answer:
        "Usually, yes. Before anything changes I list every page that gets visits or links, keep its address where possible, and redirect the rest to the closest new page. Rankings can wobble for a few weeks after a move. Losing them for good almost always comes from pages that vanished without a redirect.",
    },
    {
      id: "faq-travel-prices-currency",
      question: "Should trek prices be shown in US dollars?",
      answer:
        "For foreign travellers, yes. Most compare agencies in US dollars, so show the price per person in USD, say clearly what it includes, and show group discounts as a small table. Keep one price per trip in one place on the site, so the trek page, the booking form and the invoice never disagree.",
    },
    {
      id: "faq-travel-languages",
      question: "Can the website be in other languages?",
      answer:
        "Yes. Each language gets its own set of pages and its own addresses, so search engines show the right version to each reader. A person should do the translation or check it, because a trekking itinerary with machine-made mistakes does more harm than an English-only page.",
    },
    {
      id: "faq-travel-wellness-2027",
      question: "Is it worth adding wellness or retreat trips for 2027?",
      answer:
        "If you already run them, yes. The government announced 2027 as Nepal Wellness Year in April 2026, and the Nepal Tourism Board is planning a wellness calendar for it. Give each retreat, yoga or meditation trip a page as complete as a trek page. If you do not run them yet, add the trips first and the pages after.",
    },
    {
      id: "faq-travel-timeline",
      question: "How long does a travel website take to build?",
      answer:
        "About four to six weeks for a site with up to 15 trips, if the routes, prices and photos are ready. Writing and checking itineraries is usually the slow part, so start on it early. Online booking with deposits adds two to three weeks, plus the time the bank takes to approve a card gateway.",
    },
  ],

  deliverables: [
    "A fast, mobile-first site with a trip page layout every trek or tour uses",
    "Trip pages with route, altitude, dates, inclusions, permits and price",
    "An enquiry form, WhatsApp link and enquiry tracking from the first day",
    "Search set-up: titles, clean addresses, sitemap and structured data",
    "Redirects from every old page that has visits or links",
    "Optional: online deposits by card, eSewa or Khalti",
  ],

  process: [
    {
      step: 1,
      title: "Look at what sells",
      description:
        "Go through your enquiries and bookings from the last year to see which trips, countries and channels bring the work, and check how the current site loads.",
      duration: "2–3 days",
    },
    {
      step: 2,
      title: "Plan the trip pages",
      description:
        "Agree the list of trips, one page layout for all of them, and which old pages redirect where. You gather routes, prices and photos.",
      duration: "1 week",
    },
    {
      step: 3,
      title: "Design and build",
      description:
        "Build the site on a staging address, fill in the trips, and test it on a mid-range phone over a slow connection.",
      duration: "2–3 weeks",
    },
    {
      step: 4,
      title: "Launch and measure",
      description:
        "Switch over with the redirects in place, submit the sitemap, and check where enquiries come from in the first month.",
      duration: "1 week",
    },
  ],

  outcomes: [
    "Trip pages that load quickly on a phone, wherever the traveller is",
    "Enquiries that reach you directly, with the page they came from",
    "Fewer bookings that depend on a listing site's commission",
    "Rules and permit information stated plainly and dated, so travellers trust it",
  ],

  tools: ["Next.js", "React", "TypeScript", "Vercel", "Google Search Console", "Google Analytics 4", "eSewa", "Khalti"],

  // No travel or hotel project is written up on /work, so nothing is claimed.
  proof: [],
  relatedServices: ["web-development", "payment-gateway-integration", "seo-services"],
  publishedAt: "2026-12-22",
  updatedAt: "2026-12-22",
};
