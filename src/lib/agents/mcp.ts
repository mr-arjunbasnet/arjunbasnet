import { SITE, absoluteUrl } from "@/content/site";
import { SERVICES, getService, serviceStartingFrom } from "@/content/services/index";
import { AI_TRAINER_META, AI_TRAINER_PRIMARY_ANSWER, AI_TRAINER_ROUTE } from "@/content/ai-trainer/index";
import { buildLlmsTxt, buildLlmsFullTxt } from "@/lib/llms";
import { AGENT_API_VERSION, AGENT_DESCRIPTION, CORS_HEADERS } from "./meta";
import { AGENT_TOOLS } from "./tools";
import { searchMarkdown } from "./search";
import { bookingOptions, requestAppointment, TRAINING_SLUG } from "./booking";

/*
 * MCP server at /mcp — Streamable HTTP, stateless, JSON responses (no SSE,
 * no sessions). Every tool reads the content layer except
 * request_appointment, which sends an enquiry email (booking.ts).
 */

export const MCP_PROTOCOL_VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];

export const MCP_SERVER_INFO = { name: "arjun-basnet", title: `${SITE.name} — services and booking`, version: AGENT_API_VERSION };

export const MCP_INSTRUCTIONS = `${AGENT_DESCRIPTION} Use search_site or list_services to answer questions, get_booking_options to show how to book, and request_appointment only when the user has asked to book and supplied their name and email.`;

type Rpc = { jsonrpc?: string; id?: string | number | null; method?: string; params?: Record<string, unknown> };
type Ctx = { ip: string; channel: "mcp" | "webmcp" };

const ok = (id: Rpc["id"], result: unknown) => ({ jsonrpc: "2.0", id, result });
const fail = (id: Rpc["id"], code: number, message: string) => ({ jsonrpc: "2.0", id: id ?? null, error: { code, message } });
const text = (t: string, structured?: unknown, isError = false) => ({
  content: [{ type: "text", text: t }],
  ...(structured ? { structuredContent: structured } : {}),
  ...(isError ? { isError: true } : {}),
});

function serviceList() {
  return [
    ...SERVICES.map((s) => ({ slug: s.slug, name: s.name, summary: s.tagline, startingFrom: serviceStartingFrom(s), url: absoluteUrl(`/services/${s.slug}`) })),
    { slug: TRAINING_SLUG, name: "AI Training", summary: AI_TRAINER_META.description, startingFrom: "Quoted per session", url: absoluteUrl(AI_TRAINER_ROUTE) },
  ];
}

function serviceMarkdown(slug: string): string | null {
  if (slug === TRAINING_SLUG) {
    return [`# ${AI_TRAINER_META.title}`, "", absoluteUrl(AI_TRAINER_ROUTE), "", `## ${AI_TRAINER_PRIMARY_ANSWER.question}`, "", AI_TRAINER_PRIMARY_ANSWER.answer].join("\n");
  }
  const s = getService(slug);
  if (!s) return null;
  return [
    `# ${s.name}`,
    "",
    `${s.tagline} ${serviceStartingFrom(s)}.`,
    `Page: ${absoluteUrl(`/services/${s.slug}`)}`,
    "",
    `## ${s.primaryAnswer.question}`,
    "",
    s.primaryAnswer.answer,
    "",
    "## Deliverables",
    "",
    ...s.deliverables.map((d) => `- ${d}`),
    "",
    "## Process",
    "",
    ...s.process.map((p, i) => `${i + 1}. **${p.title}**: ${p.description}`),
    "",
    "## Questions",
    "",
    ...s.faqs.flatMap((f) => [`**${f.question}**`, "", f.answer, ""]),
    `Book a consultation: ${SITE.calendarUrl}`,
  ].join("\n");
}

