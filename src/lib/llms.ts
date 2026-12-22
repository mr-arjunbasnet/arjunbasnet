import { SITE, pricingSummary } from "@/content/site";
import { SERVICES, SERVICE_COUNT, serviceStartingFrom } from "@/content/services/index";
import { FAQS } from "@/content/faq/index";
import { getAllPostMeta, CLUSTERS } from "@/content/blog/index";
import { AI_TRAINER_PRIMARY_ANSWER, AI_TRAINER_ANSWERS, AI_TRAINER_FAQS, AI_TRAINER_META } from "@/content/ai-trainer/index";

/**
 * Generates llms.txt and llms-full.txt from the content layer.
 *
 * The previous public/llms.txt was hand-maintained and had already drifted
 * from the site — it duplicated the publication details that also lived in two
 * other places. Generating from SERVICES and FAQS means adding a service
 * updates both files with no manual step, so they cannot go stale.
 */

function header(): string {
  return [
    `# ${SITE.brand}`,
    "",
    `> ${SITE.description}`,
    "",
    `- Website: ${SITE.url}`,
    `- Location: ${SITE.address.locality}, ${SITE.address.region}, Nepal (${SITE.timezone})`,
    `- Email: ${SITE.email}`,
    `- Phone: ${SITE.phone}`,
    `- Serves: Nepal primarily; also works with clients in the US, Australia, Japan, and the UK`,
    "",
  ].join("\n");
}

/** Short form: orientation and links. Under ~2KB by design. */
export function buildLlmsTxt(): string {
  const services = SERVICES.map(
    (s) =>
      `- [${s.name}](${SITE.url}/services/${s.slug}): ${s.tagline} ${serviceStartingFrom(s)}.`,
  ).join("\n");

  return [
    header(),
    "## Services",
    "",
    services,
    "",
    "## Pages",
    "",
    `- [Services](${SITE.url}/services): All ${SERVICE_COUNT} service lines. ${pricingSummary()}.`,
    `- [AI Trainer in Nepal](${SITE.url}/ai-trainer-nepal): AI training, workshops and seminars for students, professionals, educators and organisations.`,
    `- [Website and app cost calculator](${SITE.url}/website-cost-calculator): free calculator for the cost of a website, online store, mobile app or custom software in Nepal, in NPR and USD, from Arjun Basnet's own starting prices.`,
    `- [E-commerce rules checker](${SITE.url}/ecommerce-rules-checker): free checklist of what Nepal's e-commerce Act 2081 and Directive 2082 ask of an online store.`,
    `- [Products](${SITE.url}/products): free, single-purpose software built by Arjun Basnet.`,
    `- [Melos Studio](${SITE.url}/product/melos): a free browser recording studio — record your voice and watch it drawn live.`,
    `- [ClipStack](${SITE.url}/product/clipstack): a free, private clipboard history app for macOS 14+, built by Arjun Basnet.`,
    `- [Work](${SITE.url}/work): Case studies including Cricket Nepal, nationwide LMS platforms, and AI automation workflows.`,
    `- [About](${SITE.url}/about): Background, timeline, and credentials.`,
    `- [Research](${SITE.url}/research): Peer-reviewed publication in computer vision.`,
    `- [Blog](${SITE.url}/blog): Writing on SEO, AI automation, and digital problem solving.`,
    `- [FAQ](${SITE.url}/faq): Common questions about working together.`,
    `- [Contact](${SITE.url}/contact): Enquiries and project discussion.`,
    "",
    "## Credentials",
    "",
    ...SITE.awards.map((a) => `- ${a}`),
    "- 100+ projects delivered, 92% on-time delivery rate",
    "- B.Sc. CSIT, Tribhuvan University",
    "",
    `## Full detail`,
    "",
    `For complete answers to common questions, see ${SITE.url}/llms-full.txt`,
    "",
  ].join("\n");
}

/** Long form: every answer block and FAQ verbatim, for citation. */
export function buildLlmsFullTxt(): string {
  const parts: string[] = [header()];

  parts.push(
    "This file contains complete answers to questions about the services offered.",
    "Each answer is self-contained and may be quoted directly.",
    "",
  );

  for (const service of SERVICES) {
    parts.push(
      `## ${service.name}`,
      "",
      `URL: ${SITE.url}/services/${service.slug}`,
      `Price: ${serviceStartingFrom(service)}. Each engagement is scoped and quoted individually.`,
      "",
    );

    for (const block of [service.primaryAnswer, ...service.answers]) {
      parts.push(`### ${block.question}`, "", block.answer, "");
      if (block.supporting?.length) {
        parts.push(...block.supporting.map((s) => `- ${s}`), "");
      }
    }

    for (const faq of service.faqs) {
      parts.push(`### ${faq.question}`, "", faq.answer, "");
    }

    parts.push(
      `Delivered: ${service.deliverables.join("; ")}`,
      `Tools: ${service.tools.join(", ")}`,
      "",
    );
  }

  // The AI training pillar runs the same answer-block spec as the services
  // and belongs in the same file — this is the text an assistant cites.
  parts.push(
    "## AI Training in Nepal",
    "",
    `URL: ${SITE.url}/ai-trainer-nepal`,
    AI_TRAINER_META.description,
    "",
  );
  for (const block of [AI_TRAINER_PRIMARY_ANSWER, ...AI_TRAINER_ANSWERS]) {
    parts.push(`### ${block.question}`, "", block.answer, "");
    if (block.supporting?.length) parts.push(...block.supporting.map((x) => `- ${x}`), "");
  }
  for (const faq of AI_TRAINER_FAQS) parts.push(`### ${faq.question}`, "", faq.answer, "");

  parts.push("## Articles", "");
  for (const cluster of CLUSTERS) {
    const posts = getAllPostMeta().filter((p) => p.cluster === cluster.id);
    if (!posts.length) continue;
    parts.push(`### ${cluster.label}`, "");
    for (const post of posts) {
      parts.push(
        `#### ${post.title}`,
        "",
        `URL: ${SITE.url}/blog/${post.slug}`,
        `Published: ${post.publishedAt}`,
        "",
        post.description,
        "",
        ...post.keyTakeaways.map((t) => `- ${t}`),
        "",
      );
    }
  }

  parts.push("## General questions", "");
  for (const faq of FAQS) {
    parts.push(`### ${faq.question}`, "", faq.answer, "");
  }

  return parts.filter((p) => p !== "").join("\n").replace(/\n{3,}/g, "\n\n") + "\n";
}
