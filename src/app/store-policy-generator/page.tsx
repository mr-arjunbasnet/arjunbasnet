import type { Metadata } from "next";
import Link from "next/link";
import type { Route } from "next";
import { buildMetadata } from "@/lib/seo";
import { breadcrumbSchema, faqPageSchema, webPageSchema } from "@/lib/schema";
import {
  STORE_POLICY_CHECKED_ON,
  STORE_POLICY_FAQS,
  STORE_POLICY_META,
  STORE_POLICY_ROUTE,
  STORE_POLICY_RULES,
  STORE_POLICY_SOURCES,
} from "@/content/store-policy/index";
import JsonLd from "@/components/seo/JsonLd";
import Container from "@/components/ui/Container";
import Section from "@/components/ui/Section";
import Heading from "@/components/ui/Heading";
import CTA from "@/components/ui/CTA";
import StorePolicyGenerator from "@/components/tools/StorePolicyGenerator";

export const metadata: Metadata = buildMetadata({
  title: STORE_POLICY_META.title,
  description: STORE_POLICY_META.description,
  path: STORE_POLICY_ROUTE,
  keywords: STORE_POLICY_META.keywords,
});

const checkedOn = new Date(STORE_POLICY_CHECKED_ON).toLocaleDateString("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export default function StorePolicyGeneratorPage() {
  return (
    <>
      <JsonLd
        data={webPageSchema({
          name: STORE_POLICY_META.title,
          description: STORE_POLICY_META.description,
          path: STORE_POLICY_ROUTE,
          datePublished: STORE_POLICY_CHECKED_ON,
          dateModified: STORE_POLICY_CHECKED_ON,
        })}
        id="ld-store-policy-page"
      />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Free tools", path: "/tools" },
          { name: "Store policy generator", path: STORE_POLICY_ROUTE },
        ])}
        id="ld-store-policy-breadcrumb"
      />
      <JsonLd data={faqPageSchema(STORE_POLICY_FAQS)} id="ld-store-policy-faq" />

      <section className="pt-14 pb-10 md:pt-20">
        <Container>
          <Heading level={1} size="xl" className="mb-5 max-w-3xl">
            Privacy and return policy generator for online stores in Nepal
          </Heading>
          <p className="max-w-2xl text-lg leading-relaxed text-muted">
            Nepal&rsquo;s e-commerce Directive asks for a privacy policy and a return policy before a store can list with
            the Department. Fill in your details and get both as a plain-English draft, written from the Act and the
            Directive.
          </p>
          <p className="mt-4 max-w-2xl leading-relaxed text-muted">
            For everything else the law asks of a store, use the{" "}
            <Link href={"/ecommerce-rules-checker" as Route} className="font-medium text-primary hover:underline">
              online store rules checker
            </Link>
            .
          </p>
        </Container>
      </section>

      <Section size="md" border="top">
        <StorePolicyGenerator />
      </Section>

      <Section border="top" size="md" label="What the law asks">
        <ul className="max-w-3xl space-y-3">
          {STORE_POLICY_RULES.map((r) => (
            <li key={r.ref + r.text} className="leading-relaxed text-muted">
              {r.text} <span className="text-sm text-fg">({r.ref})</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section border="top" size="md" label="Questions">
        <div className="max-w-3xl space-y-8">
          {STORE_POLICY_FAQS.map((f) => (
            <div key={f.id}>
              <h2 className="text-xl font-bold text-fg">{f.question}</h2>
              <p className="mt-2 leading-relaxed text-muted">{f.answer}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section border="top" size="md" label="Sources">
        <ul className="space-y-3">
          {STORE_POLICY_SOURCES.map((s) => (
            <li key={s.url} className="leading-relaxed text-muted">
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline">
                {s.label}
              </a>
              , {s.publisher}
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-2xl text-sm leading-relaxed text-muted">
          Checked against the official texts on {checkedOn}. This is a web developer&rsquo;s draft, not legal advice: it
          leaves out duties specific to marketplaces and to licensed goods such as medicine and food. Where it and the law
          differ, the law wins.
        </p>
      </Section>

      <CTA
        title="Want the store itself to meet the rules?"
        body="The policies are the easy part. Send me your store's address and I will tell you which of the other requirements are small edits and which need development, with a price for each."
        primary={{ label: "Ask about your store", href: "/contact?service=ecommerce-development" }}
        context={STORE_POLICY_ROUTE}
      />
    </>
  );
}
