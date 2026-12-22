"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import { ArrowRight, Check, Copy, Download, MessageCircle, Plus, Trash2 } from "lucide-react";
import { FAQ_TOOL_ROUTE } from "@/content/faq-schema-tool/index";
import { SITE } from "@/content/site";
import { track } from "@/lib/analytics";

interface Pair {
  id: string;
  q: string;
  a: string;
}

/** A filled-in example, so the page shows working markup before any typing. */
const EXAMPLE: Pair[] = [
  {
    id: "p1",
    q: "Do you deliver outside the Kathmandu Valley?",
    a: "Yes. We deliver to all 77 districts. Orders inside the Valley arrive in 1 to 2 days, and orders outside it in 3 to 5 days, depending on the courier.",
  },
  {
    id: "p2",
    q: "Can I return an item?",
    a: "You can return an unused item within 7 days of delivery. Message us with your order number, and we arrange the pickup and refund to the way you paid.",
  },
];

/** Plain text only: tags removed, entities for spaces and ampersands decoded, whitespace collapsed. */
const plain = (s: string) =>
  s
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

const words = (s: string) => (s ? s.split(/\s+/).length : 0);

function build(pairs: Pair[]) {
  const items = pairs
    .map((p) => ({ q: plain(p.q), a: plain(p.a) }))
    .filter((p) => p.q && p.a);
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((p) => ({
      "@type": "Question",
      name: p.q,
      acceptedAnswer: { "@type": "Answer", text: p.a },
    })),
  };
  // "<" is escaped so an answer can never close the script tag early.
  const json = JSON.stringify(data, null, 2).replace(/</g, "\\u003c");
  return { count: items.length, code: `<script type="application/ld+json">\n${json}\n</script>\n` };
}

function hints(pairs: Pair[]) {
  const h: string[] = [];
  const filled = pairs.filter((p) => plain(p.q) || plain(p.a));
  if (!filled.length) h.push("Add at least one question and answer.");
  if (pairs.some((p) => /<[^>]+>/.test(p.q + p.a))) h.push("HTML tags were removed. The markup carries plain text only.");
  filled.forEach((p, i) => {
    const n = i + 1;
    if (!plain(p.q)) h.push(`Question ${n} is empty, so it is left out.`);
    else if (!plain(p.a)) h.push(`Answer ${n} is empty, so it is left out.`);
    else {
      const w = words(plain(p.a));
      if (w < 10) h.push(`Answer ${n} is very short (${w} words). Say enough to answer the question on its own.`);
      if (w > 300) h.push(`Answer ${n} is long (${w} words). Keep the full text on the page and the core of it here.`);
    }
  });
  const seen = new Set<string>();
  for (const p of filled) {
    const k = plain(p.q).toLowerCase();
    if (k && seen.has(k)) h.push(`"${plain(p.q)}" appears twice. Each question should appear once.`);
    seen.add(k);
  }
  return h;
}

const input =
  "w-full rounded-xl border border-border bg-white px-3 py-2 text-sm text-fg placeholder:text-muted/70 focus:border-primary focus:outline-none";

/**
 * Builds FAQPage JSON-LD in the browser. Nothing is sent anywhere. The
 * "visible on the page" tick is a reminder, not a check: the tool cannot see
 * the page the code is going on.
 */