async function callTool(name: string, args: Record<string, unknown>, ctx: Ctx) {
  switch (name) {
    case "search_site": {
      const q = typeof args.query === "string" ? args.query.slice(0, 200).trim() : "";
      return q ? text(searchMarkdown(q)) : text("query is required.", undefined, true);
    }
    case "list_services": {
      const services = serviceList();
      return text(services.map((s) => `- ${s.name} (${s.slug}): ${s.summary} ${s.startingFrom}. ${s.url}`).join("\n"), { services });
    }
    case "get_service": {
      const md = serviceMarkdown(String(args.slug ?? ""));
      return md ? text(md) : text(`Unknown slug. Valid slugs: ${serviceList().map((s) => s.slug).join(", ")}.`, undefined, true);
    }
    case "get_booking_options": {
      const b = bookingOptions();
      return text(JSON.stringify(b, null, 2), b);
    }
    case "request_appointment": {
      const r = await requestAppointment(args, ctx.channel, ctx.ip).catch((err) => {
        console.error("mcp request_appointment failed:", err);
        return { ok: false as const, status: 500, error: `Could not send the request. Book directly at ${SITE.calendarUrl}.` };
      });
      return r.ok ? text(r.summary, { status: "requested", bookingUrl: SITE.calendarUrl }) : text(r.error, undefined, true);
    }
    default:
      return null;
  }
}

const RESOURCES = [
  { uri: absoluteUrl("/llms.txt"), name: "llms.txt", title: "Site overview for language models", mimeType: "text/plain", read: buildLlmsTxt },
  { uri: absoluteUrl("/llms-full.txt"), name: "llms-full.txt", title: "Full answers to common questions", mimeType: "text/plain", read: buildLlmsFullTxt },
];

async function dispatch(msg: Rpc, ctx: Ctx) {
  const { id, method, params = {} } = msg;
  switch (method) {
    case "initialize": {
      const asked = String(params.protocolVersion ?? "");
      return ok(id, {
        protocolVersion: MCP_PROTOCOL_VERSIONS.includes(asked) ? asked : MCP_PROTOCOL_VERSIONS[0],
        capabilities: { tools: { listChanged: false }, resources: { listChanged: false, subscribe: false } },
        serverInfo: MCP_SERVER_INFO,
        instructions: MCP_INSTRUCTIONS,
      });
    }
    case "ping":
      return ok(id, {});
    case "tools/list":
      return ok(id, { tools: AGENT_TOOLS });
    case "tools/call": {
      const result = await callTool(String(params.name ?? ""), (params.arguments as Record<string, unknown>) ?? {}, ctx);
      return result ? ok(id, result) : fail(id, -32602, `Unknown tool: ${String(params.name)}`);
    }
    case "resources/list":
      return ok(id, { resources: RESOURCES.map((r) => ({ uri: r.uri, name: r.name, title: r.title, mimeType: r.mimeType })) });
    case "resources/templates/list":
      return ok(id, { resourceTemplates: [] });
    case "resources/read": {
      const r = RESOURCES.find((x) => x.uri === params.uri);
      return r ? ok(id, { contents: [{ uri: r.uri, mimeType: r.mimeType, text: r.read() }] }) : fail(id, -32002, "Resource not found");
    }
    case "prompts/list":
      return ok(id, { prompts: [] });
    default:
      return fail(id, -32601, `Method not found: ${String(method)}`);
  }
}

export async function handleMcp(req: Request, ip: string): Promise<Response> {
  const headers = { ...CORS_HEADERS, "Content-Type": "application/json", "Cache-Control": "no-store" };
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json(fail(null, -32700, "Parse error"), { status: 400, headers });
  }
  const channel = req.headers.get("x-agent-channel") === "webmcp" ? "webmcp" : "mcp";
  const batch = Array.isArray(body) ? (body as Rpc[]) : [body as Rpc];
  const out = [];
  for (const m of batch.slice(0, 20)) {
    if (!m || typeof m !== "object" || typeof m.method !== "string") { out.push(fail(null, -32600, "Invalid Request")); continue; }
    if (m.id === undefined) continue; // notification: no response
    out.push(await dispatch(m, { ip, channel }));
  }
  if (!out.length) return new Response(null, { status: 202, headers });
  return Response.json(Array.isArray(body) ? out : out[0], { headers });
}
