"use client";

import { useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import { ArrowRight, Check, CircleAlert, Info, Loader2, MessageCircle, X } from "lucide-react";
import { AI_CHECK_API, AI_CHECK_ROUTE } from "@/content/ai-checker/index";
import { SITE } from "@/content/site";
import { track } from "@/lib/analytics";
import type { AiCheckResult, Verdict } from "@/lib/tools/ai-check";

const ICON: Record<Verdict, { Icon: typeof Check; cls: string; label: string }> = {
  pass: { Icon: Check, cls: "bg-primary/10 text-primary", label: "Pass" },
  warn: { Icon: CircleAlert, cls: "bg-blush/60 text-fg", label: "Check" },
  fail: { Icon: X, cls: "bg-coral/25 text-fg", label: "Fix" },
  info: { Icon: Info, cls: "bg-surface-2 text-muted", label: "Note" },
};

/**
 * The form posts nowhere but our own /api/tools/ai-check. The address the
 * visitor types is sent there to be fetched; nothing is stored beyond a
 * ten-minute cache of the result.
 */
export default function AiSearchChecker() {
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<AiCheckResult | null>(null);

  async function run(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim() || busy) return;
    setBusy(true);
    setError("");
    setResult(null);
    track("tool_use", { label: "ai_search_checker" });
    try {
      const res = await fetch(`${AI_CHECK_API}?url=${encodeURIComponent(url.trim())}`);
      const body = await res.json();
      if (!res.ok) setError(body.error ?? "The check did not finish. Try again.");
      else setResult(body as AiCheckResult);
    } catch {
      setError("The check did not finish. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  const problems = result?.checks.filter((c) => c.verdict === "fail" || c.verdict === "warn") ?? [];
  const message = result
    ? [
        `Hi Arjun, I ran the AI search checker (${SITE.url}${AI_CHECK_ROUTE}) on ${result.url}.`,
        `Score: ${result.score.passed} of ${result.score.total}.`,
        ...(problems.length ? ["To fix:", ...problems.map((p) => `- ${p.label}`)] : []),
      ].join("\n")
    : "";

  return (
    <div className="mx-auto max-w-3xl">
      <form onSubmit={run} className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor="ai-check-url" className="sr-only">
          Website address
        </label>
        <input
          id="ai-check-url"
          type="text"
          inputMode="url"
          autoComplete="url"
          placeholder="yourbusiness.com.np"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="min-w-0 flex-1 rounded-xl border border-border bg-white px-4 py-3 text-fg placeholder:text-muted focus:border-primary focus:outline-none"
        />
        <button
          type="submit"
          disabled={busy || !url.trim()}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 font-medium text-primary-fg disabled:opacity-60"
        >
          {busy ? <Loader2 size={16} className="animate-spin" aria-hidden /> : null}
          {busy ? "Checking…" : "Check my site"}
        </button>
      </form>
      <p className="mt-2 text-xs text-muted">Checks the home page. Takes up to 20 seconds. Only public websites can be checked.</p>

      <div aria-live="polite">
        {error && <p className="mt-6 rounded-card border border-border bg-white p-4 text-fg">{error}</p>}

        {result && (
          <div className="mt-8 space-y-8">
            <div className="rounded-card border border-border bg-white p-6">
              <p className="text-sm text-muted break-all">{result.url}</p>
              <p className="mt-1 text-3xl font-extrabold text-fg">
                {result.score.passed} of {result.score.total} checks passed
              </p>
              <p className="mt-2 text-sm text-muted">
                {problems.length === 0
                  ? "AI search can reach and read this page. The next step is content worth citing."
                  : `${problems.length} thing${problems.length > 1 ? "s" : ""} to fix or check below.`}
              </p>
            </div>

            <ul className="divide-y divide-border border-y border-border">
              {result.checks.map((c) => {
                const v = ICON[c.verdict];
                return (
                  <li key={c.id} className="flex gap-4 py-4">
                    <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${v.cls}`} title={v.label}>
                      <v.Icon size={16} aria-hidden />
                      <span className="sr-only">{v.label}</span>
                    </span>
                    <span className="min-w-0">
                      <span className="block font-semibold text-fg">{c.label}</span>
                      <span className="mt-1 block leading-relaxed text-muted">{c.detail}</span>
                    </span>
                  </li>
                );
              })}
            </ul>

            <div>
              <h2 className="text-xl font-bold text-fg">Crawler by crawler</h2>
              <p className="mt-1 text-sm text-muted">What robots.txt allows on the home page.</p>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[480px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-muted">
                      <th className="py-2 pr-4 font-medium">Crawler</th>
                      <th className="py-2 pr-4 font-medium">Used for</th>
                      <th className="py-2 font-medium">Home page</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.bots.map((b) => (
                      <tr key={b.name} className="border-b border-border">
                        <td className="py-2 pr-4 font-medium text-fg">{b.name}</td>
                        <td className="py-2 pr-4 text-muted">
                          {b.owner}
                          {b.purpose === "training" ? " (training)" : ""}
                        </td>
                        <td className={`py-2 font-medium ${b.allowed ? "text-primary" : b.purpose === "answers" ? "font-bold text-fg" : "text-muted"}`}>
                          {b.allowed ? "Allowed" : "Blocked"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-card bg-surface p-6">
              <p className="text-lg font-bold text-fg">
                {problems.length ? "Want these fixed?" : "Ready for the next step?"}
              </p>
              <p className="mt-2 leading-relaxed text-muted">
                Passing these checks means AI tools can read the site. Being cited takes pages that answer the questions
                your customers ask, written so an assistant can quote them. That is the work I do.
              </p>
              <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                <a
                  href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(message)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => track("whatsapp_click", { label: "ai_search_checker", problems: problems.length })}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-medium text-primary-fg"
                >
                  <MessageCircle size={16} aria-hidden /> Send this result on WhatsApp
                </a>
                <Link
                  href={"/services/generative-engine-optimization" as Route}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-medium text-fg hover:bg-surface"
                >
                  How AI search optimisation works <ArrowRight size={15} aria-hidden />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
