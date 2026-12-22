/**
 * The free tools, defined once.
 *
 * The /tools hub, the header and footer links, the sitemap, llms.txt and the
 * "free tool" cards on service pages all read this list. Adding a tool is a
 * page under src/app/<route>, a component under src/components/tools/, and
 * one entry here.
 *
 * Each tool exists because people search for it (Google autocomplete for
 * Nepal, December 2026) and because the person using it is close to needing
 * one of the services listed in `services`.
 */
export interface FreeTool {
  slug: string;
  name: string;
  /** Site-relative route of the tool page. */
  route: string;
  /** One sentence for cards and llms.txt. */
  summary: string;
  /** Who it is for, shown on the hub. */
  audience: string;
  /** Service slugs whose pages show this tool. The first is the main upsell. */
  services: string[];
  group: ToolGroup;
  /** ISO date the tool's facts or prices were last checked. Drives the sitemap. */
  checkedOn: string;
  /** lucide-react name, resolved through the explicit map in ToolIcon. */
  icon: string;
}

export type ToolGroup = "plan" | "launch" | "search";

export const TOOL_GROUPS: { id: ToolGroup; label: string; intro: string }[] = [
  { id: "plan", label: "Plan and budget", intro: "Before you build: what it costs and what you need." },
  { id: "launch", label: "Go online in Nepal", intro: "The paperwork and pages a website or store needs." },
  { id: "search", label: "Get found by Google and AI", intro: "Check and improve how search engines and AI assistants read your site." },
];

export const TOOLS_ROUTE = "/tools";

export const FREE_TOOLS: FreeTool[] = [
  {
    slug: "cost-calculator",
    name: "Website and app cost calculator",
    route: "/website-cost-calculator",
    summary: "A price range in NPR and USD for a website, online store, mobile app or custom software, from a few questions.",
    audience: "Anyone budgeting for a website or app",
    services: ["web-development", "ecommerce-development", "mobile-app-development", "custom-software-development", "travel-website-development"],
    group: "plan",
    checkedOn: "2026-12-22",
    icon: "Calculator",
  },
  {
    slug: "np-domain-cover-letter",
    name: ".np domain cover letter generator",
    route: "/np-domain-cover-letter",
    summary: "Fill in a short form and print the cover letter Nepal's registry asks for with a .com.np or other .np domain application.",
    audience: "Businesses and people registering a .np domain",
    services: ["web-development", "travel-website-development"],
    group: "launch",
    checkedOn: "2026-12-22",
    icon: "FileText",
  },
  {
    slug: "ecommerce-rules-checker",
    name: "Online store rules checker",
    route: "/ecommerce-rules-checker",
    summary: "Tick what your store has against Nepal's e-commerce Act 2081 and Directive 2082, and see what is missing.",
    audience: "Online sellers, including on Facebook and Instagram",
    services: ["ecommerce-development"],
    group: "launch",
    checkedOn: "2026-12-20",
    icon: "ClipboardCheck",
  },
  {
    slug: "store-policy-generator",
    name: "Store privacy and return policy generator",
    route: "/store-policy-generator",
    summary: "Draft the privacy policy and return policy an online store in Nepal needs for its e-commerce listing.",
    audience: "Online stores in Nepal preparing to list",
    services: ["ecommerce-development"],
    group: "launch",
    checkedOn: "2026-12-22",
    icon: "ShieldCheck",
  },
  {
    slug: "ai-search-checker",
    name: "AI search readiness checker",
    route: "/ai-search-checker",
    summary: "Enter a web address and see whether ChatGPT, Claude, Perplexity and Google's AI can reach and read the site.",
    audience: "Any business that wants to be found and cited by AI assistants",
    services: ["generative-engine-optimization", "answer-engine-optimization", "seo-services"],
    group: "search",
    checkedOn: "2026-12-22",
    icon: "ScanSearch",
  },
  {
    slug: "llms-txt-generator",
    name: "llms.txt generator",
    route: "/llms-txt-generator",
    summary: "Build an llms.txt file that tells AI assistants what your business does and which pages matter.",
    audience: "Site owners preparing for AI search",
    services: ["generative-engine-optimization"],
    group: "search",
    checkedOn: "2026-12-22",
    icon: "FileCode",
  },
  {
    slug: "faq-schema-generator",
    name: "FAQ schema generator",
    route: "/faq-schema-generator",
    summary: "Turn your questions and answers into FAQPage JSON-LD you can paste into any page.",
    audience: "Site owners and developers adding structured data",
    services: ["answer-engine-optimization", "seo-services"],
    group: "search",
    checkedOn: "2026-12-22",
    icon: "Braces",
  },
];

export const toolsForService = (serviceSlug: string) =>
  FREE_TOOLS.filter((t) => t.services.includes(serviceSlug));
