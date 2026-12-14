import { SITE, absoluteUrl } from "@/content/site";
import { AGENT_API_VERSION, AGENT_DESCRIPTION, abs, AGENT_PATHS } from "./meta";
import { AGENT_TOOLS } from "./tools";
import { MCP_INSTRUCTIONS, MCP_PROTOCOL_VERSIONS, MCP_SERVER_INFO } from "./mcp";
import { SKILLS } from "./skills";

/* Builders for every agent discovery document. Routes in src/app only serve these. */

const host = SITE.url.replace(/^https?:\/\//, "");

/** RFC 9727 API catalog (application/linkset+json). */
export function apiCatalog() {
  const docs = [{ href: abs("docs"), type: "text/markdown" }];
  const desc = [{ href: abs("openapi"), type: "application/vnd.oai.openapi+json;version=3.1" }];
  const status = [{ href: abs("health"), type: "application/json" }];
  return {
    linkset: [
      { anchor: abs("appointments"), "service-desc": desc, "service-doc": docs, status },
      { anchor: abs("search"), "service-desc": desc, "service-doc": docs, status },
      { anchor: abs("mcp"), "service-desc": [{ href: abs("serverCard"), type: "application/json" }], "service-doc": docs, status },
      { anchor: abs("a2a"), "service-desc": [{ href: abs("agentCard"), type: "application/json" }], "service-doc": docs, status },
    ],
  };
}

export function openApi() {
  const err = { description: "Error", content: { "application/json": { schema: { type: "object", properties: { error: { type: "string" } } } } } };
  return {
    openapi: "3.1.0",
    info: {
      title: `${SITE.name} agent API`,
      version: AGENT_API_VERSION,
      description: `${AGENT_DESCRIPTION} No authentication. Rate limited per IP.`,
      contact: { name: SITE.name, email: SITE.email, url: SITE.url },
    },
    servers: [{ url: SITE.url }],
    paths: {
      [AGENT_PATHS.search]: {
        get: {
          operationId: "searchSite",
          summary: "Search the site",
          parameters: [{ name: "q", in: "query", required: true, schema: { type: "string", maxLength: 200 }, description: "Keywords or a natural-language question." }],
          responses: { "200": { description: "Matching pages, as Markdown.", content: { "text/markdown": { schema: { type: "string" } } } }, "400": { description: "Missing query." } },
        },
      },
      [AGENT_PATHS.appointments]: {
        post: {
          operationId: "requestAppointment",
          summary: "Request a consultation appointment",
          description: `Sends ${SITE.name} an appointment request on the user's behalf. The user gets a confirmation email; a time is confirmed by email. For an instant slot use ${SITE.calendarUrl}.`,
          requestBody: {
            required: true,
            content: { "application/json": { schema: AGENT_TOOLS.find((t) => t.name === "request_appointment")!.inputSchema } },
          },
          responses: {
            "200": { description: "Request sent.", content: { "application/json": { schema: { type: "object", properties: { status: { type: "string", enum: ["requested"] }, message: { type: "string" }, bookingUrl: { type: "string", format: "uri" } } } } } },
            "400": err,
            "429": err,
          },
        },
      },
      [AGENT_PATHS.health]: {
        get: { operationId: "health", summary: "Health check", responses: { "200": { description: "OK", content: { "application/json": { schema: { type: "object", properties: { status: { type: "string" } } } } } } } },
      },
      [AGENT_PATHS.mcp]: {
        post: { operationId: "mcp", summary: "MCP server (Streamable HTTP, JSON-RPC 2.0)", externalDocs: { url: abs("serverCard") }, requestBody: { required: true, content: { "application/json": { schema: { type: "object" } } } }, responses: { "200": { description: "JSON-RPC response" }, "202": { description: "Notification accepted" } } },
      },
      [AGENT_PATHS.a2a]: {
        post: { operationId: "a2a", summary: "A2A agent (JSON-RPC 2.0)", externalDocs: { url: abs("agentCard") }, requestBody: { required: true, content: { "application/json": { schema: { type: "object" } } } }, responses: { "200": { description: "JSON-RPC response" } } },
      },
    },
  };
}

/** MCP Server Card (SEP-1649). */
export function mcpServerCard() {
  return {
    $schema: "https://static.modelcontextprotocol.io/schemas/mcp-server-card/v1.json",
    version: "1.0",
    protocolVersion: MCP_PROTOCOL_VERSIONS[0],
    serverInfo: MCP_SERVER_INFO,
    description: AGENT_DESCRIPTION,
    iconUrl: absoluteUrl("/apple-icon.png"),
    documentationUrl: abs("docs"),
    transport: { type: "streamable-http", endpoint: abs("mcp") },
    capabilities: { tools: { listChanged: false }, resources: { listChanged: false, subscribe: false } },
    authentication: { required: false, schemes: [] },
    instructions: MCP_INSTRUCTIONS,
    tools: AGENT_TOOLS.map(({ name, title, description, inputSchema, annotations }) => ({ name, title, description, inputSchema, annotations })),
    resources: [
      { uri: absoluteUrl("/llms.txt"), name: "llms.txt", mimeType: "text/plain" },
      { uri: absoluteUrl("/llms-full.txt"), name: "llms-full.txt", mimeType: "text/plain" },
    ],
    prompts: [],
  };
}

/** A2A Agent Card: v1.0 fields (supportedInterfaces) plus the v0.3 ones (url, preferredTransport). */
export function agentCard() {
  return {
    protocolVersion: "0.3.0",
    name: `${SITE.name} — enquiry assistant`,
    description: `Answers questions about ${SITE.name}'s services, AI training, pricing and how to book, grounded only in the content of ${host}.`,
    version: AGENT_API_VERSION,
    url: abs("a2a"),
    preferredTransport: "JSONRPC",
    supportedInterfaces: [
      { url: abs("a2a"), protocolBinding: "JSONRPC", protocolVersion: "1.0" },
      { url: abs("a2a"), protocolBinding: "JSONRPC", protocolVersion: "0.3" },
    ],
    provider: { organization: SITE.name, url: SITE.url },
    iconUrl: absoluteUrl("/apple-icon.png"),
    documentationUrl: abs("docs"),
    capabilities: { streaming: false, pushNotifications: false, stateTransitionHistory: false },
    defaultInputModes: ["text/plain"],
    defaultOutputModes: ["text/plain", "text/markdown"],
    skills: [
      { id: "services", name: "Services and pricing", description: "Which of the nine service lines fits a problem, what each includes, and where pricing starts.", tags: ["seo", "ai automation", "web development", "consulting", "nepal"], examples: ["Can you help a Kathmandu hotel rank on Google?", "What does AI automation cost?"] },
      { id: "ai-training", name: "AI training", description: "AI training, workshops and seminars in Nepal for students, teams, teachers and institutions.", tags: ["ai training", "workshop", "nepal"], examples: ["Do you run AI workshops for schools?"] },
      { id: "booking", name: "Booking", description: "How to book a consultation: calendar link, WhatsApp, email, working hours.", tags: ["booking", "appointment", "contact"], examples: ["How do I book a call with Arjun?"] },
    ],
  };
}

/** ARD / ai-catalog manifest. */
export function aiCatalog() {
  const id = (ns: string, name: string) => `urn:air:${host}:${ns}:${name}`;
  return {
    specVersion: "1.0",
    host: { displayName: SITE.name, identifier: `did:web:${host}`, url: SITE.url },
    entries: [
      { identifier: id("server", "services-and-booking"), displayName: `${SITE.name} MCP server`, type: "application/mcp-server-card+json", url: abs("serverCard"), representativeQueries: ["book a consultation with a digital consultant in Nepal", "find an AI trainer in Kathmandu", "what does SEO cost in Nepal", "AI automation services for a small business"] },
      { identifier: id("agent", "enquiry-assistant"), displayName: `${SITE.name} enquiry assistant (A2A)`, type: "application/a2a-agent-card+json", url: abs("agentCard"), representativeQueries: ["ask about web development services in Nepal", "which service fits my business problem", "AI workshops for teachers in Nepal"] },
      { identifier: id("skills", "index"), displayName: "Agent skills", type: "application/agent-skills-index+json", url: abs("skillsIndex"), representativeQueries: ["how to book a consultation with Arjun Basnet", "find the right digital service"] },
      { identifier: id("api", "agent-api"), displayName: "Agent API (OpenAPI)", type: "application/vnd.oai.openapi+json", url: abs("openapi"), representativeQueries: ["request an appointment by API", "search the site by API"] },
      { identifier: id("docs", "llms-txt"), displayName: "llms.txt site overview", type: "text/markdown", url: abs("llms"), representativeQueries: ["who is Arjun Basnet", "digital and AI consultant in Kathmandu"] },
    ],
  };
}

/** Personal Agent Protocol (Poppy) — website-only discovery; no session interfaces are claimed. */
export const poppy = () => ({ protocol_version: "0.1", organization: { name: SITE.name, domain: host }, web: {} });

export function authMd() {
  return `# ${host} auth.md

## Who this is for

AI agents acting for a person who wants to learn about or contact ${SITE.name}.

## Registration

None. Every agent interface on this site is public and needs no account, API key, OAuth client or token:

- MCP server: ${abs("mcp")} (card: ${abs("serverCard")})
- A2A agent: ${abs("a2a")} (card: ${abs("agentCard")})
- REST: ${abs("openapi")}
- Search: ${abs("search")}?q={query}

## Methods

Anonymous access only. There is no registration endpoint and no credential to obtain, so there is nothing to store or rotate.

## Limits and conduct

Requests are rate limited per IP. \`request_appointment\` sends a real email to a real person: call it only when the user has asked to book and supplied their own name and email.
`;
}

export function agentsDoc() {
  return `# Agent access to ${host}

${AGENT_DESCRIPTION}

No authentication is required anywhere. All endpoints allow cross-origin requests.

## Read

- Any page as Markdown: send \`Accept: text/markdown\`.
- Search: \`GET ${abs("search")}?q={query}\` (Markdown).
- Overview: ${abs("llms")}, ${absoluteUrl("/llms-full.txt")}, ${absoluteUrl("/sitemap.xml")}.

## Act

- MCP server (Streamable HTTP, stateless): \`${abs("mcp")}\`. Tools: ${AGENT_TOOLS.map((t) => `\`${t.name}\``).join(", ")}.
- A2A agent (JSON-RPC, \`message/send\` or \`SendMessage\`): \`${abs("a2a")}\`.
- REST appointment request: \`POST ${abs("appointments")}\`, described in ${abs("openapi")}.
- In the browser: WebMCP tools are registered on every page, and the contact form carries declarative WebMCP attributes.

## Discover

- API catalog: ${abs("apiCatalog")}
- MCP server card: ${abs("serverCard")}
- A2A agent card: ${abs("agentCard")}
- Agent skills: ${abs("skillsIndex")} (${SKILLS.map((s) => s.name).join(", ")})
- AI catalog: ${abs("aiCatalog")}
- auth.md: ${absoluteUrl("/auth.md")}

## Booking

A confirmed slot: ${SITE.calendarUrl}. An appointment request is confirmed by ${SITE.name} by email, typically within 24 hours on a working day (${SITE.timezone}).
`;
}
