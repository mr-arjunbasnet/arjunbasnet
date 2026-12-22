"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowRight, Check, Copy, Download, MessageCircle, Printer } from "lucide-react";
import {
  DOCUMENTS,
  NP_DOMAIN_ROUTE,
  REGISTRY_ADDRESS,
  ZONES,
  type ApplicantType,
} from "@/content/np-domain/index";
import { SITE } from "@/content/site";
import { track } from "@/lib/analytics";

interface Fields {
  type: ApplicantType;
  name: string;
  regNo: string;
  address: string;
  signatory: string;
  designation: string;
  label: string;
  zone: string;
  purpose: string;
  phone: string;
  email: string;
  ns1: string;
  ns2: string;
  letterhead: boolean;
}

const EMPTY: Fields = {
  type: "organisation",
  name: "",
  regNo: "",
  address: "",
  signatory: "",
  designation: "",
  label: "",
  zone: "com.np",
  purpose: "",
  phone: "",
  email: "",
  ns1: "",
  ns2: "",
  letterhead: true,
};

const or = (v: string, placeholder: string) => v.trim() || `[${placeholder}]`;

const noop = () => () => {};

function today() {
  return new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

/** The domain checks the registry states in its terms and rejection causes. */
function domainWarnings(f: Fields): string[] {
  const label = f.label.trim().toLowerCase();
  if (!label) return [];
  const out: string[] = [];
  if (label.length < 3) out.push("The registry needs at least 3 characters.");
  if (!/^[a-z0-9-]+$/.test(label)) out.push("Use only letters, numbers and hyphens, without spaces or dots.");
  if (label.startsWith("-") || label.endsWith("-")) out.push("A hyphen cannot be the first or last character.");
  if (label.startsWith("xn--")) out.push("Names starting with xn-- are not offered.");
  const squashed = f.name.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (f.type === "organisation" && squashed && !squashed.includes(label.replace(/-/g, ""))) {
    out.push("Check that the name matches your registered name, or a brand, product or service you can show.");
  }
  if (f.type === "individual") {
    out.push("Use your own name as it appears on your identity document. A surname alone is refused.");
  }
  return out;
}

export function buildLetter(f: Fields, date: string): string {
  const org = f.type === "organisation";
  const domain = `${or(f.label.trim().toLowerCase(), "name")}.${f.zone}`;
  const we = org ? "We" : "I";
  const our = org ? "our" : "my";
  const ns = [f.ns1.trim(), f.ns2.trim()].filter(Boolean);

  const intro = org
    ? `${or(f.name, "Organisation name")}, ${or(f.address, "address")}${
        f.regNo.trim() ? `, registration number ${f.regNo.trim()},` : ","
      } requests the registration of the domain name ${domain}.`
    : `I, ${or(f.name, "Full name")}, of ${or(f.address, "address")}, request the registration of the domain name ${domain} for my personal use.`;

  const match = org
    ? `The name corresponds to ${our} registered name, ${or(f.name, "Organisation name")}, as shown on the enclosed registration certificate.`
    : `The name is based on my name as it appears on the enclosed identity document.`;

  const lines = [
    `Date: ${date}`,
    "",
    "To,",
    ...REGISTRY_ADDRESS,
    "",
    `Subject: Request for registration of the domain name ${domain}`,
    "",
    "Dear Hostmaster,",
    "",
    intro,
    "",
    `${match} ${we} will use the domain for ${or(f.purpose, "purpose of the website and email")}.`,
    "",
    ...(ns.length ? ["Name servers:", ...ns.map((n, i) => `  ${i + 1}. ${n}`), ""] : []),
    "Administrative contact:",
    `  Name: ${or(f.signatory || (org ? "" : f.name), "Contact name")}`,
    ...(org ? [`  Designation: ${or(f.designation, "Designation")}`] : []),
    `  Mobile: ${or(f.phone, "Mobile number")}`,
    `  Email: ${or(f.email, "Email address")}`,
    "",
    `${we} confirm that the information in ${our} application is true, that ${we.toLowerCase()} intend to use the domain regularly, and that to ${our} knowledge its use does not infringe any trademark or other right of a third party.`,
    "",
    "Enclosed:",
    ...DOCUMENTS[f.type].map((d, i) => `  ${i + 1}. ${d}`),
    "",
    "Yours faithfully,",
    "",
    "",
    "______________________________",
    or(f.signatory || (org ? "" : f.name), org ? "Name of authorised person" : "Full name"),
    ...(org ? [or(f.designation, "Designation"), or(f.name, "Organisation name"), "(Authorised signature and official stamp)"] : ["(Signature)"]),
  ];
  return lines.join("\n");
}

const input =
  "mt-1 block w-full rounded-xl border border-border bg-white px-3 py-2 text-fg placeholder:text-muted focus:border-primary focus:outline-none";
const label = "block text-sm font-medium text-fg";

/**
 * Server-rendered with placeholders, so the page shows a complete sample
 * letter before or without JavaScript. Everything stays in this tab: the
 * letter is built in the browser and nothing is sent anywhere.
 */
export default function CoverLetterGenerator() {
  const [f, setF] = useState<Fields>(EMPTY);
  const [touched, setTouched] = useState(false);
  const [copied, setCopied] = useState(false);
  // The page is static: the server renders a placeholder, the browser its own date.
  const date = useSyncExternalStore(noop, today, () => "[date]");

  const letter = buildLetter(f, date);
  const warnings = domainWarnings(f);
  const org = f.type === "organisation";
  const domain = f.label.trim() ? `${f.label.trim().toLowerCase()}.${f.zone}` : "";

  const update = <K extends keyof Fields>(key: K, value: Fields[K]) => {
    setF((prev) => ({ ...prev, [key]: value }));
    if (!touched) {
      track("tool_use", { label: "np_domain_cover_letter" });
      setTouched(true);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(letter);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: the visitor can still select the text.
    }
  };

  const download = () => {
    const blob = new Blob([letter], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${domain || "np-domain"}-request-letter.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const message = `Hi Arjun, I used the .np domain cover letter generator (${SITE.url}${NP_DOMAIN_ROUTE})${
    domain ? ` for ${domain}` : ""
  }. I would like to talk about a website.`;

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-start">
      {/* Print only the letter, with room for a printed letterhead if asked. */}
      <style>{`@media print {
  body * { visibility: hidden !important; }
  #np-letter, #np-letter * { visibility: visible !important; }
  #np-letter { position: absolute; left: 0; top: 0; width: 100%; border: 0 !important; box-shadow: none !important; padding: ${
    f.letterhead && org ? "45mm" : "20mm"
  } 20mm 20mm !important; font-size: 12pt; }
  @page { margin: 0; }
}`}</style>

      <form className="min-w-0 space-y-6 print:hidden" onSubmit={(e) => e.preventDefault()}>
        <fieldset className="min-w-0">
          <legend className="text-lg font-bold text-fg">Who is applying?</legend>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {(["organisation", "individual"] as const).map((t) => (
              <label
                key={t}
                className={`cursor-pointer rounded-card border p-4 transition-colors ${
                  f.type === t ? "border-primary bg-white" : "border-border hover:bg-surface"
                }`}
              >
                <input
                  type="radio"
                  name="applicant"
                  checked={f.type === t}
                  onChange={() => update("type", t)}
                  className="sr-only"
                />
                <span className="block font-semibold text-fg">{t === "organisation" ? "Company or organisation" : "Individual"}</span>
                <span className="mt-1 block text-sm text-muted">
                  {t === "organisation" ? "Letterhead, signature and stamp" : "For a personal-name domain"}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className={`${label} sm:col-span-2`}>
            {org ? "Registered name of the organisation" : "Your full name, as on your citizenship"}
            <input className={input} value={f.name} onChange={(e) => update("name", e.target.value)} autoComplete={org ? "organization" : "name"} />
          </label>
          {org && (
            <label className={label}>
              Registration number <span className="font-normal text-muted">(optional)</span>
              <input className={input} value={f.regNo} onChange={(e) => update("regNo", e.target.value)} />
            </label>
          )}
          <label className={`${label} ${org ? "" : "sm:col-span-2"}`}>
            Address
            <input className={input} value={f.address} onChange={(e) => update("address", e.target.value)} placeholder="Ward, municipality, district" autoComplete="street-address" />
          </label>
        </div>

        <fieldset className="min-w-0">
          <legend className={label}>Domain you want</legend>
          <div className="mt-1 flex min-w-0 items-stretch gap-2">
            <input
              className={`${input} mt-0 min-w-0 flex-1`}
              value={f.label}
              onChange={(e) => update("label", e.target.value)}
              placeholder="yourname"
              aria-label="Domain name, without the ending"
              autoCapitalize="none"
              spellCheck={false}
            />
            <select
              className="rounded-xl border border-border bg-white px-2 text-fg focus:border-primary focus:outline-none"
              value={f.zone}
              onChange={(e) => update("zone", e.target.value)}
              aria-label="Domain ending"
            >
              {ZONES.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.label}
                </option>
              ))}
            </select>
          </div>
          <p className="mt-1.5 text-sm text-muted">{ZONES.find((z) => z.id === f.zone)?.note}</p>
          {warnings.length > 0 && (
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-fg">
              {warnings.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          )}
        </fieldset>

        <label className={label}>
          What the domain is for
          <input className={input} value={f.purpose} onChange={(e) => update("purpose", e.target.value)} placeholder="our business website and email" />
        </label>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {org && (
            <>
              <label className={label}>
                Authorised person
                <input className={input} value={f.signatory} onChange={(e) => update("signatory", e.target.value)} autoComplete="name" />
              </label>
              <label className={label}>
                Designation
                <input className={input} value={f.designation} onChange={(e) => update("designation", e.target.value)} placeholder="Managing Director" />
              </label>
            </>
          )}
          <label className={label}>
            Mobile
            <input className={input} value={f.phone} onChange={(e) => update("phone", e.target.value)} inputMode="tel" autoComplete="tel" />
          </label>
          <label className={label}>
            Email
            <input className={input} value={f.email} onChange={(e) => update("email", e.target.value)} type="email" autoComplete="email" />
          </label>
        </div>

        <details className="rounded-card bg-surface p-4">
          <summary className="cursor-pointer text-sm font-medium text-fg">Name servers (optional)</summary>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            From your hosting company, such as ns1.example.com. The registry does not accept an IP address here. Leave
            blank if you do not have hosting yet.
          </p>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input className={input} value={f.ns1} onChange={(e) => update("ns1", e.target.value)} placeholder="ns1.example.com" aria-label="Name server 1" spellCheck={false} />
            <input className={input} value={f.ns2} onChange={(e) => update("ns2", e.target.value)} placeholder="ns2.example.com" aria-label="Name server 2" spellCheck={false} />
          </div>
        </details>

        {org && (
          <label className="flex items-center gap-3 text-sm text-fg">
            <input type="checkbox" checked={f.letterhead} onChange={(e) => update("letterhead", e.target.checked)} className="h-4 w-4 accent-primary" />
            Leave room at the top for printing on letterhead
          </label>
        )}
      </form>

      <div className="min-w-0 lg:sticky lg:top-24">
        <div className="mb-3 flex flex-wrap gap-2 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-medium text-primary-fg"
          >
            <Printer size={16} aria-hidden /> Print or save
          </button>
          <button
            type="button"
            onClick={copy}
            className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-medium text-fg hover:bg-surface"
          >
            {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />} {copied ? "Copied" : "Copy text"}
          </button>
          <button
            type="button"
            onClick={download}
            className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-medium text-fg hover:bg-surface"
          >
            <Download size={16} aria-hidden /> Download .txt
          </button>
        </div>

        <pre
          id="np-letter"
          aria-label="Your letter"
          className="max-h-[70vh] overflow-auto whitespace-pre-wrap break-words rounded-card border border-border bg-white p-6 font-sans text-sm leading-relaxed text-fg lg:max-h-none"
        >
          {letter}
        </pre>

        <div className="mt-4 rounded-card bg-surface p-5 text-sm leading-relaxed text-muted print:hidden">
          <p className="font-semibold text-fg">Before you upload</p>
          <ol className="mt-2 list-decimal space-y-1 pl-5">
            {org ? (
              <li>Print it on your letterhead, sign it and stamp it.</li>
            ) : (
              <li>Print it and sign it.</li>
            )}
            <li>Scan or photograph it as a JPG or PNG under 800 KB. The registry does not take PDFs.</li>
            <li>Apply at register.com.np and upload it with the documents listed in the letter.</li>
          </ol>
        </div>

        <div className="mt-4 rounded-card border border-border bg-white p-5 print:hidden">
          <p className="font-bold text-fg">Got the domain? Next is the website.</p>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            A free domain is the cheap part. I build fast websites for businesses in Nepal, and can set up the name
            servers and email for you.
          </p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <a
              href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(message)}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("whatsapp_click", { label: "np_domain_cover_letter" })}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-medium text-primary-fg"
            >
              <MessageCircle size={16} aria-hidden /> Ask on WhatsApp
            </a>
            <Link
              href="/website-cost-calculator"
              onClick={() => track("cta_click", { label: "np_domain_to_calculator" })}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-medium text-fg hover:bg-surface"
            >
              What would a website cost? <ArrowRight size={15} aria-hidden />
            </Link>
          </div>
          <Link href="/services/web-development" className="mt-3 inline-block text-sm font-medium text-primary hover:underline">
            See website development
          </Link>
        </div>
      </div>
    </div>
  );
}
