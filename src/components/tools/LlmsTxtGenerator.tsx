"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import { ArrowRight, Check, Copy, Download, MessageCircle, Plus, Trash2 } from "lucide-react";
import { LLMS_TOOL_ROUTE } from "@/content/llms-txt-tool/index";
import { SITE } from "@/content/site";
import { track } from "@/lib/analytics";

interface LinkRow {
  id: string;
  title: string;
  url: string;
  note: string;
}

interface SectionRow {
  id: string;
  title: string;
  summary: string;
  links: LinkRow[];
}

/** A filled-in example, so the page shows a complete file before any typing. */
const EXAMPLE = {
  name: "Example Treks",
  summary: "Example Treks is a trekking agency in Kathmandu, Nepal, running guided treks in the Everest and Annapurna regions since 2012.",
  details:
    "All treks are led by licensed guides. Prices are per person in US dollars and include permits, guide and porter fees.",
  baseUrl: "",
  sections: [
    {
      id: "s1",
      title: "Treks",
      summary: "One page per route, with itinerary, altitude, dates and price.",
      links: [
        { id: "l1", title: "Everest Base Camp trek", url: "https://example.com/treks/everest-base-camp", note: "14 days, highest point 5,364 m" },
        { id: "l2", title: "Annapurna Circuit", url: "https://example.com/treks/annapurna-circuit", note: "16 days, crosses Thorong La" },
      ],
    },
    {
      id: "s2",
      title: "Booking and policies",
      summary: "",
      links: [
        { id: "l3", title: "How to book", url: "https://example.com/booking", note: "Deposit, payment methods and what happens next" },
        { id: "l4", title: "Cancellation policy", url: "https://example.com/cancellation", note: "" },
      ],
    },
  ] as SectionRow[],
};

const isAbsolute = (u: string) => /^https?:\/\//i.test(u.trim());
/** Keep a link title from breaking the Markdown link. */
const cleanTitle = (t: string) => t.trim().replace(/[[\]]/g, "");
const oneLine = (t: string) => t.replace(/\s+/g, " ").trim();

function build(name: string, summary: string, details: string, baseUrl: string, sections: SectionRow[]) {
  const out: string[] = [`# ${oneLine(name) || "Your site name"}`, ""];
  if (oneLine(summary)) out.push(`> ${oneLine(summary)}`, "");
  if (baseUrl.trim()) out.push(`Base URL: ${baseUrl.trim()}`, "");
  if (details.trim()) out.push(details.trim(), "");
  for (const s of sections) {
    const links = s.links.filter((l) => l.title.trim() && l.url.trim());
    if (!s.title.trim() && !links.length) continue;
    out.push(`## ${oneLine(s.title) || "Untitled section"}`, "");
    if (oneLine(s.summary)) out.push(oneLine(s.summary), "");
    for (const l of links) {
      const note = oneLine(l.note);
      out.push(`- [${cleanTitle(l.title)}](${l.url.trim()})${note ? `: ${note}` : ""}`);
    }
    out.push("");
  }
  return out.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd() + "\n";
}

