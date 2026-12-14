import TurndownService from "turndown";
import { SITE } from "@/content/site";
import { SEARCH_INSTRUCTIONS, SEARCH_DOCUMENTATION, searchEndpointTemplate } from "./meta";

/*
 * Markdown for agents: a request with `Accept: text/markdown` for any page is
 * rewritten (next.config.ts) to /api/agents/md/<path>, which fetches the
 * page's own HTML and converts its <main> to Markdown. Converting the page
 * itself — not a parallel copy — means the Markdown can never disagree with
 * what a visitor sees.
 */

const td = new TurndownService({ headingStyle: "atx", codeBlockStyle: "fenced", bulletListMarker: "-" });
td.remove(["script", "style", "noscript", "form", "button", "iframe", "canvas", "video", "audio", "select", "input", "textarea"]);
// SVG is not in the HTML tag map turndown types against, so it needs a rule.
td.addRule("svg", { filter: (node) => node.nodeName.toLowerCase() === "svg", replacement: () => "" });
// Decorative images add nothing to a text representation.
td.addRule("decorative-images", {
  filter: (node) => node.nodeName === "IMG" && !(node.getAttribute("alt") ?? "").trim(),
  replacement: () => "",
});

const decode = (s: string) =>
  s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

const meta = (html: string, name: string) =>
  decode(html.match(new RegExp(`<meta[^>]+(?:name|property)="${name}"[^>]+content="([^"]*)"`, "i"))?.[1] ?? "");

const yaml = (s: string) => JSON.stringify(s); // JSON strings are valid YAML scalars

export function htmlToMarkdown(html: string, url: string): string {
  const title = decode(html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] ?? SITE.name);
  const description = meta(html, "description");
  const main = html.match(/<main[^>]*>([\s\S]*)<\/main>/i)?.[1] ?? html.match(/<body[^>]*>([\s\S]*)<\/body>/i)?.[1] ?? html;

  const body = td
    .turndown(main)
    .replace(/\]\(\/(?!\/)/g, `](${SITE.url}/`) // site-relative links → absolute
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  const front = [
    "---",
    `title: ${yaml(title)}`,
    description ? `description: ${yaml(description)}` : "",
    `url: ${yaml(url)}`,
    "agent:",
    `  instructions: ${yaml(SEARCH_INSTRUCTIONS)}`,
    `  endpoint: ${yaml(searchEndpointTemplate())}`,
    `  method: "GET"`,
    `  documentation: ${yaml(SEARCH_DOCUMENTATION)}`,
    "---",
  ].filter(Boolean);

  return `${front.join("\n")}\n\n${body}\n`;
}

/** Rough token estimate for the x-markdown-tokens header (≈4 characters per token). */
export const estimateTokens = (md: string) => Math.ceil(md.length / 4);
