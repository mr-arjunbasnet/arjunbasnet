"use client";

import { useState } from "react";
import { MessageCircle, RotateCcw } from "lucide-react";
import { RULE_COUNT, RULE_GROUPS, RULES_ROUTE } from "@/content/ecommerce-rules/index";
import { SITE } from "@/content/site";
import { track } from "@/lib/analytics";

const ITEMS = RULE_GROUPS.flatMap((g) => g.items);

/**
 * The checklist. Every rule is server-rendered text, so the page is useful
 * (and quotable) before or without JavaScript; ticking only adds the count and
 * the list of gaps. Answers stay in component state: nothing is stored or sent
 * unless the visitor opens WhatsApp themselves.
 */
export default function RulesChecker() {
  const [done, setDone] = useState<ReadonlySet<string>>(new Set());
  const gaps = ITEMS.filter((i) => !done.has(i.id));
  const started = done.size > 0;

  const toggle = (id: string) =>
    setDone((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  const message = [
    `Hi Arjun, I used the e-commerce rules checker (${SITE.url}${RULES_ROUTE}). My store has ${done.size} of ${RULE_COUNT}.`,
    ...(gaps.length ? ["Missing or not sure:", ...gaps.map((g) => `- ${g.label}`)] : []),
  ].join("\n");

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_300px] lg:items-start">
      <div className="space-y-12">
        {RULE_GROUPS.map((group) => (
          <fieldset key={group.id} className="min-w-0">
            <legend className="text-2xl font-extrabold text-fg">{group.title}</legend>
            <p className="mt-2 mb-5 max-w-2xl leading-relaxed text-muted">{group.intro}</p>
            <ul className="divide-y divide-border border-y border-border">
              {group.items.map((item) => (
                <li key={item.id}>
                  <label className="flex cursor-pointer gap-4 py-4 transition-colors hover:bg-surface">
                    <input
                      type="checkbox"
                      checked={done.has(item.id)}
                      onChange={() => toggle(item.id)}
                      aria-describedby={`${item.id}-detail`}
                      className="mt-1 h-5 w-5 shrink-0 accent-primary"
                    />
                    <span className="min-w-0">
                      <span className="block font-semibold text-fg">{item.label}</span>
                      <span id={`${item.id}-detail`} className="mt-1 block leading-relaxed text-muted">
                        {item.detail} <span className="text-sm text-fg">({item.ref})</span>
                      </span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </fieldset>
        ))}
      </div>

      <aside aria-label="Your result" className="rounded-card border border-border bg-white p-6 lg:sticky lg:top-24">
        <p aria-live="polite" className="text-lg font-bold text-fg">
          {done.size} of {RULE_COUNT} in place
        </p>
        <div aria-hidden className="mt-3 h-2 overflow-hidden rounded-pill bg-surface-2">
          <div
            className="h-full origin-left rounded-pill bg-primary transition-transform duration-300"
            style={{ transform: `scaleX(${done.size / RULE_COUNT})` }}
          />
        </div>
        {!started && (
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Tick what your store already has. What is left is your to-do list.
          </p>
        )}
        {started && gaps.length > 0 && (
          <>
            <p className="mt-5 text-sm font-semibold text-fg">Still to do</p>
            <ul className="mt-2 max-h-64 list-disc space-y-1.5 overflow-y-auto pl-4 text-sm text-muted">
              {gaps.map((g) => (
                <li key={g.id}>{g.label}</li>
              ))}
            </ul>
          </>
        )}
        {gaps.length === 0 && (
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Everything on this list is in place. Ask the Department or a lawyer about anything particular to your trade.
          </p>
        )}
        {started && (
          <div className="mt-6 grid gap-2">
            <a
              href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(message)}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("whatsapp_click", { label: "ecommerce_rules_checker", gaps: gaps.length })}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-medium text-primary-fg"
            >
              <MessageCircle size={16} aria-hidden /> Send this list on WhatsApp
            </a>
            <button
              type="button"
              onClick={() => setDone(new Set())}
              className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-muted hover:text-fg"
            >
              <RotateCcw size={14} aria-hidden /> Start again
            </button>
          </div>
        )}
        <p className="mt-5 text-xs leading-relaxed text-muted">Your answers stay in this browser tab.</p>
      </aside>
    </div>
  );
}
