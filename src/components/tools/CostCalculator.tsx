"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import { ArrowRight, Minus, MessageCircle, Plus } from "lucide-react";
import {
  CALC_ROUTE,
  PROJECTS,
  toUsd,
  type CalcQuestion,
  type Project,
  type ProjectKind,
} from "@/content/cost-calculator/index";
import { SERVICE_PRICES, SITE, formatNpr, formatUsd } from "@/content/site";
import { track } from "@/lib/analytics";

/** questionId → chosen option ids (single/multi) or a count, as a string. */
type Answers = Record<string, string[]>;

const firstOptions = (p: Project): Answers =>
  Object.fromEntries(
    p.questions.map((q) => [
      q.id,
      q.type === "single" ? [q.options![0].id] : q.type === "count" ? [String(q.included ?? 0)] : [],
    ]),
  );

interface Line {
  label: string;
  low: number;
  high: number;
}

function estimate(p: Project, answers: Answers) {
  const lines: Line[] = [];
  const separate: string[] = [];
  const drivers: string[] = [];
  for (const q of p.questions) {
    const chosen = answers[q.id] ?? [];
    if (q.type === "count") {
      const n = Number(chosen[0] ?? 0);
      const extra = Math.max(0, n - (q.included ?? 0));
      if (extra > 0) {
        const each = SERVICE_PRICES.paymentIntegration.npr;
        lines.push({
          label: `${extra} payment gateway${extra > 1 ? "s" : ""}`,
          low: each * extra,
          high: each * extra,
        });
      }
      continue;
    }
    for (const o of q.options ?? []) {
      if (!chosen.includes(o.id)) continue;
      if (o.add) lines.push({ label: o.label, low: o.add[0], high: o.add[1] });
      if (o.quotedSeparately) separate.push(o.quotedSeparately);
      if (p.noRange) drivers.push(o.label);
    }
  }
  const low = p.base.npr + lines.reduce((n, l) => n + l.low, 0);
  const high = p.base.npr + lines.reduce((n, l) => n + l.high, 0);
  return { lines, separate, drivers, low, high };
}

const rangeNpr = (low: number, high: number) =>
  low === high ? formatNpr(low) : `${formatNpr(low)} to ${high.toLocaleString("en-US")}`;
const rangeUsd = (low: number, high: number) =>
  low === high ? formatUsd(toUsd(low)) : `${formatUsd(toUsd(low))} to ${toUsd(high).toLocaleString("en-US")}`;

/**
 * Server-rendered with the website selected, so the page reads complete
 * before or without JavaScript. Answers stay in component state; nothing is
 * stored or sent unless the visitor opens WhatsApp or the contact form.
 */
