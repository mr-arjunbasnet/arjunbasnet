import type { Metadata } from "next";
import Link from "next/link";
import type { Route } from "next";
import { buildMetadata } from "@/lib/seo";
import { breadcrumbSchema, faqPageSchema, webPageSchema } from "@/lib/schema";
import {
  FAQ_SCHEMA_FAQS,
  FAQ_TOOL_CHECKED_ON,
  FAQ_TOOL_META,
  FAQ_TOOL_ROUTE,
  FAQ_TOOL_SOURCES,
} from "@/content/faq-schema-tool/index";
import JsonLd from "@/components/seo/JsonLd";
import Container from "@/components/ui/Container";
import Section from "@/components/ui/Section";
import Heading from "@/components/ui/Heading";
import CTA from "@/components/ui/CTA";
import FaqSchemaGenerator from "@/components/tools/FaqSchemaGenerator";

export const metadata: Metadata = buildMetadata({
  title: FAQ_TOOL_META.title,
  description: FAQ_TOOL_META.description,
  path: FAQ_TOOL_ROUTE,
  keywords: FAQ_TOOL_META.keywords,
});

const checkedOn = new Date(FAQ_TOOL_CHECKED_ON).toLocaleDateString("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export default function FaqSchemaGeneratorPage() {
  return (
    <>
      <JsonLd
        data={webPageSchema({
          name: FAQ_TOOL_META.title,
          description: FAQ_TOOL_META.description,
          path: FAQ_TOOL_ROUTE,
          datePublished: FAQ_TOOL_CHECKED_ON,
          dateModified: FAQ_TOOL_CHECKED_ON,
        })}
        id="ld-faq-tool-page"
      />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Free tools", path: "/tools" },
          { name: "FAQ schema generator", path: FAQ_TOOL_ROUTE },
        ])}
        id="ld-faq-tool-breadcrumb"
      />
      <JsonLd data={faqPageSchema(FAQ_SCHEMA_FAQS)} id="ld-faq-tool-faq" />

      <section className="pt-14 pb-10 md:pt-20">
        <Container>
          <Heading level={1} size="xl" className="mb-5 max-w-3xl">
            FAQ schema generator
          </Heading>
          <p className="max-w-2xl text-lg leading-relaxed text-muted">
            Type the questions and answers that are on your page, and copy the FAQPage JSON-LD to paste into it. Google
            stopped showing FAQ rich results in May 2026, so this markup will not change how your listing looks. It still
            states your answers in a form machines can read.
          </p>
        </Container>
      </section>

      <Section size="md" border="top">
        <FaqSchemaGenerator />
      </Section>

      <Section border="top" size="md" label="Questions">
        <div className="max-w-3xl space-y-8">
          {FAQ_SCHEMA_FAQS.map((f) => (
            <div key={f.id}>
              <h2 className="text-xl font-bold text-fg">{f.question}</h2>
              <p className="mt-2 leading-relaxed text-muted">{f.answer}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section border="top" size="md" label="Sources">
        <ul className="space-y-3">
          {FAQ_TOOL_SOURCES.map((s) => (
            <li key={s.url} className="leading-relaxed text-muted">
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline">
                {s.label}
              </a>
              , {s.publisher}
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-2xl text-sm leading-relaxed text-muted">
          Google&rsquo;s position last checked on {checkedOn}. More free tools are on the{" "}
          <Link href={"/tools" as Route} className="font-medium text-primary hover:underline">
            free tools page
          </Link>
          .
        </p>
      </Section>

      <CTA
        title="Want your answers quoted by AI assistants?"
        body="Markup is the last step. I find the questions your customers ask, write answers an assistant can lift whole, and make sure the pages can be reached."
        primary={{ label: "Ask about answer engine optimisation", href: "/contact?service=answer-engine-optimization" }}
        context={FAQ_TOOL_ROUTE}
      />
    </>
  );
}
