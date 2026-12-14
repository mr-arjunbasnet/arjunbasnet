import nodemailer from "nodemailer";
import { after } from "next/server";
import { SITE, absoluteUrl, startingFromLabel } from "@/content/site";
import { SERVICES, SERVICE_SLUGS, getService } from "@/content/services/index";
import { AI_TRAINER_ROUTE } from "@/content/ai-trainer/index";
import { sanitiseField, sanitiseBody, isValidEmail, stripCrlf } from "@/lib/escape";
import { renderLeadEmail, renderAutoResponse, type LeadFields } from "@/lib/email-templates";
import { rateLimiter } from "@/lib/rate-limit";

/*
 * Appointment requests from AI agents (MCP request_appointment, WebMCP, and
 * POST /agents/appointments).
 *
 * Bookings themselves live in Google Calendar's appointment schedule, which
 * has no public booking API. So an agent can do two real things: hand the
 * visitor the calendar link to pick a slot, or send Arjun a request with the
 * visitor's preferred times, which arrives as an ordinary enquiry email and
 * gets the same confirmation email the contact form sends. Both are
 * described as exactly that — a request, confirmed by a person.
 */

export const TRAINING_SLUG = "ai-training";

export function bookingOptions() {
  return {
    bookingUrl: SITE.calendarUrl,
    bookingNote: "Pick a free slot directly on Arjun's Google Calendar appointment page. This is the fastest way to a confirmed time.",
    requestAppointment: `Or send a request with preferred times (MCP tool request_appointment, or POST ${absoluteUrl("/agents/appointments")}). Arjun confirms by email, typically within 24 hours on a working day.`,
    timezone: SITE.timezone,
    workingHours: "Monday–Friday, 09:00–18:00 Nepal time",
    whatsapp: `https://wa.me/${SITE.whatsapp}`,
    email: SITE.email,
    phone: SITE.phone,
    pricing: `${startingFromLabel()}. The first conversation is free and every quote follows it.`,
    services: [
      ...SERVICES.map((s) => ({ slug: s.slug, name: s.name, url: absoluteUrl(`/services/${s.slug}`) })),
      { slug: TRAINING_SLUG, name: "AI Training", url: absoluteUrl(AI_TRAINER_ROUTE) },
    ],
  };
}

export type AppointmentInput = {
  name?: unknown;
  email?: unknown;
  service?: unknown;
  preferred_times?: unknown;
  timezone?: unknown;
  message?: unknown;
  phone?: unknown;
  company?: unknown;
};

export type AppointmentResult =
  | { ok: true; summary: string }
  | { ok: false; status: number; error: string };

const limited = rateLimiter(5, 10 * 60 * 1000);

export async function requestAppointment(
  input: AppointmentInput,
  channel: "mcp" | "webmcp" | "rest",
  ip: string,
): Promise<AppointmentResult> {
  if (limited(ip)) return { ok: false, status: 429, error: "Too many requests. Try again in a few minutes, or use the booking link." };

  const name = sanitiseField(input.name, 120);
  const email = sanitiseField(input.email, 254);
  const topic = sanitiseBody(input.message, 3000);
  const preferred = sanitiseField(input.preferred_times, 300);
  const tz = sanitiseField(input.timezone, 60);
  const slug = sanitiseField(input.service, 80);

  if (!name || !email || !topic) return { ok: false, status: 400, error: "name, email and message (what the meeting is about) are required." };
  if (!isValidEmail(email)) return { ok: false, status: 400, error: "That email address does not look valid." };
  if (slug && slug !== TRAINING_SLUG && !SERVICE_SLUGS.includes(slug)) {
    return { ok: false, status: 400, error: `Unknown service. Use one of: ${[...SERVICE_SLUGS, TRAINING_SLUG].join(", ")}.` };
  }
  if (!process.env.SMTP_HOST || !process.env.SMTP_FROM) {
    return { ok: false, status: 503, error: `Requests cannot be sent right now. Book directly at ${SITE.calendarUrl}.` };
  }

  const service = slug === TRAINING_SLUG ? "AI Training" : slug ? getService(slug)?.name : undefined;
  const fields: LeadFields = {
    name,
    email,
    phone: sanitiseField(input.phone, 40) || undefined,
    company: sanitiseField(input.company, 120) || undefined,
    service,
    timeline: "Appointment request",
    message: [
      `Appointment request sent by an AI agent (${channel}) on the visitor's behalf.`,
      `Preferred times: ${preferred || "not given"}${tz ? ` (${tz})` : ""}`,
      "",
      topic,
    ].join("\n"),
  };

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === "true",
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });

  const lead = renderLeadEmail(fields);
  await transporter.sendMail({
    from: `"${stripCrlf(name)}" <${process.env.SMTP_FROM}>`,
    replyTo: email,
    to: process.env.SMTP_TO || SITE.email,
    subject: stripCrlf(`Appointment request: ${lead.subject.replace(/^New enquiry:?\s*/, "")}`),
    text: lead.text,
    html: lead.html,
  });

  console.log(JSON.stringify({ event: "lead_received", source: `agent-${channel}`, service: service ?? null, at: new Date().toISOString() }));

  after(async () => {
    try {
      const auto = renderAutoResponse(fields);
      await transporter.sendMail({
        from: `"${SITE.name}" <${process.env.SMTP_FROM}>`,
        replyTo: process.env.SMTP_TO || SITE.email,
        to: email,
        subject: auto.subject,
        text: auto.text,
        html: auto.html,
      });
    } catch (err) {
      console.error("Agent appointment autoresponse failed:", err);
    }
  });

  return {
    ok: true,
    summary: `Request sent to ${SITE.name}. ${name} will get a confirmation email at ${email} now, and Arjun replies to confirm a time, typically within 24 hours on a working day (${SITE.timezone}). To lock a slot immediately instead, book at ${SITE.calendarUrl}.`,
  };
}
