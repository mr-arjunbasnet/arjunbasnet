"use client";

import { useEffect } from "react";
import { AGENT_TOOLS } from "@/lib/agents/tools";

/*
 * WebMCP (webmachinelearning.github.io/webmcp): registers the site's agent
 * tools with the browser so an in-browser AI agent can search, look up
 * services and request an appointment without scraping the page. Each tool
 * runs through the same MCP endpoint (/mcp) the remote server uses, so there
 * is one implementation. Renders nothing; a no-op in browsers without WebMCP.
 */

type ModelContext = {
  registerTool: (tool: unknown, options?: { signal?: AbortSignal }) => unknown;
};

async function callMcp(name: string, args: Record<string, unknown>) {
  const res = await fetch("/mcp", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream", "x-agent-channel": "webmcp" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } }),
  });
  const data = await res.json();
  if (data.error) throw new Error(data.error.message);
  return data.result;
}

export default function WebMcp() {
  useEffect(() => {
    const mc =
      (document as unknown as { modelContext?: ModelContext }).modelContext ??
      (navigator as unknown as { modelContext?: ModelContext }).modelContext;
    if (!mc?.registerTool) return;

    const controller = new AbortController();
    for (const tool of AGENT_TOOLS) {
      try {
        Promise.resolve(
          mc.registerTool(
            {
              name: tool.name,
              title: tool.title,
              description: tool.description,
              inputSchema: tool.inputSchema,
              annotations: tool.annotations,
              execute: (args: Record<string, unknown>) => callMcp(tool.name, args ?? {}),
            },
            { signal: controller.signal },
          ),
        ).catch(() => {});
      } catch {
        // An older or partial implementation; the page works the same without it.
      }
    }
    return () => controller.abort();
  }, []);

  return null;
}
