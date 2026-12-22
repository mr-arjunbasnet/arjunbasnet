import type { Metadata } from "next";
import Link from "next/link";
import type { Route } from "next";
import { buildMetadata } from "@/lib/seo";
import { breadcrumbSchema, webPageSchema } from "@/lib/schema";
import {
  RULES_CHECKED_ON,
  RULES_GUIDE_ROUTE,
  RULES_META,
  RULES_ROUTE,
  RULES_SOURCES,
  RULE_COUNT,
} from "@/content/ecommerce-rules/index";
import JsonLd from "@/components/seo/JsonLd";
import Container from "@/components/ui/Container";
import Section from "@/components/ui/Section";
import Heading from "@/components/ui/Heading";
import CTA from "@/components/ui/CTA";
import RulesChecker from "@/components/tools/RulesChecker";

export const metadata: Metadata = buildMetadata({
  title: RULES_META.title,
  description: RULES_META.description,
  path: RULES_ROUTE,
  keywords: RULES_META.keywords,
});

const checkedOn = new Date(RULES_CHECKED_ON).toLocaleDateString("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export default function RulesCheckerPage() {
  return (
    <>
      <JsonLd
        data={webPageSchema({
          name: RULES_META.title,
          description: RULES_META.description,
          path: RULES_ROUTE,
          datePublished: RULES_CHECKED_ON,
          dateModified: RULES_CHECKED_ON,
        })}
        id="ld-rules-page"
      />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "E-commerce rules checker", path: RULES_ROUTE },
        ])}
        id="ld-rules-breadcrumb"
      />

      <section className="pt-14 pb-10 md:pt-20">
        <Container>
          <Heading level={1} size="xl" className="mb-5 max-w-3xl">
            Does your online store meet Nepal&rsquo;s e-commerce rules?
          </Heading>
          <p className="max-w-2xl text-lg leading-relaxed text-muted">
            {RULE_COUNT} things the e-commerce Act of 2081 and the 2082 Directive ask of an online seller, in plain
            English. Trading without listing or without the required details can mean a fine of NPR 20,000 to 100,000.
          </p>
          <p className="mt-4 max-w-2xl leading-relaxed text-muted">
            For the background, who the law covers and the full penalties, read{" "}
            <Link href={RULES_GUIDE_ROUTE as Route} className="font-medium text-primary hover:underline">
              the guide to Nepal&rsquo;s e-commerce law
            </Link>
            . To draft the privacy and return policies the listing asks for, use the{" "}
            <Link href={"/store-policy-generator" as Route} className="font-medium text-primary hover:underline">
              store policy generator
            </Link>
            .
          </p>
        </Container>
      </section>

      <Section size="md" border="top">
        <RulesChecker />
      </Section>

      <Section border="top" size="md" label="Sources">
        <ul className="space-y-3">
          {RULES_SOURCES.map((s) => (
            <li key={s.url} className="leading-relaxed text-muted">
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline">
                {s.label}
              </a>
              , {s.publisher}
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-2xl text-sm leading-relaxed text-muted">
          Checked against the official Nepali texts on {checkedOn}. This is a web developer&rsquo;s checklist, not legal
          advice: it leaves out duties specific to marketplaces and to licensed goods such as medicine and food. Where
          it and the law differ, the law wins.
        </p>
      </Section>

      <CTA
        title="Want the gaps fixed?"
        body="Send me your store's address and the list above. I will tell you which items are small edits and which need development, with a price for each."
        primary={{ label: "Ask about your store", href: "/contact?service=ecommerce-development" }}
        context={RULES_ROUTE}
      />
    </>
  );
}
