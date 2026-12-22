import type { Metadata } from "next";
import Link from "next/link";
import type { Route } from "next";
import { buildMetadata } from "@/lib/seo";
import { breadcrumbSchema, faqPageSchema, webPageSchema } from "@/lib/schema";
import {
  CALC_CHECKED_ON,
  CALC_FAQS,
  CALC_META,
  CALC_ROUTE,
  CALC_SOURCES,
} from "@/content/cost-calculator/index";
import JsonLd from "@/components/seo/JsonLd";
import Container from "@/components/ui/Container";
import Section from "@/components/ui/Section";
import Heading from "@/components/ui/Heading";
import CTA from "@/components/ui/CTA";
import CostCalculator from "@/components/tools/CostCalculator";

export const metadata: Metadata = buildMetadata({
  title: CALC_META.title,
  description: CALC_META.description,
  path: CALC_ROUTE,
  keywords: CALC_META.keywords,
});

const checkedOn = new Date(CALC_CHECKED_ON).toLocaleDateString("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export default function CostCalculatorPage() {
  return (
    <>
      <JsonLd
        data={webPageSchema({
          name: CALC_META.title,
          description: CALC_META.description,
          path: CALC_ROUTE,
          datePublished: CALC_CHECKED_ON,
          dateModified: CALC_CHECKED_ON,
        })}
        id="ld-calc-page"
      />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Website and app cost calculator", path: CALC_ROUTE },
        ])}
        id="ld-calc-breadcrumb"
      />
      <JsonLd data={faqPageSchema(CALC_FAQS)} id="ld-calc-faq" />

      <section className="pt-14 pb-10 md:pt-20">
        <Container>
          <Heading level={1} size="xl" className="mb-5 max-w-3xl">
            How much will your website or app cost?
          </Heading>
          <p className="max-w-2xl text-lg leading-relaxed text-muted">
            Choose what you want to build and answer a few questions. You get a price range in Nepali rupees and US
            dollars, worked out from my own starting prices, and what you will pay each year after launch.
          </p>
        </Container>
      </section>

      <Section size="md" border="top">
        <CostCalculator />
      </Section>

      <Section border="top" size="md" label="Questions">
        <div className="max-w-3xl space-y-8">
          {CALC_FAQS.map((f) => (
            <div key={f.id}>
              <h2 className="text-xl font-bold text-fg">{f.question}</h2>
              <p className="mt-2 leading-relaxed text-muted">{f.answer}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section border="top" size="md" label="Price guides">
        <p className="max-w-2xl leading-relaxed text-muted">
          What each starting price covers, what other agencies in Nepal publish, and how to compare quotes:
        </p>
        <ul className="mt-4 space-y-2">
          {CALC_SOURCES.map((s) => (
            <li key={s.href}>
              <Link href={s.href as Route} className="font-medium text-primary hover:underline">
                {s.label}
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-2xl text-sm leading-relaxed text-muted">
          Prices last checked on {checkedOn}. Yearly costs for domains, hosting and app stores are from the sources
          cited in those guides.
        </p>
      </Section>

      <CTA
        title="Want a number you can hold me to?"
        body="Send me what you want to build. I reply with a written quote and what it includes, or tell you if a cheaper option would do the job."
        primary={{ label: "Ask for a quote", href: "/contact" }}
        context={CALC_ROUTE}
      />
    </>
  );
}
