import type { Metadata } from "next";
import Link from "next/link";
import type { Route } from "next";
import { buildMetadata } from "@/lib/seo";
import { breadcrumbSchema, faqPageSchema, webPageSchema } from "@/lib/schema";
import {
  AI_CHECK_CHECKED_ON,
  AI_CHECK_FAQS,
  AI_CHECK_META,
  AI_CHECK_ROUTE,
  AI_CHECK_SOURCES,
} from "@/content/ai-checker/index";
import { TOOLS_ROUTE } from "@/content/tools/index";
import JsonLd from "@/components/seo/JsonLd";
import Container from "@/components/ui/Container";
import Section from "@/components/ui/Section";
import Heading from "@/components/ui/Heading";
import CTA from "@/components/ui/CTA";
import AiSearchChecker from "@/components/tools/AiSearchChecker";

export const metadata: Metadata = buildMetadata({
  title: AI_CHECK_META.title,
  description: AI_CHECK_META.description,
  path: AI_CHECK_ROUTE,
  keywords: AI_CHECK_META.keywords,
});

const checkedOn = new Date(AI_CHECK_CHECKED_ON).toLocaleDateString("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export default function AiSearchCheckerPage() {
  return (
    <>
      <JsonLd
        data={webPageSchema({
          name: AI_CHECK_META.title,
          description: AI_CHECK_META.description,
          path: AI_CHECK_ROUTE,
          datePublished: AI_CHECK_CHECKED_ON,
          dateModified: AI_CHECK_CHECKED_ON,
        })}
        id="ld-aicheck-page"
      />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Free tools", path: TOOLS_ROUTE },
          { name: "AI search readiness checker", path: AI_CHECK_ROUTE },
        ])}
        id="ld-aicheck-breadcrumb"
      />
      <JsonLd data={faqPageSchema(AI_CHECK_FAQS)} id="ld-aicheck-faq" />

      <section className="pt-14 pb-10 md:pt-20">
        <Container>
          <Heading level={1} size="xl" className="mb-5 max-w-3xl">
            Can ChatGPT, Claude and Google&rsquo;s AI read your website?
          </Heading>
          <p className="max-w-2xl text-lg leading-relaxed text-muted">
            Enter your web address. The checker reads your home page the way an AI crawler does, without running
            JavaScript, and tells you what stops assistants from finding and citing you.
          </p>
        </Container>
      </section>

      <Section size="md" border="top">
        <AiSearchChecker />
      </Section>

      <Section border="top" size="md" label="Questions">
        <div className="max-w-3xl space-y-8">
          {AI_CHECK_FAQS.map((f) => (
            <div key={f.id}>
              <h2 className="text-xl font-bold text-fg">{f.question}</h2>
              <p className="mt-2 leading-relaxed text-muted">{f.answer}</p>
            </div>
          ))}
        </div>
        <p className="mt-8 max-w-2xl leading-relaxed text-muted">
          The full results of the 100-site test are in{" "}
          <Link href={"/blog/nepal-ai-search-readiness-2026" as Route} className="font-medium text-primary hover:underline">
            the AI search readiness study
          </Link>
          .
        </p>
      </Section>

      <Section border="top" size="md" label="Sources">
        <ul className="space-y-3">
          {AI_CHECK_SOURCES.map((s) => (
            <li key={s.url} className="leading-relaxed text-muted">
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline">
                {s.label}
              </a>
              , {s.publisher}
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-2xl text-sm leading-relaxed text-muted">
          Crawler names and purposes checked on {checkedOn}. The checker reads robots.txt as the published standard
          describes; a crawler&rsquo;s owner decides how it behaves. Speed is not measured here, because that needs a real
          browser.
        </p>
      </Section>

      <CTA
        title="Want to be the answer, not just readable?"
        body="Send me your address. I will tell you what stops AI assistants from citing you, and what it would take to fix."
        primary={{ label: "Ask about AI search", href: "/contact?service=generative-engine-optimization" }}
        context={AI_CHECK_ROUTE}
      />
    </>
  );
}
