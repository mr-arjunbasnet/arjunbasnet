import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

/*
 * Fetching addresses that visitors type in (the AI search checker).
 *
 * This is the server fetching a URL chosen by a stranger, so it is guarded
 * against server-side request forgery:
 * - http and https only, default ports only, no credentials in the URL;
 * - every hostname is resolved and refused if any address is private,
 *   loopback, link-local (including cloud metadata), CGNAT, multicast or
 *   otherwise reserved;
 * - redirects are followed by hand, and each hop is checked again;
 * - a time limit and a size cap on every response.
 * A DNS answer can still change between the check and the connection (DNS
 * rebinding). On Vercel there is no private network behind the function, so
 * that leftover risk is accepted; revisit it if this ever runs elsewhere.
 */

export class FetchRefused extends Error {}

const MAX_REDIRECTS = 5;
const UA = "Mozilla/5.0 (compatible; ArjunBasnetAICheck/1.0; +https://arjun-basnet.com.np/ai-search-checker)";

function ipv4Blocked(ip: string): boolean {
  const [a, b] = ip.split(".").map(Number);
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 100 && b >= 64 && b <= 127) || // CGNAT
    (a === 169 && b === 254) || // link-local, cloud metadata
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 192 && b === 0) ||
    (a === 198 && (b === 18 || b === 19)) ||
    a >= 224 // multicast and reserved
  );
}

function ipv6Blocked(ip: string): boolean {
  const v = ip.toLowerCase();
  // Anything starting "::" (unspecified, loopback, IPv4-mapped in dotted or hex
  // form such as ::ffff:a00:1, IPv4-compatible): no public site lives there.
  if (v.startsWith("::")) return true;
  return (
    /^(fc|fd|fe8|fe9|fea|feb|ff)/.test(v) || // unique local, link-local, multicast
    v.startsWith("64:ff9b:") || // NAT64, can wrap a private IPv4
    v.startsWith("2002:") || // 6to4, can wrap a private IPv4
    /^2001:0*:/.test(v) || // Teredo
    v.startsWith("2001:db8")
  );
}

export function addressBlocked(ip: string): boolean {
  const kind = isIP(ip);
  if (kind === 4) return ipv4Blocked(ip);
  if (kind === 6) return ipv6Blocked(ip);
  return true;
}

/** Turns what a visitor typed into a URL, or throws FetchRefused with a reason they can read. */
export function normaliseUrl(input: string): URL {
  const raw = input.trim();
  if (!raw || raw.length > 500) throw new FetchRefused("Enter a web address, such as example.com.np.");
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    throw new FetchRefused("That does not look like a web address.");
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") throw new FetchRefused("Only http and https addresses can be checked.");
  if (url.username || url.password) throw new FetchRefused("Remove the user name or password from the address.");
  if (url.port && url.port !== "80" && url.port !== "443") throw new FetchRefused("Only standard web ports can be checked.");
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (isIP(host) ? addressBlocked(host) : !host.includes(".") || /\.(local|internal|localhost)$/i.test(host)) {
    throw new FetchRefused("That address is not a public website.");
  }
  url.hash = "";
  return url;
}

async function assertPublicHost(url: URL) {
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (isIP(host)) {
    if (addressBlocked(host)) throw new FetchRefused("That address is not a public website.");
    return;
  }
  let addrs: { address: string }[];
  try {
    addrs = await lookup(host, { all: true, verbatim: true });
  } catch {
    throw new FetchRefused(`${host} could not be found. Check the spelling.`);
  }
  if (!addrs.length || addrs.some((a) => addressBlocked(a.address))) {
    throw new FetchRefused("That address is not a public website.");
  }
}

export interface Fetched {
  ok: boolean;
  status: number;
  url: string;
  headers: Headers;
  text: string;
  /** Bytes received, capped at maxBytes. */
  bytes: number;
  truncated: boolean;
}

async function readCapped(res: Response, maxBytes: number) {
  const reader = res.body?.getReader();
  if (!reader) return { text: "", bytes: 0, truncated: false };
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  let truncated = false;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > maxBytes) {
      chunks.push(value.subarray(0, value.byteLength - (bytes - maxBytes)));
      bytes = maxBytes;
      truncated = true;
      await reader.cancel();
      break;
    }
    chunks.push(value);
  }
  const all = new Uint8Array(bytes);
  let off = 0;
  for (const c of chunks) {
    all.set(c, off);
    off += c.byteLength;
  }
  return { text: new TextDecoder().decode(all), bytes, truncated };
}

/** GET with every hop checked. Never throws for HTTP errors; throws FetchRefused for unsafe or unreachable hosts. */
export async function safeGet(
  start: URL,
  { timeoutMs = 8000, maxBytes = 2_000_000, accept = "text/html,*/*;q=0.8" } = {},
): Promise<Fetched> {
  let url = start;
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      await assertPublicHost(url);
      let res: Response;
      try {
        res = await fetch(url, {
          redirect: "manual",
          signal: ctl.signal,
          headers: { "user-agent": UA, accept },
          cache: "no-store",
        });
      } catch (e) {
        if (ctl.signal.aborted) throw new FetchRefused(`${url.hostname} took longer than ${timeoutMs / 1000} seconds to answer.`);
        throw new FetchRefused(`${url.hostname} did not answer (${(e as { cause?: { code?: string } })?.cause?.code ?? "connection failed"}).`);
      }
      const loc = res.headers.get("location");
      if (res.status >= 300 && res.status < 400 && loc) {
        await res.body?.cancel();
        const next = new URL(loc, url);
        if (next.protocol !== "https:" && next.protocol !== "http:") throw new FetchRefused("The site redirected to an address that cannot be checked.");
        if (next.port && next.port !== "80" && next.port !== "443") throw new FetchRefused("The site redirected to a non-standard port.");
        url = next;
        continue;
      }
      const body = await readCapped(res, maxBytes);
      return { ok: res.ok, status: res.status, url: url.toString(), headers: res.headers, ...body };
    }
    throw new FetchRefused("The site redirected too many times.");
  } finally {
    clearTimeout(timer);
  }
}
