import type { Faq } from "../types.ts";

/**
 * The .np domain cover letter generator.
 *
 * Facts read from the registry's own pages on 2026-12-22 (Mercantile
 * Communication runs the .np registry at register.com.np):
 * - /rejection-cause: organisations must submit an official request letter
 *   "printed on official letterhead" with "stamp and authorized signature"
 *   (cases 5 and 9); the domain must match the name on the company
 *   registration or VAT/PAN document (cases 8, 12); full name, email and
 *   mobile are required (case 1); surname-only personal domains are refused
 *   (case 2); name servers, not an IP address (case 10); .edu.np/.academy.np
 *   for education, .org.np for non-profits, .com.np commercial or general
 *   use (case 3).
 * - /how-to-register-np-domain: online account, form and uploads; "jpg, png,
 *   jpeg, gif, svg ... maximum of 800 kilobytes"; documents per entity type;
 *   personal names from citizenship, passport, driving licence, voter's card,
 *   NRN card or resident visa.
 * - /terms-and-conditions and /registry-policy: free of cost; at least 3
 *   characters, letters, digits and hyphens, no hyphen first or last; mailing
 *   address "The Hostmaster, NP ccTLD Registration Services, Mercantile
 *   Communication Pvt. Ltd., Hiti Pokhari, Durbarmarg, Kathmandu".
 * - /FAQs: usually 3 to 4 business days; .gov.np is handled by NITC.
 * - /np-ccTLDs: .academy.np academic institutes, eligibility verified; .biz.np
 *   open but challengeable if not a commercial entity.
 * If the registry changes its rules, this file is the one place to update.
 */
export const NP_DOMAIN_ROUTE = "/np-domain-cover-letter";
export const NP_DOMAIN_CHECKED_ON = "2026-12-22";

export const NP_DOMAIN_META = {
  title: ".np Domain Registration Cover Letter Generator",
  description:
    "Free cover letter generator for .com.np and other .np domain registration. Fill in a short form, print it on letterhead, sign, stamp and upload. No sign-up.",
  keywords: [
    "np domain registration cover letter generator",
    "com.np cover letter",
    "cover letter for np domain registration",
    "mercantile domain registration cover letter",
    "com.np domain registration",
    "free .np domain Nepal",
  ],
};

/** Where the letter is addressed. From the registry's terms and conditions. */
export const REGISTRY_ADDRESS = [
  "The Hostmaster",
  "NP ccTLD Registration Services",
  "Mercantile Communication Pvt. Ltd.",
  "Hiti Pokhari, Durbarmarg, Kathmandu, Nepal",
];

export interface Zone {
  id: string;
  label: string;
  note: string;
}

/** The common zones. The registry lists many more at register.com.np/np-ccTLDs. */
export const ZONES: Zone[] = [
  { id: "com.np", label: ".com.np", note: "Commercial or general use: businesses, and personal names." },
  { id: "org.np", label: ".org.np", note: "Non-profit organisations." },
  { id: "edu.np", label: ".edu.np", note: "Educational institutions." },
  { id: "academy.np", label: ".academy.np", note: "Academic institutes. The registry checks eligibility." },
  { id: "biz.np", label: ".biz.np", note: "Businesses. Open, but can be challenged if not held by a business." },
];

export type ApplicantType = "organisation" | "individual";

/** What to upload alongside the letter, by applicant type. From /how-to-register-np-domain. */
export const DOCUMENTS: Record<ApplicantType, string[]> = {
  organisation: [
    "This request letter, on your letterhead, signed and stamped",
    "Certificate of registration of the company, firm, partnership or organisation",
    "PAN or VAT registration certificate",
  ],
  individual: [
    "A clear copy of your citizenship certificate, passport, driving licence or voter's card",
    "Non-Resident Nepali ID card or Nepalese resident visa, if that is your document",
  ],
};

export const NP_DOMAIN_SOURCES = [
  { label: "Common rejection causes", publisher: "register.com.np (Mercantile Communication)", url: "https://register.com.np/rejection-cause" },
  { label: "How to register a .np domain", publisher: "register.com.np (Mercantile Communication)", url: "https://register.com.np/how-to-register-np-domain" },
  { label: "Terms and conditions", publisher: "register.com.np (Mercantile Communication)", url: "https://register.com.np/terms-and-conditions" },
  { label: "Frequently asked questions", publisher: "register.com.np (Mercantile Communication)", url: "https://register.com.np/FAQs" },
];

/** Rendered on the page and as FAQPage schema, from the same objects. */
export const NP_DOMAIN_FAQS: Faq[] = [
  {
    id: "np-domain-cost",
    question: "Is a .com.np domain really free?",
    answer:
      "Yes. The registry, Mercantile Communication, says registration and changes under .np are free of cost. You pay nothing to the registry. What you pay for is hosting, email and the website itself. If someone charges you for the domain alone, ask what else the price covers.",
  },
  {
    id: "np-domain-letter-needed",
    question: "Does every .np application need a cover letter?",
    answer:
      "Every company or organisation does. The registry's list of rejection causes says an official request letter on letterhead, with a stamp and an authorised signature, must come with the company registration certificate. For a personal domain, the registry asks for an identity document. A short signed letter does no harm and makes your request clear.",
  },
  {
    id: "np-domain-upload-format",
    question: "Can I upload the letter as a PDF?",
    answer:
      "No. When I checked in December 2026, the registry's form accepted only JPG, PNG, GIF and SVG images of up to 800 kilobytes each. Print the letter, sign and stamp it, then scan or photograph it in good light. Make sure every word and the stamp can be read, because unreadable documents are a common reason for rejection.",
  },
  {
    id: "np-domain-name-rules",
    question: "Which domain names will the registry accept?",
    answer:
      "The name must match you. A company can use its registered name, a brand, product or service name. A person can use their own name as it appears on their identity document, but not a surname alone. Names need at least 3 characters: letters, numbers and hyphens, with no hyphen at the start or end.",
  },
];
