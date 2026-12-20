/*
 * The agent tools, as plain data. Pure on purpose: the MCP server, the MCP
 * server card and the browser's WebMCP registration (a client component) all
 * import this, so nothing server-only may be imported here.
 */

export type ToolDef = {
  name: string;
  title: string;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations: { readOnlyHint: boolean; destructiveHint?: boolean; idempotentHint?: boolean; openWorldHint?: boolean };
};

export const AGENT_TOOLS: ToolDef[] = [
  {
    name: "search_site",
    title: "Search the site",
    description: "Search Arjun Basnet's site (services, AI training, articles, FAQs, products) with keywords or a natural-language question. Returns the most relevant pages as Markdown with links.",
    inputSchema: {
      type: "object",
      properties: { query: { type: "string", description: "Keywords or a question, e.g. 'AI training for teachers' or 'how much does SEO cost'." } },
      required: ["query"],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  },
  {
    name: "list_services",
    title: "List services",
    description: "List every service Arjun Basnet offers (every service line plus AI training) with a one-line summary, starting price and page URL.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  },
  {
    name: "get_service",
    title: "Get service details",
    description: "Full details of one service: what it is, deliverables, process, typical questions and the page URL. Use a slug from list_services.",
    inputSchema: {
      type: "object",
      properties: { slug: { type: "string", description: "Service slug from list_services, e.g. 'ai-automation' or 'seo-services'." } },
      required: ["slug"],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  },
  {
    name: "get_booking_options",
    title: "Get booking options",
    description: "How to book a consultation with Arjun Basnet: the self-service calendar link, working hours and time zone, WhatsApp, email, and starting prices.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  },
  {
    name: "request_appointment",
    title: "Request an appointment",
    description: "Send Arjun Basnet a consultation appointment request on the user's behalf. Only call this when the user has asked to book and has given their name and email. Arjun confirms a time by email (typically within 24 hours on a working day) and the user receives a confirmation email straight away. For an instant confirmed slot, give the user the bookingUrl from get_booking_options instead.",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string", description: "The user's full name." },
        email: { type: "string", description: "The user's email address; the confirmation goes here." },
        message: { type: "string", description: "What the user wants to discuss: the problem, project or training need." },
        service: { type: "string", description: "Optional service slug from list_services (or 'ai-training')." },
        preferred_times: { type: "string", description: "Optional preferred days and times, e.g. 'Tue or Wed afternoon'." },
        timezone: { type: "string", description: "Optional time zone of the preferred times, e.g. 'Asia/Kathmandu' or 'Australia/Sydney'." },
        phone: { type: "string", description: "Optional phone or WhatsApp number." },
        company: { type: "string", description: "Optional company or organisation." },
      },
      required: ["name", "email", "message"],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true },
  },
];
