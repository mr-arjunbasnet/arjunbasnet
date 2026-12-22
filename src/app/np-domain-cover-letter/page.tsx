import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo";
import { breadcrumbSchema, faqPageSchema, webPageSchema } from "@/lib/schema";
import {
  NP_DOMAIN_CHECKED_ON,
  NP_DOMAIN_FAQS,
  NP_DOMAIN_META,
  NP_DOMAIN_ROUTE,
  NP_DOMAIN_SOURCES,
} from "@/content/np-domain/index";
import JsonLd from "@/components/seo/JsonLd";
import Container from "@/components/ui/Container";
import Section from "@/components/ui/Section";
import Heading from "@/components/ui/Heading";
import CTA from "@/components/ui/CTA";
import CoverLetterGenerator from "@/components/tools/CoverLetterGenerator";

export const metadata: Metadata = buildMetadata({
  title: NP_DOMAIN_META.title,
  description: NP_DOMAIN_META.description,
  path: NP_DOMAIN_ROUTE,
  keywords: NP_DOMAIN_META.keywords,
});

const checkedOn = new Date(NP_DOMAIN_CHECKED_ON).toLocaleDateString("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export default function NpDomainCoverLetterPage() {
  return (
    <>
      <JsonLd
        data={webPageSchema({
          name: NP_DOMAIN_META.title,
          description: NP_DOMAIN_META.description,
          path: NP_DOMAIN_ROUTE,
          datePublished: NP_DOMAIN_CHECKED_ON,
          dateModified: NP_DOMAIN_CHECKED_ON,
        })}
        id="ld-np-domain-page"
      />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Free tools", path: "/tools" },
          { name: ".np domain cover letter generator", path: NP_DOMAIN_ROUTE },
        ])}
        id="ld-np-domain-breadcrumb"
      />
      <JsonLd data={faqPageSchema(NP_DOMAIN_FAQS)} id="ld-np-domain-faq" />

      <section className="pt-14 pb-10 md:pt-20 print:hidden">
        <Container>
          <Heading level={1} size="xl" className="mb-5 max-w-3xl">
            Cover letter for .np domain registration
          </Heading>
          <p className="max-w-2xl text-lg leading-relaxed text-muted">
            A .com.np domain is free, but the registry refuses company requests that arrive without a request letter
            on letterhead, signed and stamped. Fill in the form and the letter writes itself, addressed the way the
            registry asks. Nothing you type leaves this page.
          </p>
        </Container>
      </section>

      <Section size="md" border="top">
        <CoverLetterGenerator />
      </Section>

      <Section border="top" size="md" label="Questions" className="print:hidden">
        <div className="max-w-3xl space-y-8">
          {NP_DOMAIN_FAQS.map((f) => (
            <div key={f.id}>
              <h2 className="text-xl font-bold text-fg">{f.question}</h2>
              <p className="mt-2 leading-relaxed text-muted">{f.answer}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section border="top" size="md" label="Sources" className="print:hidden">
        <ul className="space-y-3">
          {NP_DOMAIN_SOURCES.map((s) => (
            <li key={s.url} className="leading-relaxed text-muted">
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline">
                {s.label}
              </a>
              , {s.publisher}
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-2xl text-sm leading-relaxed text-muted">
          Checked against the registry&rsquo;s own pages on {checkedOn}. The registry decides every application, and
          it can ask for more documents. Government domains under .gov.np go through the National Information
          Technology Centre instead. Need the website next? Try the{" "}
          <Link href="/website-cost-calculator" className="font-medium text-primary hover:underline">
            cost calculator
          </Link>
          .
        </p>
      </Section>

      <div className="print:hidden">
        <CTA
          title="Domain sorted. What about the website?"
          body="Tell me what the site needs to do. I will set up the name servers and email, and build a fast website on your new domain."
          primary={{ label: "Talk about a website", href: "/contact?service=web-development" }}
          context={NP_DOMAIN_ROUTE}
        />
      </div>
    </>
  );
}
