/**
 * Tell Bing, Copilot and the other IndexNow engines which pages changed.
 *
 *   npm run indexnow                      every URL in the live sitemap
 *   npm run indexnow -- /blog/some-post   only these paths
 *
 * Run it after a deploy is live. The key is public by design: it is the name
 * and the contents of public/<key>.txt, which proves we control the domain.
 * Google does not use IndexNow.
 */
import { readdirSync, readFileSync } from "node:fs";
import { SITE } from "../src/content/site.ts";

const keyFile = readdirSync("public").find((f) => /^[0-9a-f]{32}\.txt$/.test(f));
if (!keyFile) throw new Error("No IndexNow key file in public/");
const key = readFileSync(`public/${keyFile}`, "utf8").trim();

const paths = process.argv.slice(2);
const urlList = paths.length
  ? paths.map((p) => new URL(p, SITE.url).href)
  : [...(await (await fetch(`${SITE.url}/sitemap.xml`)).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({
    host: new URL(SITE.url).host,
    key,
    keyLocation: `${SITE.url}/${keyFile}`,
    urlList,
  }),
});
console.log(`IndexNow: ${res.status} for ${urlList.length} URL(s)`);
if (!res.ok) {
  console.error(await res.text());
  process.exit(1);
}
