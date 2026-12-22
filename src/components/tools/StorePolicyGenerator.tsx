"use client";

import { useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import { ArrowRight, Copy, Download, MessageCircle, Printer } from "lucide-react";
import { STORE_POLICY_ROUTE } from "@/content/store-policy/index";
import { SITE } from "@/content/site";
import { track } from "@/lib/analytics";

/*
 * Clauses repeat figures from src/content/ecommerce-rules/index.ts: refunds
 * within seven days (Act s.10; Directive 9(3)), complaints decided within 15
 * days (Act s.33; Directive 12), records kept at least five years (Directive
 * 14), encryption of identifying data (Directive 8(1)), customer control of
 * their details (Act s.12). Change them there first.
 */

interface Fields {
  businessName: string;
  address: string;
  pan: string;
  listingNumber: string;
  website: string;
  email: string;
  phone: string;
  complaints: string;
  sells: string;
  delivery: string;
  returnDays: string;
  changeOfMind: boolean;
  nonReturnable: string;
  shipping: "store" | "customer" | "split";
  refundTo: "original" | "bank";
  accounts: boolean;
  data: string[];
  payments: string[];
  analytics: string[];
}

const DATA_OPTIONS = ["Name", "Phone number", "Delivery address", "Email address", "Date of birth", "Order history"];
const PAYMENT_OPTIONS = ["eSewa", "Khalti", "Fonepay", "Bank card gateway", "Cash on delivery"];
const ANALYTICS_OPTIONS = ["Google Analytics", "Meta Pixel", "Microsoft Clarity"];

const DEFAULTS: Fields = {
  businessName: "",
  address: "",
  pan: "",
  listingNumber: "",
  website: "",
  email: "",
  phone: "",
  complaints: "",
  sells: "",
  delivery: "inside the Kathmandu Valley and to other districts by courier",
  returnDays: "7",
  changeOfMind: true,
  nonReturnable: "innerwear, opened cosmetics and perishable food",
  shipping: "split",
  refundTo: "original",
  accounts: true,
  data: ["Name", "Phone number", "Delivery address", "Email address", "Order history"],
  payments: ["eSewa", "Khalti", "Cash on delivery"],
  analytics: ["Google Analytics"],
};

/** Empty fields show as a bracketed gap to fill, so the draft is never silently wrong. */
const v = (s: string, gap: string) => (s.trim() ? s.trim() : `[${gap}]`);

const list = (items: string[]) =>
  items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;

function privacyPolicy(f: Fields, today: string) {
  const name = v(f.businessName, "business name");
  const site = v(f.website, "website address");
  const online = f.payments.filter((p) => p !== "Cash on delivery");
  return [
    `PRIVACY POLICY`,
    `${name}, ${site}`,
    `Last updated: ${today}`,
    ``,
    `1. Who we are`,
    `${name} is a business registered in Nepal, with its registered office at ${v(f.address, "registered address")}. PAN/VAT: ${v(f.pan, "PAN or VAT number")}. E-commerce listing number: ${v(f.listingNumber, "listing number from the Department of Commerce, Supplies and Consumer Protection")}.`,
    ``,
    `2. What we collect, and why`,
    `When you order from us, we collect your ${list(f.data.map((d) => d.toLowerCase())) || "[details you collect]"}. We use them to process and deliver your order, send your invoice, contact you about the order, and handle returns and complaints. We ask for your consent when you place an order or create an account, and we collect only what we need for those purposes.`,
    ``,
    `3. Payments`,
    online.length
      ? `Online payments are handled by ${list(online)}, which are payment services approved by Nepal Rastra Bank. You enter your wallet PIN, bank login or card details with them, not on our website. We keep the order number, amount, payment status and the provider's transaction number.`
      : `We do not take payments online. We keep the order number, amount and payment status.`,
    ...(f.payments.includes("Cash on delivery") ? [`For cash on delivery, we issue an electronic invoice.`] : []),
    ``,
    `4. How we protect your details`,
    `Passwords, phone numbers, addresses, dates of birth and other details that identify you are stored encrypted. Only staff who need them to fulfil or support your order can see them. If your details are ever exposed, we will stop the affected service, fix the cause and tell you and the public.`,
    ``,
    `5. Who we share them with`,
    `We share your name, phone number and address with the delivery company that brings your order, and payment details with the payment provider you choose. We do not sell your details. We give them to government authorities only when the law requires it.`,
    ``,
    `6. Your choices`,
    f.accounts
      ? `You can see and correct your details in your account, and you can close your account at any time. You can also ask us to do this for you using the contact details below.`
      : `You can ask us to show, correct or remove the details we hold about you using the contact details below.`,
    ``,
    `7. Cookies and analytics`,
    f.analytics.length
      ? `Our website uses ${list(f.analytics)} to understand how visitors use the site, which helps us improve it. These tools may set cookies in your browser. You can block or delete cookies in your browser settings.`
      : `Our website uses only the cookies needed for your basket and login to work.`,
    ``,
    `8. How long we keep records`,
    `We keep records of transactions, invoices and complaints for at least five years, as Nepal's e-commerce rules require, and longer where tax law asks for it. Other details are deleted when we no longer need them.`,
    ``,
    `9. Contact and complaints`,
    `Questions or complaints about your details: ${v(f.complaints, "name or team that handles complaints")}, ${v(f.email, "email")}, ${v(f.phone, "phone")}. We acknowledge every complaint straight away and give a decision with reasons within 15 days.`,
    ``,
    `If we change this policy, we will update it on this page and change the date above.`,
  ].join("\n");
}

function returnPolicy(f: Fields, today: string) {
  const name = v(f.businessName, "business name");
  const days = v(f.returnDays, "number of");
  const shipping =
    f.shipping === "store"
      ? `We pay for the return delivery in every case.`
      : f.shipping === "customer"
        ? `If the item matches its description, you pay for the return delivery. If it does not, we pay.`
        : `If the item is faulty, wrong or does not match its description, we pay for the return delivery. For any other return, you pay for it.`;
  return [
    `RETURN AND REFUND POLICY`,
    `${name}, ${v(f.website, "website address")}`,
    `Last updated: ${today}`,
    ``,
    `1. What we sell and where we deliver`,
    `We sell ${v(f.sells, "what you sell")} and deliver ${v(f.delivery, "delivery areas")}. The delivery charge and expected delivery time are shown before you pay.`,
    ``,
    `2. Cancelling an order`,
    `You can cancel an order at any time before it is dispatched, and we refund the full amount. After dispatch, follow the return steps below.`,
    ``,
    `3. Items that are faulty, wrong or not as described`,
    `If an item does not match the description or pictures on our site, you can return it unused and undamaged, and we will take it back. We will offer you a replacement of the same value. If you do not want the replacement, we refund the full amount, including tax, within 7 days.`,
    ``,
    `4. Changing your mind`,
    f.changeOfMind
      ? `You can also return an item you no longer want within ${days} days of delivery, unused, undamaged and in its original packaging, with the invoice.`
      : `We do not accept returns of items that match their description, except as set out in section 3.`,
    ...(f.nonReturnable.trim()
      ? [`For hygiene and safety reasons, ${f.nonReturnable.trim()} cannot be returned once opened or used, unless they are faulty or not as described.`]
      : []),
    ``,
    `5. Return delivery`,
    shipping,
    ``,
    `6. How refunds are paid`,
    f.refundTo === "original"
      ? `Refunds go back to the payment method you used. For cash on delivery, we refund to your bank account or wallet.`
      : `Refunds are paid to your bank account. For wallet payments, the money goes back to the same wallet.`,
    `We pay a refund that is due within 7 days of receiving the returned item, and send you a record of it.`,
    ``,
    `7. How to start a return or complaint`,
    `Contact ${v(f.complaints, "name or team that handles complaints")} at ${v(f.email, "email")} or ${v(f.phone, "phone")}, with your order number and a photo if the item is faulty. We acknowledge your request straight away and give a decision with reasons within 15 days.`,
    ``,
    `Business details: ${name}, ${v(f.address, "registered address")}. PAN/VAT: ${v(f.pan, "PAN or VAT number")}. E-commerce listing number: ${v(f.listingNumber, "listing number")}.`,
  ].join("\n");
}

const input =
  "mt-1 w-full rounded-xl border border-border bg-white px-3 py-2 text-fg placeholder:text-muted/70 focus:border-primary focus:outline-none";
const labelCls = "block text-sm font-medium text-fg";

export default function StorePolicyGenerator() {
  const [f, setF] = useState<Fields>(DEFAULTS);
  const [tab, setTab] = useState<"privacy" | "returns">("privacy");
  const [touched, setTouched] = useState(false);
  const [copied, setCopied] = useState(false);

  // A fixed placeholder, not today's date: the server-rendered and hydrated
  // text must match, and the right date is the day the store publishes it.
  const today = "[date you publish it]";
  const doc = tab === "privacy" ? privacyPolicy(f, today) : returnPolicy(f, today);
  const fileName = tab === "privacy" ? "privacy-policy.txt" : "return-and-refund-policy.txt";

  const update = <K extends keyof Fields>(key: K, value: Fields[K]) => {
    setF((prev) => ({ ...prev, [key]: value }));
    if (!touched) track("tool_use", { label: "store_policy_generator" });
    setTouched(true);
  };
  const toggle = (key: "data" | "payments" | "analytics", item: string) =>
    update(key, f[key].includes(item) ? f[key].filter((x) => x !== item) : [...f[key], item]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(doc);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };
  const download = () => {
    const url = URL.createObjectURL(new Blob([doc], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  };
  const print = () => {
    const w = window.open("", "_blank");
    if (!w) return;
    const esc = doc.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    w.document.write(
      `<!doctype html><title>${fileName}</title><pre style="font:14px/1.6 system-ui,sans-serif;white-space:pre-wrap;max-width:46em;margin:2em auto">${esc}</pre>`,
    );
    w.document.close();
    w.focus();
    w.print();
  };

  const text = (key: keyof Fields, label: string, placeholder: string, type = "text") => (
    <label className={labelCls}>
      {label}
      <input
        type={type}
        value={f[key] as string}
        placeholder={placeholder}
        onChange={(e) => update(key, e.target.value as never)}
        className={input}
      />
    </label>
  );
  const checks = (key: "data" | "payments" | "analytics", options: string[]) => (
    <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
      {options.map((o) => (
        <label key={o} className="inline-flex cursor-pointer items-center gap-2 text-fg">
          <input type="checkbox" checked={f[key].includes(o)} onChange={() => toggle(key, o)} className="h-4 w-4 accent-primary" />
          {o}
        </label>
      ))}
    </div>
  );

  const message = `Hi Arjun, I used the store policy generator (${SITE.url}${STORE_POLICY_ROUTE})${
    f.businessName.trim() ? ` for ${f.businessName.trim()}` : ""
  }. Can you check my store against the e-commerce rules?`;

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-start">
      <form className="min-w-0 space-y-8" onSubmit={(e) => e.preventDefault()}>
        <fieldset className="min-w-0 space-y-4">
          <legend className="mb-1 text-2xl font-extrabold text-fg">Your business</legend>
          {text("businessName", "Business name", "Himal Goods Pvt. Ltd.")}
          {text("address", "Registered address", "Ward 10, Baneshwor, Kathmandu")}
          <div className="grid gap-4 sm:grid-cols-2">
            {text("pan", "PAN or VAT number", "123456789")}
            {text("listingNumber", "E-commerce listing number", "Leave blank until issued")}
          </div>
          {text("website", "Website", "www.example.com.np")}
          <div className="grid gap-4 sm:grid-cols-2">
            {text("email", "Email", "help@example.com.np", "email")}
            {text("phone", "Phone", "98XXXXXXXX", "tel")}
          </div>
          {text("complaints", "Who handles complaints", "Customer care team, or a named person")}
        </fieldset>

        <fieldset className="min-w-0 space-y-4">
          <legend className="mb-1 text-2xl font-extrabold text-fg">Orders and returns</legend>
          {text("sells", "What you sell", "clothing and accessories")}
          {text("delivery", "Where you deliver", "inside the Kathmandu Valley")}
          <label className="flex cursor-pointer items-center gap-2 text-fg">
            <input type="checkbox" checked={f.changeOfMind} onChange={(e) => update("changeOfMind", e.target.checked)} className="h-4 w-4 accent-primary" />
            Accept returns when a customer changes their mind
          </label>
          {f.changeOfMind && text("returnDays", "Days to return a change-of-mind item", "7", "number")}
          {text("nonReturnable", "Items that cannot be returned once opened", "innerwear, opened cosmetics")}
          <label className={labelCls}>
            Who pays for return delivery
            <select value={f.shipping} onChange={(e) => update("shipping", e.target.value as Fields["shipping"])} className={input}>
              <option value="split">The store if faulty or wrong, the customer otherwise</option>
              <option value="store">Always the store</option>
              <option value="customer">The customer unless the item is not as described</option>
            </select>
          </label>
          <label className={labelCls}>
            Where refunds go
            <select value={f.refundTo} onChange={(e) => update("refundTo", e.target.value as Fields["refundTo"])} className={input}>
              <option value="original">Back to the payment method used</option>
              <option value="bank">To the customer&rsquo;s bank account</option>
            </select>
          </label>
        </fieldset>

        <fieldset className="min-w-0 space-y-4">
          <legend className="mb-1 text-2xl font-extrabold text-fg">Data and payments</legend>
          <div>
            <p className={labelCls}>Details you collect</p>
            {checks("data", DATA_OPTIONS)}
          </div>
          <div>
            <p className={labelCls}>How customers pay</p>
            {checks("payments", PAYMENT_OPTIONS)}
          </div>
          <div>
            <p className={labelCls}>Analytics on the site</p>
            {checks("analytics", ANALYTICS_OPTIONS)}
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-fg">
            <input type="checkbox" checked={f.accounts} onChange={(e) => update("accounts", e.target.checked)} className="h-4 w-4 accent-primary" />
            Customers can create an account
          </label>
        </fieldset>
      </form>

      <div className="min-w-0 lg:sticky lg:top-24">
        <div role="tablist" aria-label="Policy" className="flex gap-2">
          {(
            [
              ["privacy", "Privacy policy"],
              ["returns", "Return and refund policy"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`rounded-xl px-4 py-2 text-sm font-medium ${
                tab === id ? "bg-primary text-primary-fg" : "border border-border text-fg hover:bg-surface"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="mt-3 rounded-card border border-border bg-white">
          <p className="border-b border-border bg-surface px-5 py-3 text-sm text-fg">
            <strong>Draft.</strong> Check every line against how your store really works, and fill any [bracketed] gaps.
          </p>
          <pre className="max-h-[32rem] overflow-y-auto whitespace-pre-wrap break-words px-5 py-4 font-sans text-sm leading-relaxed text-fg">
            {doc}
          </pre>
          <div className="flex flex-wrap gap-2 border-t border-border px-5 py-3">
            <button type="button" onClick={copy} className="inline-flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-sm font-medium text-fg hover:bg-surface">
              <Copy size={14} aria-hidden /> {copied ? "Copied" : "Copy"}
            </button>
            <button type="button" onClick={download} className="inline-flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-sm font-medium text-fg hover:bg-surface">
              <Download size={14} aria-hidden /> Download .txt
            </button>
            <button type="button" onClick={print} className="inline-flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-sm font-medium text-fg hover:bg-surface">
              <Printer size={14} aria-hidden /> Print
            </button>
          </div>
        </div>

        <div className="mt-6 rounded-card bg-surface p-5">
          <p className="font-semibold text-fg">The policies are two items of many</p>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            The law also asks for business details on the site, a complaint form, encrypted customer data and electronic
            invoices. See what your store still needs, or ask me to build or fix it.
          </p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <Link
              href={"/ecommerce-rules-checker" as Route}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-medium text-fg hover:bg-surface"
            >
              Check the other rules <ArrowRight size={15} aria-hidden />
            </Link>
            <a
              href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(message)}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("whatsapp_click", { label: "store_policy_generator" })}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-medium text-primary-fg"
            >
              <MessageCircle size={16} aria-hidden /> Ask on WhatsApp
            </a>
          </div>
          <Link
            href={"/services/ecommerce-development" as Route}
            onClick={() => track("cta_click", { label: "store_policy_generator_service" })}
            className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
          >
            Want the store built or fixed? See online store development <ArrowRight size={14} aria-hidden />
          </Link>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-muted">What you type stays in this browser tab.</p>
      </div>
    </div>
  );
}
