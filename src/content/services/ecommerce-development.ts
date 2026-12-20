import type { Service } from "../types.ts";
import { SERVICE_PRICES, priceLabel } from "../site.ts";

const ROUTE = "/services/ecommerce-development";

export const ecommerceDevelopment: Service = {
  slug: "ecommerce-development",
  name: "Online Store Development",
  navLabel: "Online Stores",
  group: "build",
  order: 7,
  featured: true,
  startingPrice: SERVICE_PRICES.onlineStore,
  icon: "ShoppingBag",
  serviceType: "Ecommerce Website Development",
  tagline: "Online stores with local payments and the details Nepal's law asks for.",
  heading: "Ecommerce Website Development in Nepal",
  metaDescription:
    "Ecommerce website development in Nepal: eSewa, Khalti and Fonepay checkout, delivery and returns, and the details the e-commerce Act 2081 asks for on every store.",
  keywords: [
    "ecommerce website development Nepal",
    "online store development Nepal",
    "ecommerce website cost Nepal",
    "ecommerce developer Kathmandu",
    "online shop website Nepal",
    "eSewa Khalti payment integration",
  ],

  primaryAnswer: {
    id: "what-online-store-nepal-needs",
    question: "What does an online store in Nepal need?",
    answer:
      "An online store in Nepal needs four things to work: product pages that answer a buyer's questions, a checkout that takes local payments, a delivery and returns process staff can actually run, and the business details the law asks for. The legal part is newer than most stores. The e-commerce Act of 2081 and its 2082 Directive require a seller to be listed with the Department of Commerce, Supplies and Consumer Protection, and to show the registration number, PAN or VAT number, tax-inclusive price, delivery time and return terms on the site. Payments have to run through a gateway approved by Nepal Rastra Bank. I build those fields into the store from the start, because adding a complaint form, an invoice and a country-of-origin field to 500 finished products is slow work. Listing the business stays with you as the owner; I prepare the website side of it.",
    primaryRoute: ROUTE,
    supporting: [
      "Good reasons to build: orders already arrive by phone or Instagram, and staff lose time copying them out.",
      "Reasons to wait: no confirmed supplier, no way to deliver, or fewer than a handful of orders a month.",
    ],
  },

  answers: [
    {
      id: "ecommerce-website-cost-nepal",
      question: "How much does an ecommerce website cost in Nepal?",
      answer: `An online store from me starts from ${priceLabel(SERVICE_PRICES.onlineStore)}. The starting price is for a small catalogue with one payment gateway and simple delivery rules. Four things move the price up. Product variety is the first: sizes, colours and stock per branch need more design and testing than a flat list. The second is payment, since each further gateway starts from ${priceLabel(SERVICE_PRICES.paymentIntegration)} and has to be tested with real transactions, refunds included. Delivery rules are third, especially different charges inside and outside the Kathmandu Valley. The fourth is the product data itself: someone has to photograph, describe and price every item, and that work is often larger than the build. Also budget for the costs that continue after launch, which are hosting, the domain, gateway fees charged by the provider, and maintenance. I list those separately in the quote.`,
      primaryRoute: ROUTE,
    },
    {
      id: "shopify-woocommerce-custom-nepal",
      question: "Should a Nepali store use Shopify, WooCommerce or a custom build?",
      answer:
        "WooCommerce suits most first stores in Nepal, because staff can manage products without a developer and there is no monthly platform subscription, though it needs regular updates to stay secure. Shopify removes that maintenance in exchange for a subscription billed in US dollars, and its own payment service is not available to businesses in Nepal, so eSewa or Khalti depends on a third-party connection that has to be checked before you commit. A custom build earns its higher cost when the store must do something neither handles well: stock shared across several branches, wholesale and retail prices side by side, or a live link to the accounting system. My rule is to start with the simplest option that covers the next 12 months. Moving 200 products later is manageable. Paying for a custom system before the first 50 orders usually is not worth it.",
      primaryRoute: ROUTE,
    },
    {
      id: "ecommerce-law-website-nepal",
      question: "What does Nepal's e-commerce law require on a website?",
      answer:
        "Nepal's e-commerce Act of 2081 requires a selling website to show who is behind it and what the buyer is agreeing to. Section 4 covers the business: name, address, registration number, PAN or VAT number, contact and complaint details, and the listing number from the Department of Commerce, Supplies and Consumer Protection. Section 6 covers each product: description, final price with tax, delivery charge and time, payment methods, warranty, maker, country of origin for imports, and the terms for cancelling or returning an order. The 2082 Directive adds technical duties, including encrypted customer details, an online complaint system, refunds within 7 days and records kept for 5 years. Selling without listing, or without those details, can bring a fine of NPR 20,000 to 100,000. This is a developer's summary, not legal advice, and the free checker on this site lists each item with its section number.",
      primaryRoute: ROUTE,
    },
  ],

  faqs: [
    {
      id: "faq-store-timeline",
      question: "How long does an online store take to build?",
      answer:
        "Plan for 6 to 10 weeks for a small store. Payment gateway approval and product photography are the usual delays, not the code, so I ask you to start the merchant applications and the product list in the first week.",
    },
    {
      id: "faq-store-register",
      question: "Will you list my business with the Department?",
      answer:
        "The application has to come from the business, through the Department's online portal, and the Directive says the listing is free. I prepare what the website has to supply: the business details page, privacy policy and return policy pages for your review, and proof of domain ownership.",
    },
    {
      id: "faq-store-existing",
      question: "Can you fix the store I already have instead of rebuilding it?",
      answer:
        "Often, yes. If the store runs on WooCommerce or another system I can get into, missing business details, return terms, a complaint form or a payment gateway can usually be added without a rebuild. I look at the site first and tell you honestly if patching it would cost more than replacing it.",
    },
    {
      id: "faq-store-facebook",
      question: "I sell on Facebook and Instagram. Do I need a website?",
      answer:
        "The Act expects an e-commerce business to set up its own platform, but lets small and home-based enterprises sell through someone else's. The Department's notice still tells everyone selling electronically to be listed. Ask the Department which applies to you. Commercially, a website starts to pay when copying orders out of messages takes hours each week.",
    },
  ],

  deliverables: [
    "Storefront designed for phones first, with search and categories",
    "Checkout with one Nepali payment gateway, plus cash on delivery if you offer it",
    "Product fields for tax-inclusive price, delivery time, origin, warranty and returns",
    "Business details, privacy, returns and complaint pages laid out for your approval",
    "Order emails with an invoice, and an order list your staff can work from",
    "Training for the people who will run it, and accounts held in your name",
  ],

  process: [
    {
      step: 1,
      title: "Map the order",
      description:
        "Follow one order from message to delivery and refund, as it happens today. That shows which rules the store needs and which steps staff will skip.",
      duration: "1 week",
    },
    {
      step: 2,
      title: "Catalogue and payments",
      description:
        "Agree the product fields and delivery rules, and apply for the payment gateway early, because the provider's approval is outside our control.",
      duration: "1–2 weeks",
    },
    {
      step: 3,
      title: "Design and build",
      description:
        "Design reviewed on a phone first, then the store is built with the legal details in place and your real products loaded.",
      duration: "3–5 weeks",
    },
    {
      step: 4,
      title: "Test with real orders",
      description:
        "Real payments, a failed payment, a cancelled order and a refund, before any customer sees the store. Then launch and staff training.",
      duration: "1–2 weeks",
    },
  ],

  outcomes: [
    "Orders arrive in one list instead of across several message inboxes",
    "Customers can pay with the wallets and bank apps they already use",
    "Every item on the e-commerce rules checklist that concerns the website is covered",
    "Products, prices and orders can be managed without a developer",
  ],

  tools: ["WooCommerce", "Shopify", "Next.js", "eSewa", "Khalti", "Fonepay", "Google Analytics 4"],

  proof: [
    {
      anchor: "cricket-nepal",
      label: "Cricket Nepal Digital Transformation",
      result: "Not a store, but a public site for a national audience. Website traffic grew 180% and the app passed 50,000 downloads.",
    },
    {
      anchor: "lms",
      label: "Learning platforms used across Nepal",
      result: "Five platforms with accounts, roles and personal data, built for slow connections.",
    },
  ],
  relatedServices: ["web-development", "seo-services", "mobile-app-development"],
  publishedAt: "2026-12-20",
  updatedAt: "2026-12-20",
};
