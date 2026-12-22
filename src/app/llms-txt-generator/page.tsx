import type { Metadata } from "next";
import Link from "next/link";
import type { Route } from "next";
import { buildMetadata } from "@/lib/seo";
import { breadcrumbSchema, faqPageSchema, webPageSchema } from "@/lib/schema";
import {
  LLMS_TOOL_CHECKED_ON,
  LLMS_TOOL_META,
  LLMS_TOOL_ROUTE,
  LLMS_TOOL_SOURCES,
  LLMS_TXT_FAQS,
} from "@/content/llms-txt-tool/index";
import JsonLd from "@/components/seo/JsonLd";
import Container from "@/components/ui/Container";
import Section from "@/components/ui/Section";
import Heading from "@/components/ui/Heading";
import CTA from "@/components/ui/CTA";
import LlmsTxtGenerator from "@/components/tools/LlmsTxtGenerator";

export const metadata: Metadata = buildMetadata({
  title: LLMS_TOOL_META.title,
  description: LLMS_TOOL_META.description,
  path: LLMS_TOOL_ROUTE,
  keywords: LLMS_TOOL_META.keywords,
});

const checkedOn = new Date(LLMS_TOOL_CHECKED_ON).toLocaleDateString("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export default function LlmsTxtGeneratorPage() {
  return (
    <>
      <JsonLd
        data={webPageSchema({
          name: LLMS_TOOL_META.title,
          description: LLMS_TOOL_META.description,
          path: LLMS_TOOL_ROUTE,
          datePublished: LLMS_TOOL_CHECKED_ON,
          dateModified: LLMS_TOOL_CHECKED_ON,
        })}
        id="ld-llms-tool-page"
      />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Free tools", path: "/tools" },
          { name: "llms.txt generator", path: LLMS_TOOL_ROUTE },
        ])}
        id="ld-llms-tool-breadcrumb"
      />
      <JsonLd data={faqPageSchema(LLMS_TXT_FAQS)} id="ld-llms-tool-faq" />

      <section className="pt-14 pb-10 md:pt-20">
        <Container>
          <Heading level={1} size="xl" className="mb-5 max-w-3xl">
            llms.txt generator
          </Heading>
          <p className="max-w-2xl text-lg leading-relaxed text-muted">
            An llms.txt file tells AI assistants what your business does and which of your pages matter. Fill in the form
            and download a file in the format of the{" "}
            <a href="https://llmstxt.org/" target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline">
              llms.txt proposal
            </a>
            . For a live example, see{" "}
            <a href="/llms.txt" className="font-medium text-primary hover:underline">
              this site&rsquo;s own llms.txt
            </a>
            .
          </p>
        </Container>
      </section>

      <Section size="md" border="top">
        <LlmsTxtGenerator />
      </Section>

      <Section border="top" size="md" label="Questions">
        <div className="max-w-3xl space-y-8">
          {LLMS_TXT_FAQS.map((f) => (
            <div key={f.id}>
              <h2 className="text-xl font-bold text-fg">{f.question}</h2>
              <p className="mt-2 leading-relaxed text-muted">{f.answer}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section border="top" size="md" label="Sources">
        <ul className="space-y-3">
          {LLMS_TOOL_SOURCES.map((s) => (
            <li key={s.url} className="leading-relaxed text-muted">
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline">
                {s.label}
              </a>
              , {s.publisher}
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-2xl text-sm leading-relaxed text-muted">
          Format checked against version 2.1 of the proposal on {checkedOn}. More free tools are on the{" "}
          <Link href={"/tools" as Route} className="font-medium text-primary hover:underline">
            free tools page
          </Link>
          .
        </p>
      </Section>

      <CTA
        title="Want AI assistants to recommend you?"
        body="An llms.txt file is one small step. I check what ChatGPT, Claude, Perplexity and Google's AI can reach and say about your business, then fix what stops them citing you."
        primary={{ label: "Ask about AI search", href: "/contact?service=generative-engine-optimization" }}
        context={LLMS_TOOL_ROUTE}
      />
    </>
  );
}
