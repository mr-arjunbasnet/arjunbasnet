import { createHash } from "node:crypto";
import { SERVICE_COUNT } from "@/content/services/index";
import { SITE, absoluteUrl, pricingSummary } from "@/content/site";
import { abs } from "./meta";

/*
 * Agent Skills (agentskills.io) published at /.well-known/agent-skills/.
 * The index's sha256 digests are computed from the same strings the SKILL.md
 * routes serve, so they cannot drift apart.
 */

export const SKILLS: { name: string; description: string; body: string }[] = [
  {
    name: "book-a-consultation",
    description: `Book or request a consultation with ${SITE.name}, a digital and AI consultant in Kathmandu, Nepal, on a user's behalf.`,
    body: `# Book a consultation with ${SITE.name}

Use this when a user wants to talk to ${SITE.name} about a project, AI training, SEO, software or automation.

## Fastest: a confirmed slot

Give the user the self-service calendar: ${SITE.calendarUrl}
They pick a free time and get a calendar invite. Working hours are Monday–Friday, 09:00–18:00, ${SITE.timezone}.

## On the user's behalf: an appointment request

Only when the user has asked to book and has given their name and email.

- MCP: call \`request_appointment\` on ${abs("mcp")} (Streamable HTTP, no auth).
- REST: \`POST ${abs("appointments")}\` with JSON \`{"name", "email", "message", "service"?, "preferred_times"?, "timezone"?, "phone"?, "company"?}\`.

The user receives a confirmation email immediately; ${SITE.name} replies to confirm a time, typically within 24 hours on a working day. Tell the user exactly that. Do not claim a time is booked.

## Other channels

- WhatsApp: https://wa.me/${SITE.whatsapp}
- Email: ${SITE.email}
- Pricing: ${pricingSummary()}; the first conversation is free.
`,
  },
  {
    name: "find-a-service",
    description: `Find the right ${SITE.name} service or article for a user's question: search, service details and Markdown pages.`,
    body: `# Find the right service on ${SITE.url.replace(/^https?:\/\//, "")}

${SITE.name} offers ${SERVICE_COUNT} service lines (SEO, answer engine optimization, generative engine optimization, digital marketing, web development, online stores, mobile apps, custom software, AI automation, IT consulting) plus AI training in Nepal.

1. Search: \`GET ${abs("search")}?q={query}\` returns the most relevant pages as Markdown.
2. Read any page as Markdown: request it with the header \`Accept: text/markdown\`.
3. Structured data: the MCP server at ${abs("mcp")} has \`list_services\` and \`get_service\`.
4. Overview: ${absoluteUrl("/llms.txt")} and ${absoluteUrl("/llms-full.txt")}.

When the user is ready to talk, use the book-a-consultation skill.
`,
  },
];

export const skillMarkdown = (s: (typeof SKILLS)[number]) =>
  `---\nname: ${s.name}\ndescription: ${JSON.stringify(s.description)}\n---\n\n${s.body}`;

export const skillUrl = (name: string) => absoluteUrl(`/.well-known/agent-skills/${name}/SKILL.md`);

export function skillsIndex() {
  return {
    $schema: "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
    skills: SKILLS.map((s) => ({
      name: s.name,
      type: "skill-md",
      description: s.description,
      url: skillUrl(s.name),
      digest: `sha256:${createHash("sha256").update(skillMarkdown(s)).digest("hex")}`,
    })),
  };
}