function hints(name: string, summary: string, details: string, baseUrl: string, sections: SectionRow[]) {
  const h: string[] = [];
  if (!name.trim()) h.push("Add a site name. It is the only part the format requires.");
  if (!summary.trim()) h.push("Add a one-sentence summary. It is the first thing an assistant reads.");
  if (baseUrl.trim() && !isAbsolute(baseUrl)) h.push("The base URL must start with https://.");
  if (/^#{1,2}\s/m.test(details)) h.push("Headings starting with # or ## are reserved. Use ### inside the details.");
  const all = sections.flatMap((s) => s.links).filter((l) => l.url.trim());
  const relative = all.filter((l) => !isAbsolute(l.url));
  if (relative.length && !baseUrl.trim()) h.push(`${relative.length} link${relative.length > 1 ? "s are" : " is"} relative. Use full addresses, or set a base URL.`);
  if (all.some((l) => /^http:\/\//i.test(l.url.trim()))) h.push("Some links use http://. Use https:// if your site supports it.");
  if (sections.some((s) => s.links.some((l) => l.url.trim() && !l.title.trim()))) h.push("Every link needs a title, or it is left out of the file.");
  if (!all.length) h.push("Add at least one link to a page that matters.");
  return h;
}

const input =
  "w-full rounded-xl border border-border bg-white px-3 py-2 text-sm text-fg placeholder:text-muted/70 focus:border-primary focus:outline-none";
const labelCls = "mb-1 block text-sm font-semibold text-fg";

/**
 * Builds an llms.txt file in the browser. Nothing is sent anywhere: the file
 * is assembled from component state and copied or downloaded locally.
 */
export default function LlmsTxtGenerator() {
  const [name, setName] = useState(EXAMPLE.name);
  const [summary, setSummary] = useState(EXAMPLE.summary);
  const [details, setDetails] = useState(EXAMPLE.details);
  const [baseUrl, setBaseUrl] = useState(EXAMPLE.baseUrl);
  const [sections, setSections] = useState<SectionRow[]>(EXAMPLE.sections);
  const [copied, setCopied] = useState(false);
  const used = useRef(false);
  const nextId = useRef(100);
  const newId = () => `n${nextId.current++}`;

  const touch = () => {
    if (used.current) return;
    used.current = true;
    track("tool_use", { label: "llms_txt_generator" });
  };

  // Cheap to compute on every render, so no memoisation.
  const text = build(name, summary, details, baseUrl, sections);
  const warnings = hints(name, summary, details, baseUrl, sections);

  const updateSection = (id: string, patch: Partial<SectionRow>) => {
    touch();
    setSections((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };
  const updateLink = (sid: string, lid: string, patch: Partial<LinkRow>) => {
    touch();
    setSections((prev) =>
      prev.map((s) => (s.id === sid ? { ...s, links: s.links.map((l) => (l.id === lid ? { ...l, ...patch } : l)) } : s)),
    );
  };

  const clearAll = () => {
    touch();
    setName("");
    setSummary("");
    setDetails("");
    setBaseUrl("");
    setSections([{ id: newId(), title: "", summary: "", links: [{ id: newId(), title: "", url: "", note: "" }] }]);
  };

  const copy = async () => {
    touch();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard can be blocked; the preview is selectable as a fallback.
    }
  };

  const download = () => {
    touch();
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "llms.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  const message = `Hi Arjun, I used the llms.txt generator (${SITE.url}${LLMS_TOOL_ROUTE}) for ${oneLine(name) || "my site"}. Can you look at how AI search sees the site?`;

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_420px] lg:items-start">
      <div className="min-w-0 space-y-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted">The form starts with an example. Replace it with your own details.</p>
          <button type="button" onClick={clearAll} className="text-sm font-medium text-primary hover:underline">
            Clear the example
          </button>
        </div>

        <fieldset className="min-w-0 space-y-5">
          <legend className="text-2xl font-extrabold text-fg">About the site</legend>
          <div>
            <label htmlFor="llms-name" className={labelCls}>Site or business name</label>
            <input id="llms-name" className={input} value={name} onChange={(e) => { touch(); setName(e.target.value); }} />
          </div>
          <div>
            <label htmlFor="llms-summary" className={labelCls}>One-sentence summary</label>
            <textarea id="llms-summary" rows={2} className={input} value={summary} onChange={(e) => { touch(); setSummary(e.target.value); }} />
            <p className="mt-1 text-xs text-muted">What you do, where, and for whom. Becomes the quoted line under the name.</p>
          </div>
          <div>
            <label htmlFor="llms-details" className={labelCls}>Details an assistant should know <span className="font-normal text-muted">(optional)</span></label>
            <textarea id="llms-details" rows={3} className={input} value={details} onChange={(e) => { touch(); setDetails(e.target.value); }} />
          </div>
          <div>
            <label htmlFor="llms-base" className={labelCls}>Base URL <span className="font-normal text-muted">(optional)</span></label>
            <input id="llms-base" className={input} placeholder="https://example.com/" value={baseUrl} onChange={(e) => { touch(); setBaseUrl(e.target.value); }} />
            <p className="mt-1 text-xs text-muted">Set this only if you want to write links as short paths such as treks/everest.</p>
          </div>
        </fieldset>

        {sections.map((s, si) => (
          <fieldset key={s.id} className="min-w-0 rounded-card border border-border bg-white p-5">
            <legend className="px-1 text-lg font-bold text-fg">Section {si + 1}</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor={`${s.id}-title`} className={labelCls}>Heading</label>
                <input id={`${s.id}-title`} className={input} placeholder="Services" value={s.title} onChange={(e) => updateSection(s.id, { title: e.target.value })} />
              </div>
              <div>
                <label htmlFor={`${s.id}-summary`} className={labelCls}>Short summary <span className="font-normal text-muted">(optional)</span></label>
                <input id={`${s.id}-summary`} className={input} value={s.summary} onChange={(e) => updateSection(s.id, { summary: e.target.value })} />
              </div>
            </div>

            <ul className="mt-5 space-y-4">
              {s.links.map((l, li) => (
                <li key={l.id} className="grid gap-2 border-t border-border pt-4 sm:grid-cols-[1fr_1.3fr_auto] sm:items-start">
                  <input aria-label={`Section ${si + 1}, link ${li + 1} title`} className={input} placeholder="Page title" value={l.title} onChange={(e) => updateLink(s.id, l.id, { title: e.target.value })} />
                  <input aria-label={`Section ${si + 1}, link ${li + 1} address`} className={input} placeholder="https://" value={l.url} onChange={(e) => updateLink(s.id, l.id, { url: e.target.value })} />
                  <button
                    type="button"
                    aria-label={`Remove link ${li + 1}`}
                    onClick={() => updateSection(s.id, { links: s.links.filter((x) => x.id !== l.id) })}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-muted hover:bg-surface hover:text-fg"
                  >
                    <Trash2 size={16} aria-hidden />
                  </button>
                  <input aria-label={`Section ${si + 1}, link ${li + 1} note`} className={`${input} sm:col-span-2`} placeholder="Note: what the page covers (optional)" value={l.note} onChange={(e) => updateLink(s.id, l.id, { note: e.target.value })} />
                </li>
              ))}
            </ul>

            <div className="mt-4 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => updateSection(s.id, { links: [...s.links, { id: newId(), title: "", url: "", note: "" }] })}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
              >
                <Plus size={15} aria-hidden /> Add a link
              </button>
              <button
                type="button"
                onClick={() => { touch(); setSections((prev) => prev.filter((x) => x.id !== s.id)); }}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-fg"
              >
                <Trash2 size={14} aria-hidden /> Remove section
              </button>
            </div>
          </fieldset>
        ))}

        <button
          type="button"
          onClick={() => { touch(); setSections((prev) => [...prev, { id: newId(), title: "", summary: "", links: [{ id: newId(), title: "", url: "", note: "" }] }]); }}
          className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-medium text-fg hover:bg-surface"
        >
          <Plus size={15} aria-hidden /> Add a section
        </button>
      </div>

      <aside aria-label="Your llms.txt" className="min-w-0 space-y-5 lg:sticky lg:top-24">
        <div className="rounded-card border border-border bg-white p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="font-bold text-fg">llms.txt</p>
            <div className="flex gap-2">
              <button type="button" onClick={copy} className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-1.5 text-sm font-medium text-fg hover:bg-surface">
                {copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />} {copied ? "Copied" : "Copy"}
              </button>
              <button type="button" onClick={download} className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-3 py-1.5 text-sm font-medium text-primary-fg">
                <Download size={14} aria-hidden /> Download
              </button>
            </div>
          </div>
          <pre className="max-h-[28rem] overflow-auto whitespace-pre-wrap break-words rounded-xl bg-surface p-4 font-mono text-xs leading-relaxed text-fg">{text}</pre>
          {warnings.length > 0 ? (
            <ul aria-live="polite" className="mt-4 list-disc space-y-1 pl-4 text-sm leading-relaxed text-muted">
              {warnings.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          ) : (
            <p aria-live="polite" className="mt-4 text-sm text-muted">The file follows the llms.txt format. Upload it so it opens at yourdomain.com/llms.txt.</p>
          )}
        </div>

        <div className="rounded-card border border-border bg-surface p-5">
          <p className="font-bold text-fg">An llms.txt file is the easy part</p>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Whether ChatGPT, Claude or Google&rsquo;s AI can reach your pages at all is decided by your robots.txt, your
            firewall and how your pages are built. Check that first.
          </p>
          <div className="mt-4 grid gap-2">
            <Link
              href={"/ai-search-checker" as Route}
              onClick={() => track("cta_click", { label: "llms_tool_to_ai_checker" })}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-medium text-fg hover:bg-surface-2"
            >
              Check your site for AI search <ArrowRight size={15} aria-hidden />
            </Link>
            <Link
              href={"/services/generative-engine-optimization" as Route}
              onClick={() => track("cta_click", { label: "llms_tool_to_geo" })}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-medium text-fg hover:bg-surface-2"
            >
              Get cited by AI assistants <ArrowRight size={15} aria-hidden />
            </Link>
            <a
              href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(message)}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("whatsapp_click", { label: "llms_txt_generator" })}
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
