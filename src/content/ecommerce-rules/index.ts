/**
 * What Nepal's e-commerce law asks of an online seller, as a checklist.
 *
 * Every item was written from the official Nepali texts on 2026-12-20, not from
 * summaries: the Electronic Commerce Act, 2081 and the Electronic Commerce
 * Directive, 2082 (links in RULES_SOURCES). `ref` names the section so a reader
 * can check it. Penalty tiers follow sections 21-23 of the Act. If either text
 * is amended, this file and the guide post are the two places to update.
 */
export const RULES_ROUTE = "/ecommerce-rules-checker";
export const RULES_GUIDE_ROUTE = "/blog/ecommerce-law-nepal-online-store";
export const RULES_CHECKED_ON = "2026-12-20";

export const RULES_META = {
  title: "Nepal E-commerce Law Checker for Online Stores",
  description:
    "Free checklist of what Nepal's e-commerce Act 2081 and Directive 2082 ask of an online store. Tick what your site has and see what is missing. No sign-up.",
  keywords: [
    "ecommerce law Nepal",
    "ecommerce act 2081",
    "ecommerce registration Nepal",
    "online business registration Nepal",
    "ecommerce website requirements Nepal",
    "ecommerce directive 2082",
  ],
};

export const RULES_SOURCES = [
  { label: "Electronic Commerce Act, 2081 (Nepali)", publisher: "Department of Commerce, Supplies and Consumer Protection", url: "https://doc.gov.np/content/4/electric-business--e-forever--act-2081/" },
  { label: "Electronic Commerce Directive, 2082 (Nepali)", publisher: "Ministry of Industry, Commerce and Supplies", url: "https://moics.gov.np/content/13547/electronic-business--e-commerce--directory--2082/" },
  { label: "Notice on mandatory listing, 1 Bhadra 2083 (Nepali)", publisher: "Department of Commerce, Supplies and Consumer Protection", url: "https://doc.gov.np/content/470/urgent-notice-regarding-mandatory-listing-e-commerce-2083-05-01/" },
];

export interface RuleItem {
  id: string;
  /** Short; reused in the list of gaps and the WhatsApp message. */
  label: string;
  detail: string;
  ref: string;
}

export interface RuleGroup {
  id: string;
  title: string;
  intro: string;
  items: RuleItem[];
}

export const RULE_GROUPS: RuleGroup[] = [
  {
    id: "listing",
    title: "Listing with the Department",
    intro: "Done once on the Department's portal, then kept up to date. The Directive says listing, updating and cancelling are free.",
    items: [
      { id: "registered", label: "Registered business", detail: "The seller is a firm, company or institution registered under Nepali law and allowed to trade in these goods or services.", ref: "Act s.3" },
      { id: "listed", label: "Listed on the Department's e-commerce portal", detail: "An application has been approved and the business has a listing number. The Department has seven days to issue it once the details are complete.", ref: "Act s.5; Directive 3" },
      { id: "listing-docs", label: "Listing documents ready", detail: "Current registration certificate, proof of domain ownership (or a hosting agreement if you sell on another platform), a privacy policy and a return policy. Businesses that issue electronic invoices also need proof of permission to do so.", ref: "Directive 4(3)" },
    ],
  },
  {
    id: "business",
    title: "Business details on the site",
    intro: "Shown in full, clearly, where a customer can find them. A change must be reflected on the site within 48 hours.",
    items: [
      { id: "identity", label: "Business name, address, registration office and number", detail: "With the registered office, head office and any branches or outlets that trade.", ref: "Act s.4(2)" },
      { id: "pan", label: "PAN or VAT number", detail: "Shown on the platform itself, not only on the bill.", ref: "Act s.4(2)" },
      { id: "listing-number", label: "E-commerce listing number", detail: "The number the Department issues, added once you have it.", ref: "Act s.4(2)" },
      { id: "business-type", label: "Type of seller", detail: "Whether you sell your own listed stock or run a marketplace for other sellers, plus any special licence your goods need.", ref: "Act s.4(2)" },
      { id: "contact", label: "Contact and customer-service details", detail: "Email, phone, mobile and social media links, with the customer-service contacts named.", ref: "Act s.4(2)" },
      { id: "grievance-contact", label: "Named complaints contact", detail: "Email, phone and address of the person or team who handles complaints.", ref: "Act s.4(2)" },
    ],
  },
  {
    id: "product",
    title: "Every product or service page",
    intro: "Section 6 lists what a buyer must be able to see before paying. Most of these work best as fields in the product form.",
    items: [
      { id: "description", label: "Accurate description and pictures", detail: "Name, type, design, trademark, weight or ingredients as relevant, plus any safety precautions.", ref: "Act s.6" },
      { id: "final-price", label: "Final price including tax", detail: "The price shown is the full selling price with tax.", ref: "Act s.6" },
      { id: "delivery", label: "Delivery charge and delivery time", detail: "Any extra delivery charge, and how long delivery takes. After delivery you cannot add a payment-related charge that was not stated before the sale.", ref: "Act s.6; Directive 8(3)" },
      { id: "maker", label: "Maker and country of origin", detail: "Who produces the goods or provides the service, and the country of manufacture for imports.", ref: "Act s.6" },
      { id: "dates", label: "Manufacture and expiry dates, warranty", detail: "Where they apply, with the length and terms of any warranty or guarantee.", ref: "Act s.6" },
      { id: "cancel-return", label: "Cancellation and return terms", detail: "Whether an order can be cancelled before dispatch, whether it can be returned, the conditions and the time limit, in language ordinary people understand.", ref: "Act s.6" },
      { id: "reviews", label: "A way to leave and answer reviews", detail: "A mechanism for ratings, reviews, complaints and feedback. Writing fake reviews of your own products is in the heavier penalty group.", ref: "Act s.6, 15" },
    ],
  },
  {
    id: "payment",
    title: "Payment, invoices and refunds",
    intro: "Mostly checkout and back-office settings.",
    items: [
      { id: "gateway", label: "Payment gateway approved by Nepal Rastra Bank", detail: "The Directive allows only digital payment gateways approved by NRB.", ref: "Directive 9(1)" },
      { id: "invoice", label: "Invoice and receipt sent straight away", detail: "The buyer gets a bill and proof of payment immediately. For cash payments the Directive requires an electronic invoice.", ref: "Act s.8; Directive 9(2)" },
      { id: "refund", label: "Refunds paid within seven days", detail: "Goods that do not match their description can be returned unused and undamaged. If the buyer does not want a replacement, the full amount including tax goes back within seven days.", ref: "Act s.10; Directive 9(3)" },
    ],
  },
  {
    id: "data",
    title: "Customer data, complaints and records",
    intro: "The part that depends most on how the site was built.",
    items: [
      { id: "encryption", label: "Sensitive customer data encrypted", detail: "Passwords, phone numbers, addresses, dates of birth and other details used to verify a person.", ref: "Directive 8(1)" },
      { id: "account-control", label: "Customers can edit their details and close their account", detail: "Personal details stay confidential, and a user must be able to enter, correct and switch off what identifies them.", ref: "Act s.12" },
      { id: "complaints", label: "Online complaint form with a 15-day answer", detail: "Complaints are logged, acknowledged at once, and decided with reasons within 15 days.", ref: "Act s.33; Directive 12" },
      { id: "records", label: "Records kept for at least five years", detail: "Transactions, invoices, complaints and how they were handled. Tax law may set a longer period.", ref: "Directive 14" },
    ],
  },
];

export const RULE_COUNT = RULE_GROUPS.reduce((n, g) => n + g.items.length, 0);
