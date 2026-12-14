import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { answer, type Msg } from "@/lib/assistant-core";
import { rateLimiter } from "@/lib/rate-limit";

const limited = rateLimiter(30, 10 * 60 * 1000);

export const maxDuration = 30;

/*
 * /api/assistant — the second deliberate dynamic route (with /api/contact).
 *
 * Answers from Claude, grounded ONLY in the site's own content, when
 * ANTHROPIC_API_KEY is set; otherwise from a small rules-based concierge that
 * points at the right page or channel. Either way the visitor gets an answer
 * and a next step. Voice never reaches this route — speech is transcribed on
 * the device; only text arrives here.
 */
export async function POST(req: Request) {
  try {
    const hdrs = await headers();
    const ip = hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() || hdrs.get("x-real-ip") || "unknown";
    if (limited(ip)) return NextResponse.json({ reply: "That's a lot of questions in a short time — give it a few minutes, or reach Arjun on WhatsApp." }, { status: 429 });

    const body = await req.json();
    const raw: unknown[] = Array.isArray(body?.messages) ? body.messages : [];
    const messages: Msg[] = raw
      .filter((m): m is Msg => typeof m === "object" && m !== null && (m as Msg).role !== undefined && typeof (m as Msg).text === "string")
      .map((m): Msg => ({ role: m.role === "assistant" ? "assistant" : "user", text: m.text.slice(0, 1500) }))
      .slice(-12);
    const last = [...messages].reverse().find((m) => m.role === "user");
    if (!last?.text.trim()) return NextResponse.json({ error: "Empty message." }, { status: 400 });

    const { reply, source } = await answer(messages);
    console.log(JSON.stringify({ event: "assistant_reply", source, at: new Date().toISOString() }));
    return NextResponse.json({ reply, source });
  } catch (err) {
    console.error("assistant error:", err);
    return NextResponse.json({ reply: "Something went wrong on my side. WhatsApp is the fastest way to reach Arjun." }, { status: 500 });
  }
}