export default function FaqSchemaGenerator() {
  const [pairs, setPairs] = useState<Pair[]>(EXAMPLE);
  const [visible, setVisible] = useState(false);
  const [copied, setCopied] = useState(false);
  const used = useRef(false);
  const nextId = useRef(100);

  const touch = () => {
    if (used.current) return;
    used.current = true;
    track("tool_use", { label: "faq_schema_generator" });
  };

  // Cheap to compute on every render, so no memoisation.
  const { count, code } = build(pairs);
  const warnings = hints(pairs);

  const update = (id: string, patch: Partial<Pair>) => {
    touch();
    setPairs((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };
  const add = () => {
    touch();
    setPairs((prev) => [...prev, { id: `n${nextId.current++}`, q: "", a: "" }]);
  };

  const copy = async () => {
    touch();
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard can be blocked; the code block is selectable as a fallback.
    }
  };

  const download = () => {
    touch();
    const url = URL.createObjectURL(new Blob([code], { type: "text/html;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "faq-schema.html";
    a.click();
    URL.revokeObjectURL(url);
  };

  const message = `Hi Arjun, I used the FAQ schema generator (${SITE.url}${FAQ_TOOL_ROUTE}). Can you look at how my site's answers show up in search and AI assistants?`;

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_440px] lg:items-start">
      <div className="min-w-0 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted">The form starts with an example. Replace it with the questions on your page.</p>
          <button
            type="button"
            onClick={() => { touch(); setPairs([{ id: `n${nextId.current++}`, q: "", a: "" }]); }}
            className="text-sm font-medium text-primary hover:underline"
          >
            Clear the example
          </button>
        </div>

        <ol className="space-y-5">
          {pairs.map((p, i) => (
            <li key={p.id} className="rounded-card border border-border bg-white p-5">
              <div className="mb-3 flex items-center justify-between gap-3">
                <p className="font-bold text-fg">Question {i + 1}</p>
                <button
                  type="button"
                  aria-label={`Remove question ${i + 1}`}
                  onClick={() => { touch(); setPairs((prev) => prev.filter((x) => x.id !== p.id)); }}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-muted hover:bg-surface hover:text-fg"
                >
                  <Trash2 size={16} aria-hidden />
                </button>
              </div>
              <label htmlFor={`${p.id}-q`} className="sr-only">Question {i + 1}</label>
              <input id={`${p.id}-q`} className={input} placeholder="The question, as a customer would ask it" value={p.q} onChange={(e) => update(p.id, { q: e.target.value })} />
              <label htmlFor={`${p.id}-a`} className="sr-only">Answer {i + 1}</label>
              <textarea id={`${p.id}-a`} rows={4} className={`${input} mt-3`} placeholder="The answer, exactly as it appears on the page" value={p.a} onChange={(e) => update(p.id, { a: e.target.value })} />
              <p className="mt-1 text-xs text-muted">{words(plain(p.a))} words</p>
            </li>
          ))}
        </ol>

        <button
          type="button"
          onClick={add}
          className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-medium text-fg hover:bg-surface"
        >
          <Plus size={15} aria-hidden /> Add a question
        </button>

        <label className="flex cursor-pointer gap-3 rounded-card bg-surface p-4">
          <input
            type="checkbox"
            checked={visible}
            onChange={() => { touch(); setVisible((v) => !v); }}
            className="mt-1 h-4 w-4 shrink-0 accent-primary"
          />
          <span className="text-sm leading-relaxed text-fg">
            Every question and answer here is also written on the page where the code will go.
          </span>
        </label>
      </div>

      <aside aria-label="Your FAQ schema" className="min-w-0 space-y-5 lg:sticky lg:top-24">
        <div className="rounded-card border border-border bg-white p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="font-bold text-fg">
              FAQPage JSON-LD <span className="font-normal text-muted">· {count} question{count === 1 ? "" : "s"}</span>
            </p>
            <div className="flex gap-2">
              <button type="button" onClick={copy} className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-1.5 text-sm font-medium text-fg hover:bg-surface">
                {copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />} {copied ? "Copied" : "Copy"}
              </button>
              <button type="button" onClick={download} aria-label="Download as a file" className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-3 py-1.5 text-sm font-medium text-primary-fg">
                <Download size={14} aria-hidden />
              </button>
            </div>
          </div>
          <pre className="max-h-[28rem] overflow-auto whitespace-pre-wrap break-words rounded-xl bg-surface p-4 font-mono text-xs leading-relaxed text-fg">{code}</pre>
          <ul aria-live="polite" className="mt-4 list-disc space-y-1 pl-4 text-sm leading-relaxed text-muted">
            {!visible && <li>Use only answers that are visible on the page. Markup that says something the page does not can be treated as spam.</li>}
            {warnings.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
            {visible && !warnings.length && <li>Ready to paste. Check it at validator.schema.org afterwards.</li>}
          </ul>
        </div>

        <div className="rounded-card border border-border bg-surface p-5">
          <p className="font-bold text-fg">Markup helps only if the answers are good</p>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            AI assistants quote clear, complete answers from pages they can reach. If yours are not being picked up, the
            reason is usually access or the writing, not the code.
          </p>
          <div className="mt-4 grid gap-2">
            <Link
              href={"/ai-search-checker" as Route}
              onClick={() => track("cta_click", { label: "faq_tool_to_ai_checker" })}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-medium text-fg hover:bg-surface-2"
            >
              Check your site for AI search <ArrowRight size={15} aria-hidden />
            </Link>
            <Link
              href={"/services/answer-engine-optimization" as Route}
              onClick={() => track("cta_click", { label: "faq_tool_to_aeo" })}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-medium text-fg hover:bg-surface-2"
            >
              Answers that AI assistants quote <ArrowRight size={15} aria-hidden />
            </Link>
            <a
              href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(message)}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("whatsapp_click", { label: "faq_schema_generator" })}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-medium text-primary-fg"
            >
              <MessageCircle size={16} aria-hidden /> Ask me on WhatsApp
            </a>
          </div>
        </div>
        <p className="text-xs leading-relaxed text-muted">Built in your browser. Nothing you type is sent anywhere.</p>
      </aside>
    </div>
  );
}
