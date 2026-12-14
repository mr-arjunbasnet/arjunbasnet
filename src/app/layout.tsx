import type { Metadata, Viewport } from "next";
import { Montserrat, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SiteChrome from "@/components/layout/SiteChrome";
import SiteBackdrop from "@/components/layout/SiteBackdrop";
import ScrollProgress from "@/components/ui/ScrollProgress";
import WhatsAppFab from "@/components/lead/WhatsAppFab";
import AssistantFab from "@/components/lead/AssistantFab";
import ClickTracker from "@/components/lead/ClickTracker";
import WebMcp from "@/components/agents/WebMcp";
import { SEARCH_INSTRUCTIONS, SEARCH_DOCUMENTATION, searchEndpointTemplate } from "@/lib/agents/meta";
import JsonLd from "@/components/seo/JsonLd";
import Script from "next/script";
import { GoogleAnalytics } from "@next/third-parties/google";
import { SITE } from "@/content/site";
import { SERVICES } from "@/content/services/index";
import {
  personSchema,
  professionalServiceSchema,
  websiteSchema,
} from "@/lib/schema";

// Brand typeface (guidelines §07): one geometric family for logo, headings,
// interface and documents. Variable, so 400/500/600 come from one file.
const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: "variable",
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});


const siteUrl = SITE.url;

export const viewport: Viewport = {
  themeColor: "#221A5C",
  colorScheme: "light",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: SITE.brand,
    template: "%s | Arjun Basnet",
  },
  description: SITE.description,
  keywords: [
    "Arjun Basnet",
    "Project Manager Nepal",
    "AI Automation Engineer",
    "Business Process Automation",
    "EdTech Nepal",
    "Learning Management System Nepal",
    "LMS development Nepal",
    "Digital Transformation Consultant",
    "n8n Automation Specialist",
    "Claude API workflows",
    "AI workflow engineer",
    "Makura Creations",
    "Cricket Nepal digital",
    "Kathmandu software developer",
    "PSC TSC preparation platform",
    "Computer vision research Nepal",
    "Agile project manager Nepal",
    "LLM workflow orchestration",
    "Adaptive learning analytics",
  ],
  authors: [{ name: "Arjun Basnet", url: siteUrl }],
  creator: "Arjun Basnet",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "Arjun Basnet",
    title: SITE.brand,
    description: SITE.tagline,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE.brand,
    description: SITE.tagline,
  },
  // Search for Agents: advertises /.well-known/search to agents reading the page.
  other: {
    "agent:instructions": SEARCH_INSTRUCTIONS,
    "agent:endpoint": searchEndpointTemplate(),
    "agent:method": "GET",
    "agent:documentation": SEARCH_DOCUMENTATION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      // globals.css sets `scroll-behavior: smooth`. Next 16 only honours that
      // for route transitions when this attribute is present — without it,
      // navigating to a new page slow-scrolls to the top instead of jumping.
      data-scroll-behavior="smooth"
      className={`${montserrat.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        {/* GA resolves on every page; opening the connection early recovers
            roughly 190ms of DNS + TLS on first paint. */}
        <link rel="preconnect" href="https://www.googletagmanager.com" />
        <link rel="preconnect" href="https://www.google-analytics.com" />
        {/* Agent discovery: the ARD capability manifest (src/lib/agents). */}
        <link rel="ai-catalog" href="/.well-known/ai-catalog.json" />
      </head>
      <body className="relative isolate min-h-full flex flex-col overflow-x-clip bg-bg text-fg">
        <SiteChrome>
          <SiteBackdrop />
        </SiteChrome>
        {/* Outside SiteChrome on purpose: tracking runs on the product pages too. */}
        <ClickTracker />
        <WebMcp />
        <JsonLd data={personSchema()} id="ld-person" />
        <JsonLd data={websiteSchema()} id="ld-website" />
        <JsonLd data={professionalServiceSchema(SERVICES)} id="ld-business" />
        <SiteChrome>
          <ScrollProgress />
          <Navbar />
        </SiteChrome>
        <main className="flex-1 pt-16">{children}</main>
        {/* GA4. Loaded via @next/third-parties so the script is deferred and
            does not block first paint. Only src/lib/analytics.ts sends events. */}
        <GoogleAnalytics gaId={SITE.gaId} />
        {/* Microsoft Clarity (owner's request, 2026-09-18). afterInteractive so
            it never blocks first paint; the snippet is Clarity's own, with the
            project ID read from site.ts so it is written in one place. lazyOnload since
            2026-12-14: it loads once the page is idle, so it never competes
            with first render (desktop PageSpeed). */}
        <Script id="ms-clarity" strategy="lazyOnload">
          {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${SITE.clarityId}");`}
        </Script>
        <SiteChrome>
          <Footer />
          {/* Inside SiteChrome so it auto-hides on /melos, which already has
              its own full-screen UI. */}
          <WhatsAppFab />
        </SiteChrome>
      </body>
    </html>
  );
}