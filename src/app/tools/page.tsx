import type { Metadata } from "next";
import Link from "next/link";
import type { Route } from "next";
import { buildMetadata } from "@/lib/seo";
import { breadcrumbSchema, itemListSchema } from "@/lib/schema";
import { FREE_TOOLS, TOOL_GROUPS, TOOLS_ROUTE } from "@/content/tools/index";
import { getService } from "@/content/services/index";
import JsonLd from "@/components/seo/JsonLd";
import Container from "@/components/ui/Container";
import Section from "@/components/ui/Section";
import Heading from "@/components/ui/Heading";
import Eyebrow from "@/components/ui/Eyebrow";
import CTA from "@/components/ui/CTA";
import ToolCard from "@/components/tools/ToolCard";

const META = {
  title: "Free Website, SEO and AI Search Tools for Nepal",
  description:
    "Free tools for businesses in Nepal: a website and app cost calculator, .np domain cover letter, store policy generator, AI search checker and more. No sign-up.",
};

export const metadata: Metadata = buildMetadata({
  title: META.title,
  description: META.description,
  path: TOOLS_ROUTE,
  keywords: [
    "free website tools Nepal",
    "np domain cover letter generator",
    "website cost calculator",
    "llms.txt generator",
    "FAQ schema generator",
    "AI search checker",
  ],
});

/**
 * /tools: every free tool, grouped by the job it helps with. Each card names
 * the service it leads into, because these tools exist to start a
 * conversation, not to replace one.
 */
export default function ToolsPage() {
  return (
    <>
      <JsonLd
        data={itemListSchema(FREE_TOOLS.map((t) => ({ name: t.name, path: t.route, description: t.summary })))}
        id="ld-tools-list"
      />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Free tools", path: TOOLS_ROUTE },
        ])}
        id="ld-tools-breadcrumb"
      />

      <section className="pt-14 pb-10 md:pt-20">
        <Container>
          <Eyebrow className="mb-5">Free tools</Eyebrow>
          <Heading level={1} size="xl" className="mb-5 max-w-3xl">
            Free tools for getting your business online
          </Heading>
          <p className="max-w-2xl text-lg leading-relaxed text-muted">
            {FREE_TOOLS.length} tools I built for the questions clients ask me most. They are free, need no sign-up, and
            what you type stays in your browser unless a tool says otherwise.
          </p>
        </Container>
      </section>

      {TOOL_GROUPS.map((g) => {
        const tools = FREE_TOOLS.filter((t) => t.group === g.id);
        if (!tools.length) return null;
        return (
          <Section key={g.id} border="top" size="md" label={g.label}>
            <p className="mb-6 max-w-2xl leading-relaxed text-muted">{g.intro}</p>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {tools.map((t) => (
                <ToolCard key={t.slug} tool={t} headingLevel={2} />
              ))}
            </div>
            {(() => {
              const services = [...new Set(tools.map((t) => t.services[0]))]
                .map((slug) => getService(slug))
                .filter((s) => s !== undefined);
              return services.length ? (
                <p className="mt-6 text-sm text-muted">
                  Rather have it done for you? See{" "}
                  {services.map((s, i) => (
                    <span key={s.slug}>
                      {i > 0 && (i === services.length - 1 ? " or " : ", ")}
                      <Link href={`/services/${s.slug}` as Route} className="font-medium text-primary hover:underline">
                        {s.name.toLowerCase()}
                      </Link>
                    </span>
                  ))}
                  .
                </p>
              ) : null;
            })()}
          </Section>
        );
      })}

      <CTA
        title="Need more than a tool?"
        body="Tell me what you are trying to get done. I will say whether a free tool is enough, or what it would take to do it properly."
        context={TOOLS_ROUTE}
      />
    </>
  );
}
