import type { Route } from "next";

/**
 * Navigation, defined once.
 *
 * Previously duplicated between Navbar.tsx and Footer.tsx, which meant adding a
 * route required remembering both. `href` is typed as `Route`, so with
 * `typedRoutes` enabled a link to a page that does not exist fails the build.
 *
 * Entries are added here as their routes land — /services in phase 2, /blog in
 * phase 3, /faq in phase 4.
 */
export interface NavLink {
  href: Route;
  label: string;
  /** Shown in the footer column but not the header. */
  footerOnly?: boolean;
}

export const NAV_LINKS: NavLink[] = [
  { href: "/services", label: "Services" },
  { href: "/ai-training-nepal", label: "AI Training" },
  { href: "/products", label: "Products" },
  { href: "/tools", label: "Free Tools" },
  { href: "/work", label: "Work" },
  { href: "/blog", label: "Blog" },
  { href: "/about", label: "About" },
  // Header holds seven; Research moved to the footer when Products arrived.
  // Free Tools (2026-12-22) is the seventh.
  { href: "/research", label: "Research", footerOnly: true },
  { href: "/faq", label: "FAQ", footerOnly: true },
  { href: "/ai-courses-nepal", label: "AI Courses", footerOnly: true },
  { href: "/ai-trainer-nepal", label: "AI Trainer", footerOnly: true },
  { href: "/product/clipstack", label: "ClipStack for Mac", footerOnly: true },
  { href: "/contact", label: "Contact" },
];

export const SOCIAL_LINKS: { href: string; label: string }[] = [
  { href: "https://np.linkedin.com/in/mrarjunbasnet", label: "LinkedIn" },
  { href: "https://github.com/mr-arjunbasnet", label: "GitHub" },
  {
    href: "https://scholar.google.com/citations?user=UTzpgdYAAAAJ&hl=en",
    label: "Google Scholar",
  },
  {
    href: "https://www.researchgate.net/profile/Arjun-Basnet-11",
    label: "ResearchGate",
  },
];
