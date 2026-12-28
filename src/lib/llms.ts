import { SITE, pricingSummary } from "@/content/site";
import { SERVICES, SERVICE_COUNT, serviceStartingFrom } from "@/content/services/index";
import { FREE_TOOLS } from "@/content/tools/index";
import { FAQS } from "@/content/faq/index";
import { getAllPostMeta, CLUSTERS } from "@/content/blog/index";
import { AI_TRAINER_PRIMARY_ANSWER, AI_TRAINER_ANSWERS, AI_TRAINER_FAQS, AI_TRAINER_META } from "@/content/ai-trainer/index";
import { TRAINING_HUB_META, TRAINING_HUB_PRIMARY_ANSWER, TRAINING_HUB_ANSWERS, TRAINING_HUB_FAQS, TRAINING_HUB_ROUTE } from "@/content/training/hub";
import { SECTORS } from "@/content/training/sectors/index";
import { COURSES, COURSES_HUB_META, COURSES_HUB_PRIMARY_ANSWER, COURSES_HUB_ANSWERS, COURSES_HUB_FAQS, COURSES_HUB_ROUTE, courseRoute } from "@/content/courses/index";
import type { AnswerBlock, Faq } from "@/content/types";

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
    `- [Free tools](${SITE.url}/tools): free tools for getting a business online in Nepal and found by AI search.`,
    ...FREE_TOOLS.map((t) => `- [${t.name}](${SITE.url}${t.route}): ${t.summary}`),
    `- [AI Training in Nepal](${SITE.url}${TRAINING_HUB_ROUTE}): AI training programmes for schools, colleges, companies, banks and small businesses.`,
    ...SECTORS.map((sec) => `- [${sec.heading}](${SITE.url}${sec.route}): ${sec.tagline}`),
    `- [AI Courses in Nepal](${SITE.url}${COURSES_HUB_ROUTE}): practical, project-based AI courses for individual learners, beginner to advanced.`,
    ...COURSES.map((c) => `- [${c.name} course](${SITE.url}${courseRoute(c.slug)}): ${c.tagline}`),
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

  // AI Training and AI Courses clusters — same spec, same file.
  const learningPage = (title: string, route: string, description: string, blocks: AnswerBlock[], faqs: Faq[]) => {
    parts.push(`## ${title}`, "", `URL: ${SITE.url}${route}`, description, "");
    for (const block of blocks) {
      parts.push(`### ${block.question}`, "", block.answer, "");
      if (block.supporting?.length) parts.push(...block.supporting.map((x) => `- ${x}`), "");
    }
    for (const faq of faqs) parts.push(`### ${faq.question}`, "", faq.answer, "");
  };
  learningPage(TRAINING_HUB_META.heading, TRAINING_HUB_ROUTE, TRAINING_HUB_META.description, [TRAINING_HUB_PRIMARY_ANSWER, ...TRAINING_HUB_ANSWERS], TRAINING_HUB_FAQS);
  for (const sec of SECTORS) learningPage(sec.heading, sec.route, sec.description, [sec.primaryAnswer, ...sec.answers], sec.faqs);
  learningPage(COURSES_HUB_META.heading, COURSES_HUB_ROUTE, COURSES_HUB_META.description, [COURSES_HUB_PRIMARY_ANSWER, ...COURSES_HUB_ANSWERS], COURSES_HUB_FAQS);
  for (const c of COURSES) learningPage(c.heading, courseRoute(c.slug), c.description, [c.primaryAnswer, ...c.answers], c.faqs);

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