export default function CostCalculator() {
  const [kind, setKind] = useState<ProjectKind>("website");
  const project = PROJECTS.find((p) => p.kind === kind)!;
  const [answers, setAnswers] = useState<Answers>(() => firstOptions(project));
  const [touched, setTouched] = useState(false);

  const result = useMemo(() => estimate(project, answers), [project, answers]);

  const choose = (next: ProjectKind) => {
    const p = PROJECTS.find((x) => x.kind === next)!;
    setKind(next);
    setAnswers(firstOptions(p));
    if (!touched) track("tool_use", { label: "cost_calculator", project: next });
    setTouched(true);
  };

  const set = (q: CalcQuestion, value: string) => {
    setAnswers((prev) => {
      const cur = prev[q.id] ?? [];
      if (q.type === "multi") {
        return { ...prev, [q.id]: cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value] };
      }
      return { ...prev, [q.id]: [value] };
    });
    if (!touched) track("tool_use", { label: "cost_calculator", project: kind });
    setTouched(true);
  };

  const summary = project.noRange
    ? `From ${formatNpr(project.base.npr)}`
    : `${rangeNpr(result.low, result.high)} (about ${rangeUsd(result.low, result.high)})`;

  const message = [
    `Hi Arjun, I used the cost calculator (${SITE.url}${CALC_ROUTE}).`,
    `Project: ${project.label}. Estimate: ${summary}.`,
    ...(result.lines.length ? ["Includes:", ...result.lines.map((l) => `- ${l.label}`)] : []),
    ...(result.drivers.length ? ["Applies:", ...result.drivers.map((d) => `- ${d}`)] : []),
    ...(result.separate.length ? ["Also need help with:", ...result.separate.map((s) => `- ${s}`)] : []),
  ].join("\n");

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_340px] lg:items-start">
      <div className="min-w-0 space-y-10">
        {/* Phones: the full estimate is below the questions, so keep the
            running total in view while answering. Opaque, under the header. */}
        <a
          href="#estimate"
          className="sticky top-16 z-10 -mx-1 flex items-center justify-between gap-3 rounded-xl border border-border bg-white px-4 py-3 shadow-sm lg:hidden"
        >
          <span className="text-sm text-muted">Estimate</span>
          <span className="text-right text-sm font-bold text-fg">
            {project.noRange ? `From ${formatNpr(project.base.npr)}` : rangeNpr(result.low, result.high)}
          </span>
        </a>
        <fieldset className="min-w-0">
          <legend className="text-2xl font-extrabold text-fg">What do you want to build?</legend>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {PROJECTS.map((p) => (
              <label
                key={p.kind}
                className={`cursor-pointer rounded-card border p-4 transition-colors ${
                  p.kind === kind ? "border-primary bg-white" : "border-border hover:bg-surface"
                }`}
              >
                <input
                  type="radio"
                  name="project"
                  value={p.kind}
                  checked={p.kind === kind}
                  onChange={() => choose(p.kind)}
                  className="sr-only"
                />
                <span className="block font-semibold text-fg">{p.label}</span>
                <span className="mt-1 block text-sm text-muted">from {formatNpr(p.base.npr)}</span>
              </label>
            ))}
          </div>
          <div className="mt-5 rounded-card bg-surface p-5">
            <p className="text-sm font-semibold text-fg">The starting price covers</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-muted">
              {project.covers.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
        </fieldset>

        {project.questions.map((q) => (
          <fieldset key={`${kind}-${q.id}`} className="min-w-0">
            <legend className="text-lg font-bold text-fg">{q.label}</legend>
            {q.help && <p className="mt-1 text-sm leading-relaxed text-muted">{q.help}</p>}
            {q.type === "count" ? (
              <Counter q={q} value={Number(answers[q.id]?.[0] ?? 0)} onChange={(n) => set(q, String(n))} />
            ) : (
              <ul className="mt-3 divide-y divide-border border-y border-border">
                {q.options!.map((o) => (
                  <li key={o.id}>
                    <label className="flex cursor-pointer gap-3 py-3 transition-colors hover:bg-surface">
                      <input
                        type={q.type === "multi" ? "checkbox" : "radio"}
                        name={`${kind}-${q.id}`}
                        checked={(answers[q.id] ?? []).includes(o.id)}
                        onChange={() => set(q, o.id)}
                        className="mt-1 h-4 w-4 shrink-0 accent-primary"
                      />
                      <span className="min-w-0 leading-relaxed text-fg">{o.label}</span>
                    </label>
                  </li>
                ))}
              </ul>
            )}
          </fieldset>
        ))}
      </div>

      <aside id="estimate" aria-label="Your estimate" className="scroll-mt-24 rounded-card border border-border bg-white p-6 lg:sticky lg:top-24">
        <p className="text-sm font-medium text-muted">{project.label}</p>
        <p aria-live="polite" className="mt-1 text-2xl font-extrabold leading-tight text-fg">
          {project.noRange ? `From ${formatNpr(project.base.npr)}` : rangeNpr(result.low, result.high)}
        </p>
        <p className="mt-1 text-sm text-muted">
          {project.noRange
            ? `About ${formatUsd(project.base.usd)}`
            : `About ${rangeUsd(result.low, result.high)}`}
        </p>

        <ul className="mt-5 space-y-2 border-t border-border pt-4 text-sm">
          <li className="flex justify-between gap-3">
            <span className="text-muted">Starting price</span>
            <span className="shrink-0 font-medium text-fg">{formatNpr(project.base.npr)}</span>
          </li>
          {result.lines.map((l) => (
            <li key={l.label} className="flex justify-between gap-3">
              <span className="min-w-0 text-muted">{l.label}</span>
              <span className="shrink-0 font-medium text-fg">
                +{l.low === l.high ? l.low.toLocaleString("en-US") : `${l.low / 1000}k–${l.high / 1000}k`}
              </span>
            </li>
          ))}
        </ul>

        {project.noRange && (
          <p className="mt-4 text-sm leading-relaxed text-muted">
            {result.drivers.length === 0
              ? "With none of these, a small tool can stay close to the starting price."
              : `${result.drivers.length} of the five things that raise the price ${result.drivers.length === 1 ? "applies" : "apply"}. I give a written quote once I have seen the work.`}
          </p>
        )}

        {result.separate.length > 0 && (
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Quoted separately: {result.separate.join(", ").toLowerCase()}.
          </p>
        )}

        <div className="mt-5 border-t border-border pt-4">
          <p className="text-sm font-semibold text-fg">Yearly costs, not included</p>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-sm leading-relaxed text-muted">
            {project.running.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </div>

        <div className="mt-6 grid gap-2">
          <a
            href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(message)}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("whatsapp_click", { label: "cost_calculator", project: kind })}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-medium text-primary-fg"
          >
            <MessageCircle size={16} aria-hidden /> Send this estimate on WhatsApp
          </a>
          <Link
            href={`/contact?service=${project.serviceSlug}` as Route}
            onClick={() => track("cta_click", { label: "cost_calculator_quote", project: kind })}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-medium text-fg hover:bg-surface"
          >
            Ask for a written quote <ArrowRight size={15} aria-hidden />
          </Link>
        </div>
        <p className="mt-5 text-xs leading-relaxed text-muted">
          An estimate to plan with, not a quote. Excludes VAT. Your answers stay in this browser tab.
        </p>
      </aside>
    </div>
  );
}

function Counter({ q, value, onChange }: { q: CalcQuestion; value: number; onChange: (n: number) => void }) {
  const max = q.max ?? 4;
  const btn =
    "inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border text-fg hover:bg-surface disabled:opacity-40";
  return (
    <div className="mt-3 flex items-center gap-4">
      <button type="button" className={btn} onClick={() => onChange(Math.max(0, value - 1))} disabled={value <= 0} aria-label="One fewer">
        <Minus size={16} aria-hidden />
      </button>
      <output aria-live="polite" className="min-w-8 text-center text-xl font-bold text-fg">
        {value}
      </output>
      <button type="button" className={btn} onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label="One more">
        <Plus size={16} aria-hidden />
      </button>
      <span className="text-sm text-muted">
        {formatNpr(SERVICE_PRICES.paymentIntegration.npr)} each
        {q.included ? `, first ${q.included === 1 ? "one" : q.included} included` : ""}
      </span>
    </div>
  );
}
