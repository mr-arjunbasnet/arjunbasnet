import { randomUUID } from "node:crypto";
import { answer } from "@/lib/assistant-core";
import { rateLimiter } from "@/lib/rate-limit";
import { CORS_HEADERS } from "./meta";

/*
 * A2A agent at /a2a (JSON-RPC binding). It is the site assistant — the same
 * answers as the chat bubble (src/lib/assistant-core.ts) — offered to other
 * agents. Synchronous replies only: no tasks, no streaming, no push.
 *
 * Accepts both the v0.3 method name (message/send) and the v1.0 one
 * (SendMessage), and answers in the matching shape.
 */

type Part = { kind?: string; type?: string; text?: string };
type Rpc = { id?: string | number | null; method?: string; params?: { message?: { parts?: Part[]; contextId?: string } } };

const limited = rateLimiter(30, 10 * 60 * 1000);
const fail = (id: Rpc["id"], code: number, message: string) => ({ jsonrpc: "2.0", id: id ?? null, error: { code, message } });

export async function handleA2a(req: Request, ip: string): Promise<Response> {
  const headers = { ...CORS_HEADERS, "Content-Type": "application/json", "Cache-Control": "no-store" };
  let msg: Rpc;
  try {
    msg = await req.json();
  } catch {
    return Response.json(fail(null, -32700, "Parse error"), { status: 400, headers });
  }
  const { id, method } = msg;

  if (method === "message/send" || method === "SendMessage") {
    if (limited(ip)) return Response.json(fail(id, -32000, "Rate limited. Try again in a few minutes."), { status: 429, headers });
    const text = (msg.params?.message?.parts ?? []).map((p) => (typeof p.text === "string" ? p.text : "")).join("\n").trim().slice(0, 1500);
    if (!text) return Response.json(fail(id, -32602, "message.parts must contain text"), { headers });

    const { reply } = await answer([{ role: "user", text }]);
    const contextId = msg.params?.message?.contextId || randomUUID();
    const messageId = randomUUID();
    const result =
      method === "SendMessage"
        ? { message: { messageId, contextId, role: "ROLE_AGENT", parts: [{ text: reply }] } }
        : { kind: "message", messageId, contextId, role: "agent", parts: [{ kind: "text", text: reply }] };
    return Response.json({ jsonrpc: "2.0", id, result }, { headers });
  }
  if (method === "tasks/get" || method === "GetTask") return Response.json(fail(id, -32001, "Task not found: this agent replies synchronously and keeps no tasks."), { headers });
  if (method === "tasks/cancel" || method === "CancelTask") return Response.json(fail(id, -32002, "Task cannot be canceled"), { headers });
  if (method === "message/stream" || method === "SendStreamingMessage") return Response.json(fail(id, -32004, "Streaming is not supported; use message/send."), { headers });
  return Response.json(fail(id, -32601, `Method not found: ${String(method)}`), { headers });
}
