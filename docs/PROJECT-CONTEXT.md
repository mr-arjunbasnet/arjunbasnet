# Project context

Working knowledge base for arjun-basnet.com.np. Read this before changing
content, SEO, or page structure — it records decisions that are expensive to
re-derive and easy to accidentally undo.

Last updated: 2026-07-25

---

## 1. What this site is for

A lead-generating commercial site for nine digital service lines, replacing an
academic portfolio. Success is **enquiries**, not traffic and not rankings.

**Three surfaces are targeted, and they are not the same thing:**

| | Competes for | Content shape that wins |
|---|---|---|
| **SEO** | A ranked position in the blue links | Comprehensive pages, internal links, technical health |
| **AEO** | The answer box / AI Overview above the links | Self-contained 134–167 word answers + `FAQPage` schema |
| **GEO** | A citation inside ChatGPT / Claude / Perplexity / Gemini | Specific verifiable claims a model can safely repeat |

All three share one foundation: a fast, crawlable, well-structured site. GEO in
particular rewards **named numbers, named tools, named clients** — a model
repeats "340% social growth across a 2023 campaign" and drops "industry-leading
results", because the first is attributable and the second is a risk.

**Market:** Nepal-first, global secondary. Geo modifiers live in titles, H1s,
body copy, and schema `areaServed` — never in slugs.

**Brand:** Personal. `Person` is the primary entity with `ProfessionalService`
attached, not a separate agency identity.

---

## 2. Decisions already made — do not re-litigate

| Decision | Reasoning |
|---|---|
| **Single domain**, no `portfolio.` subdomain | A split halves authority and breaks the entity graph LLMs resolve. Academic credentials are E-E-A-T fuel for a services site, not a liability. |
| **`/work` and `/research` stay untouched** | Owner's call. Service pages link *into* their existing `#anchors` as proof instead. A design pass recommended promoting the 5 case studies to real URLs — good SEO logic, explicitly declined. Revisit separately, never bundled. |
| **Clean slugs** (`/services/ai-automation`) | `ai-automation-nepal` wins marginally on one query and ages badly. Geo intent goes in the title and H1. |
| **No MDX** | Next 16 runs Turbopack; the bundled docs state remark/rehype plugins with function options "cannot be used yet with Turbopack, because JavaScript functions can't be passed to Rust". `@next/mdx` also has no frontmatter support. Using `gray-matter` + `marked` + `github-slugger` instead. |
| **GA4, not Vercel Analytics** | Vercel custom events require the Pro plan, and this entire measurement design is custom events. |
| **Canonical host is the apex**, no `www` | Production 301s `www` → apex. Canonicals must point at the final URL, never a redirect. |
| **Pricing: one starting price per build service** | Owner's decision 2026-12-20, replacing the single global floor. `SERVICE_PRICES` in `site.ts`: website and custom software NPR 100,000, online store 150,000, mobile app 200,000, payment integration 25,000, with USD converted at about NPR 148 and rounded up. Everything else uses `STARTING_PRICE` (NPR 49,999 / USD 499). Always a floor, never a range — contradictory numbers are a footgun. |
| **No `aggregateRating` / `Review` schema** | Self-authored review markup is the most common cause of a manual action. Add only with real attributable reviews. |
| **Booking is a link, not an embed** | A scheduler iframe is 200–500KB of third-party JS on a page whose entire job is conversion. |
| **WhatsApp is an anchor, not the official widget** | The widget is ~40KB of JS and cookies to do a hyperlink's job. |

---

## 3. Content layer — how to add things

Everything derives from `src/content/`. Pages, JSON-LD, sitemap, `llms.txt`,
and internal links all read from it. There is no CMS and no hardcoded content
in page components.

```
src/content/
  site.ts          Identity, STARTING_PRICE, whatsappUrl(), absoluteUrl().
                   The ONLY place the domain is written.
  nav.ts           Nav links, typed as `Route` so typedRoutes validates them.
  types.ts         Service, AnswerBlock, Faq, BlogPostMeta, ProofLink…
  proof.ts         STATS and FEATURED_WORK shown on the homepage.
  services/
    index.ts       Registry — add one line here per new service
    <slug>.ts      One file per service (9 today)
  faq/index.ts     Cross-cutting FAQs for /faq
  blog/
    index.ts       fs + gray-matter reader, cluster definitions
    posts/*.md     One markdown file per post (12 today)
```

### Adding a service

1. Copy an existing file in `src/content/services/`, e.g. `ai-automation.ts`.
2. Add one import + one array entry in `services/index.ts`.
3. Run `npm run validate:content`.

That is all. The detail page, OG image, sitemap entry, `OfferCatalog` schema,
nav grouping, and `llms.txt` entry appear automatically.

**Required shape** — see `Service` in `types.ts`. The fields that matter most:

- `heading` — the H1, and the only place the geo modifier belongs
- `primaryAnswer` — one `AnswerBlock`, rendered above the fold
- `answers[]` — 2–3 more, each becomes a section *and* a `FAQPage` entry
- `faqs[]` — 4–5 short Q/A for the accordion
- `process[]` — also emitted as `HowTo` schema
- `proof[]` — `anchor` must match a real `id` on `/work`
- `relatedServices[]` — slugs must resolve; the validator enforces it

### Adding a blog post

Drop a `.md` file into `src/content/blog/posts/`. Frontmatter must satisfy
`BlogPostMeta`. Nothing else to register.

```yaml
---
title: "…"
description: "150–160 chars, doubles as the meta description"
publishedAt: "2026-07-25"
cluster: "seo-aeo-geo" | "ai-automation" | "digital-problem-solving"
readingMinutes: 7
tags: ["…"]
keywords: ["…"]
keyTakeaways:            # ← the GEO payload. Lifted verbatim by models.
  - "…"                  #   Rendered first, marked `speakable` in schema,
  - "…"                  #   and copied into llms-full.txt.
serviceSlugs: ["seo-services"]   # cross-links to service pages
faqs:                    # optional; emits FAQPage
  - id: "faq-…"
    question: "…"
    answer: "…"
---
```

Body is plain markdown. `##` and `###` get stable auto-generated IDs (used by
the TOC and as AEO anchors). A post with more than two `##` headings renders a
table of contents automatically.

**Cluster balance matters.** Three clusters, currently 4 posts each. Topical
authority comes from depth in a cluster, not from scattering.

---

## 4. The AEO answer block — the core unit

`AnswerBlock.answer` is written to a hard spec, and the spec is **enforced by
`scripts/validate-content.ts`**, not left to discipline:

- **134–167 words.** Shorter loses to a competitor with more substance; longer
  gets truncated mid-thought when extracted.
- **Self-contained.** Never opens with a pronoun — the extractor lifts the
  paragraph out of context and it must still stand alone.
- **One hard fact** — a number, a named tool, or a named client.
- **Plain text.** No markdown, no HTML: the string goes into JSON-LD verbatim.
- **`primaryRoute`** — the one route allowed to emit it as `FAQPage`. The same
  Q/A on two URLs splits the entity across duplicates.

**The invariant that makes this work:** visible HTML and `FAQPage` schema render
from *the same object*, so they cannot drift. Verified in the build output —
the schema text is byte-identical to the rendered paragraph. Never introduce a
path where schema text is authored separately.

Validator gotcha: the leading-pronoun check is case-insensitive, so an answer
starting "IT consulting…" trips on "it". Reword the opener.

---

## 5. SEO / AEO / GEO implementation map

| File | Role |
|---|---|
| `src/lib/seo.ts` | `buildMetadata()`. Always sets a relative `alternates.canonical`, resolved against `metadataBase`. **Leave `images` undefined** — returning `openGraph.images` overrides the segment's `opengraph-image.tsx`. |
| `src/lib/schema.ts` | All JSON-LD builders. Entities declared once, referenced by `@id`. |
| `src/lib/llms.ts` | Generates `llms.txt` + `llms-full.txt` from the content layer. |
| `src/components/seo/JsonLd.tsx` | Escapes `<` → `<`. Required: a `</script>` inside FAQ text is otherwise stored XSS. |
| `src/components/seo/AnswerSection.tsx` | Renders an `AnswerBlock`. The `.answer-lead` class is also the `speakable` selector. |

**Schema per route:** `Person` + `WebSite` + `ProfessionalService`/`LocalBusiness`
sitewide from the root layout; then `Service` + `Offer` + `FAQPage` + `HowTo` on
service pages, `BlogPosting` + `FAQPage` on posts, `CollectionPage` + `ItemList`
on hubs, `BreadcrumbList` everywhere.

**Entity integrity:** every page must show exactly **one** `#person` `@id`.
`/about`, `/work`, `/research`, `/contact` still hold hardcoded JSON-LD; if the
canonical host ever changes again, those four need updating too or they will
declare a second Person entity. Check with:

```bash
node -e 'const fs=require("fs");for(const f of ["index","work","about","research","contact"]){const h=fs.readFileSync(`.next/server/app/${f}.html`,"utf8");console.log(f,[...new Set([...h.matchAll(/"@id":"(https:\/\/[^"]*#person)"/g)].map(m=>m[1]))])}'
```

---

## 6. Next.js 16 — things that differ from most guides

Docs are bundled at `node_modules/next/dist/docs/`. Read them rather than
relying on memory.

- `middleware.ts` → **`proxy.ts`**, Node runtime only. *Not used here and not needed.*
- `params` / `searchParams` / `cookies()` / `headers()` are **Promise-only**.
- `params` is a Promise in `opengraph-image.tsx` too — but **synchronous** in
  `generateImageMetadata`. Avoid the asymmetry by exporting a static `alt`.
- `next/image` `qualities` defaults to `[75]` alone; `quality={90}` silently
  downgrades unless configured. `images.localPatterns` *restricts* optimisation
  to listed paths.
- **`searchParams` is the staticness trap.** Reading it anywhere makes the route
  dynamic. (The `/blog/topic/[cluster]` hubs were removed 2026-09-08 — see §14 — and `/blog` groups by cluster statically for this
  reason. `useSearchParams` in a client component needs a Suspense boundary or
  the whole page bails out of prerendering (this bit us on `/contact`).
- `next lint` is removed. `next build` does not lint.
- Tailwind v4, CSS-first. No `tailwind.config.js`. Tokens live in the `@theme`
  block in `globals.css` and generate utilities automatically.

**The invariant to protect:** `/api/contact` must remain the *only* `ƒ` in the
build route table. A second dynamic route means something read `searchParams`,
`cookies()`, or `headers()` in a page tree.

---

## 7. Performance — hard-won lessons

- **Never wrap above-the-fold content in `AnimateIn`.** It starts at
  `opacity: 0` and waits for framer-motion to hydrate. Doing this to the hero
  cost 4.9s of render delay and 14 Lighthouse points on mobile. Below the fold
  it is fine.
- **Never put `priority` on decorative images.** It injects a preload that
  competes with the real LCP element.
- Animate `transform` and `opacity` only — compositor-only, no layout or paint.
- Palette values are **WCAG-checked against the surfaces they sit on**:
  `--color-accent: #C14F24` and `--color-muted: #6C6C6C`. Do not lighten them
  back toward the originals; both previously failed AA.

Baseline (production build, localhost — the controlled measurement):

```
desktop  perf 100  a11y 100  best-practices 100  seo 100  LCP 0.7s  CLS 0.001
mobile   perf  94  a11y 100  best-practices 100  seo 100  LCP 3.1s
```

Remote Lighthouse from a laptop varies wildly (observed 41–75 across runs on
the same build). Use **PageSpeed Insights** for an authoritative number and
Search Console Core Web Vitals for real-user data.

---

## 8. Verification

```bash
npm run build              # route table; /api/contact must be the only ƒ
npx tsc --noEmit
npx eslint src             # `npm run lint` also scans Downloads/ — noisy
npm run validate:content   # answer word counts, uniqueness, slug integrity
npm run check:tokens       # hex literals outside the allowed exemptions
```

`check:tokens` currently fails on `/about`, `/work`, `/research`, `/contact` —
pages never rewritten. Cosmetic, zero visual difference, left deliberately.

---

## 9. Current state

**54 pages, all prerendered.** Live at https://arjun-basnet.com.np (Vercel via
GitHub; pushing to `main` deploys production).

Built: 9 service pages + index, 12 blog posts + index + 3 cluster hubs, `/faq`,
generated `llms.txt` / `llms-full.txt`, contact flow with autoresponder,
WhatsApp FAB with ripple + prompt, GA4, headshot through `next/image`.

Untouched by design: `/about`, `/work`, `/research`, `/melos`.

### Open items

1. ~~**Cloudflare is blocking AI crawlers**~~ — **resolved 2026-07-26**, see §10.
2. **SMTP env vars on Vercel** — `.env.local` is gitignored so they did not
   deploy. Without them `/api/contact` 500s. Untested in production.
3. **Search Console** — submit `https://arjun-basnet.com.np/sitemap.xml` on the
   **apex** property.
4. **GA4 key events** — mark `lead_form_success`, `whatsapp_click`,
   `calendar_click`.
5. **Copy review** — ~25,000 words include policy commitments in Arjun's name
   ("you own the code, no lock-in", "no commissions or referral fees",
   "24-hour response"). Never reviewed by him.
6. `profile.jpg` and the source WhatsApp `.avif` sit in the repo root,
   deliberately uncommitted. `public/PHOTOS_README.txt` is obsolete.
7. **Citable client list** — the `/services` design calls for a "Trusted by"
   row and it was left out rather than invented. Needs names Arjun confirms he
   can publish, with permission. Note Makura is his *employer*, not a client.

---

## 10. Cloudflare — AI crawler block (RESOLVED 2026-07-26)

**Fixed.** `robots.txt` now serves only our own rules — every AI crawler group
reads `Allow: /`, and both the `Content-Signal: ai-train=no` line and the
`# BEGIN Cloudflare Managed content` header are gone. Confirmed on a
cache-busted fetch (`age: 0`, `cf-cache-status: MISS`, `last-modified:
Sun, 26 Jul 2026 08:06:30 GMT`). The GEO strategy is no longer being defeated.

Re-check any time with:

```bash
curl -s "https://arjun-basnet.com.np/robots.txt?cb=$RANDOM" -H 'Cache-Control: no-cache' \
  | grep -iE "cloudflare|content-signal|disallow: /$"
```

No output means healthy. If it regresses, suspect a Cloudflare-side policy
default being re-applied — `robots.txt` is generated from `src/` and did not
change across the original incident.

<details><summary>What the block looked like (2026-07-25, for reference)</summary>

`robots.txt` served a Cloudflare-managed block **before** our rules:

```
# BEGIN Cloudflare Managed content
User-agent: *
Content-Signal: search=yes,ai-train=no,use=reference
User-agent: ClaudeBot          Disallow: /
User-agent: GPTBot             Disallow: /
User-agent: Google-Extended    Disallow: /
User-agent: Applebot-Extended  Disallow: /
User-agent: Amazonbot / CCBot / Bytespider / meta-externalagent   Disallow: /
```

Our `Allow: /` rules for the same agents came *after*. Two conflicting groups
for one user-agent, restrictive first — most crawlers take the first match.

The control was Cloudflare's **managed robots.txt / Content Signals Policy**,
which is *separate* from the "Block AI bots" WAF toggle — turning off bot
blocking did not remove it. The dashboard also read as though the change had
applied a full day before it actually took effect, which is why the lesson is:
**verify at the edge with curl, never trust the dashboard state.**

</details>

---

## 11. `/services` redesign — shipped 2026-07-26

Banner and cards rebuilt from the owner's "Variation 4" reference mockup.
**Still not saved to the repo** — it was pasted into chat both times it was
shared. If another visual reference arrives, save it to `docs/reference/` and
commit it before starting work.

### What was built

- **Hero** — eyebrow, H1 with a coloured highlight span, two CTAs, a four-stat
  trust row, and an animated dashboard illustration
  (`ServicesHeroArt.tsx`).
- **Nine card illustrations** (`ServiceArt.tsx`) — inline SVG, one per service,
  resolved through an explicit slug map like `ServiceIcon` is. Drawn with
  Tailwind fill/stroke utilities, so there is no hex literal and `check:tokens`
  stays clean.
- **Flat 9-card grid**, replacing the growth/build/advisory grouping on this
  page. `SERVICE_GROUPS` still drives nav.
- **Cool palette variant** — see below.

### Decisions worth not re-deriving

| Decision | Reasoning |
|---|---|
| Hero animation is **CSS keyframes, not framer-motion** | The hero is the one place where waiting on hydration costs measurable render delay (§7). The scene paints with the document; motion is an embellishment on top. Nothing starts at `opacity: 0`. |
| **`HeroBackground` dropped from this page** | Its decorative rings collided with the illustration's orbit ring, and removing it took a client component out of the fold. |
| Illustrations are **inline SVG, not image files** | A decorative image must never compete with LCP; the surest way is for it not to be a request. Also scales without `sizes` and recolours from tokens. |
| Price shows **once under the grid heading**, not on all nine cards | Preserves the pre-qualifying signal (§2) without the density the redesign was meant to remove. |
| **Orange demoted to a highlight**, blue leads | Owner's call, 2026-07-26. Large orange masses (the gear, the AEO answer box) became blue, each keeping one accent dot as the focal point. |
| **No "Trusted by" logo row** | The reference shows one (makura, revvvy, H.N Media, ionio, crevvy). A client list is a public factual claim and needs names the owner confirms he can cite, with permission. See open items. |
| Real stats, not the mockup's | The reference carried placeholder "7+ years / 30+ projects". `proof.ts` has better true numbers. |

### The `.svc-cool` palette variant

`/services` runs cool grey neutrals while the rest of the site stays warm. The
override lives in `globals.css` and works **only because the project uses
`@theme`, not `@theme inline`** — utilities compile to `var(--color-…)`, so
redeclaring those properties on an ancestor recolours the subtree. Switching to
`@theme inline` would break this silently.

Brand colours are untouched. Contrast was measured against the live warm
palette and every pair improves; `muted on surface-2` moves from a failing 4.11
to 4.88. Full table is in the CSS comment. **Accent text must not sit on
`surface`** — 4.32 clears the 3.0 non-text bar but not 4.5 for body text.

Nav and footer are in the shared layout, so they stay warm. Lifting this to the
`@theme` block would move the whole site.

### Remaining, same treatment

1. `/services/[slug]` detail — break up the long text runs
2. `/blog` listing — post imagery
3. `/blog/[slug]` detail — hero images, in-body imagery

`ServiceArt.tsx` is the pattern to follow for the detail pages — same stage,
same visual grammar, same `sa-` motion classes.

**Constraints to hold while doing it:**

- Hero content stays out of `AnimateIn` (§7)
- Images through `next/image` with explicit `sizes`; no `priority` except a
  genuine LCP element
- Pexels is **build-time only** — `PEXELS_API_KEY` is in `.env.local`, must
  never be `NEXT_PUBLIC_` or imported from `src/`. Download to `public/`,
  commit the files, keep builds offline-capable
- `ImageRef` in `types.ts` already carries `src`/`alt`/`width`/`height`/
  `blurDataURL`/`credit`; `Service.heroImage` and `BlogPostMeta.heroImage`
  already exist and are currently unused
- Do not weaken the AEO answer blocks to make room for visuals — they are the
  reason the pages can be cited
- Re-run Lighthouse after: mobile perf must not fall below ~90

**Image processing recipes that worked** (both used `sharp`, already installed):

- *Headshot* — subject was greyscale on saturated blue, separated on
  `blue − red` with a soft edge band, then largest-connected-component to drop
  stray specks. 228KB source → 22KB AVIF delivered.
- *WhatsApp icon* — flood-fill white **from the border only**, so the enclosed
  white glyph survived. Palette quantisation 27KB → 4.5KB.

## 12. `/ai-trainer-nepal` pillar page — built 2026-09-08

Built from `docs/reference/ai-trainer-nepal-ready-to-build.md`, which **is**
saved to the repo this time (§11's lesson finally applied). Copy lives in
`src/content/ai-trainer/index.ts`; the page component holds no prose.

### Decisions worth not re-deriving

| Decision | Reasoning |
|---|---|
| URL is `/ai-trainer-nepal`, **with** the geo modifier | Breaks the rule that slugs stay clean and geo lives in the H1. That rule governs the nine service detail pages; this is a top-level pillar and the spec names the URL explicitly. |
| Not modelled as a tenth `Service` | It needs a bespoke 14-section editorial layout and its own URL. Reusing `AnswerBlock`/`Faq` keeps the AEO discipline without forcing it through the service template. |
| `validate:content` extended to cover it | The answer-block spec is only worth anything if enforced. The pillar's blocks run through the same `checkAnswer`, sharing the same uniqueness maps, so an id colliding with a service is an error. |
| One new blog cluster, not four | The spec sketches AI Basics / Tools / Nepal / Business. Four hubs over three posts is four thin pages. `ai-training` covers AI literacy; `ai-automation` keeps the process-wiring content. |
| Trust strip says 100+ projects, not the spec's "30+" | `proof.ts` is the single source for figures and carries the higher verified number. |
| No claimed training or speaking record | Nothing in the repo evidences one, and §28 rules out inflated claims. The fifth credibility slot describes how sessions run instead. **If a real record exists, it belongs here.** |
| No testimonials | §28 again — none exist, and inventing them is fabrication. |

### Photographs — outstanding

The spec (§23) wants eight real photographs. The repo has one: the
`/arjun-basnet.png` headshot cutout. Two more were supplied on 2026-09-08 but
arrived as chat attachments and never reached disk.

`src/lib/media.ts` checks `public/` at **build time**, so every photo slot
renders an editorial fallback until its file exists and upgrades automatically
once it does. Drop-in instructions and the alt-text rule are in
`public/media/ai-trainer/README.txt`.

**Do not caption the speaking photograph as an AI training session** unless it
was one — the event it came from is not recorded anywhere.

## 13. Site-wide palette — 2026-09-08

Owner's call, after the AI trainer page's visual direction was approved: keep
the brand blue, drop the warm cream and terracotta. His reasoning — cream plus
terracotta reads as Anthropic/Claude's identity, not this site's.

| Decision | Reasoning |
|---|---|
| `.svc-cool` values became the `@theme` defaults | The cool neutral set was already approved on /services on 2026-07-26. Lifting it is the smallest change that removes the "Claude" read. |
| `--color-accent` is **artwork only**, sky blue `#0EA5E9` | Every SVG scene uses one accent focal point; in primary blue it vanishes into the primary masses. Sky keeps the blue family. At 2.9:1 on white it must never be text — all text/UI uses of accent were routed to primary, and `text-accent` no longer appears in `src/`. |
| `Button variant="accent"` is white-on-blue | It only appears on primary-blue bands. White on sky blue is 1.9:1; white fill with blue text is 9.05:1. |
| Old warm hex swept to tokens in 16 files | `check:tokens` had been failing since before 2026-09-07. With the sweep it passes; WhatsAppFab's `#25D366` is a documented exemption (brand mark). |
| Photos | Two real photographs arrived as files. The "MEET PROGRAM 2022" photo is confirmed by the owner as an AI/tech session he delivered — alt text says so. Two composited PNGs in the same folder are deliberately unused (see `public/media/ai-trainer/README.txt`). |

**Do not lighten `--color-muted` back toward `#6C6C6C`/`#737373`** — `#5E6472` is
the value that clears 4.5:1 on every band.

## 14. Blog URL structure — 2026-09-08

Owner's decision: the blog is **`/blog` and `/blog/{slug}`, nothing else.** The
`/blog/topic/{cluster}` hub pages were deleted. They were redundant — `/blog`
already lists every post grouped by cluster — and they had been in the live
sitemap, so `next.config.ts` 301s `/blog/topic/:cluster` → `/blog`.

Clusters still exist as a content concept (`BlogCluster`, `CLUSTERS`): they
group the listing, feed `articleSection` in BlogPosting schema, and section
`llms-full.txt`. They just have no URL. Do not reintroduce hub pages, and do
not turn the grouping into a `searchParams` filter (that makes `/blog` dynamic).

**Updated 2026-10-10 (owner's request):** `/blog` is now one list of every
post, newest first (same-day posts by slug), with **Category** (cluster) chips
and an **Archive** (month) select in `src/components/blog/BlogBrowser.tsx`.
Filtering is client `useState` only: no `searchParams`, no URL, so `/blog`
stays `○` static and the prerendered HTML lists every post for crawlers.
PostCards are server-rendered and passed in as props (they read `fs`).

## 15. Brand identity — logo and palette, 2026-09-08

The owner supplied a brand sheet (screenshot only, no source files): a mark —
ring on a blue→violet gradient, bow and string, centre star, a node at each
pole — with the wordmark **ARJUN** tracked out in a light geometric sans and
the line *Explore · Learn · Build*.

| Decision | Reasoning |
|---|---|
| Mark **redrawn as vector**, not upscaled | A screenshot cannot be upscaled into a logo. `LogoMark.tsx` is the drawing; `public/brand/` holds standalone SVGs and PNG exports (light, on-dark, app-plate). |
| Logo colours are **literal hex** | The logo is the fixed point the palette derives from and must not re-theme. Documented exemption from tokens-only, like WhatsApp green. |
| Palette re-derived from the mark | Primary `#2563EB` (the mark's blue at AA darkness), secondary `#7C3AED` (its violet), artwork accent `#A78BFA`. Surfaces carry a faint violet cast. The navy `#1A3FA8` was the old identity. |
| **Light canvas kept** | The sheet shows the mark on a dark card; the owner approved the light canvas twice and asked for colour, not a dark site. The gradient carries the vibrancy: buttons, CTA bands, scroll bar, trainer frame. |
| Wordmark in the site face | "Happy with the typography" — ARJUN is set in Geist at weight 300, tracking 0.3em, rather than loading the sheet's typeface. |
| Favicon / Apple icon are **static files** | `src/app/icon.svg`, `src/app/apple-icon.png` — the mark on a dark plate so it reads on any tab bar. The satori "A" generators were deleted. |

Gradient stops are read off the screenshot, not sampled from a source file. If
the designer has exact values, replace them in `LogoMark.tsx`, the files in
`public/brand/`, and `--background-image-brand` in `globals.css`.

## 16. `/product/clipstack` — built 2026-09-10

The first `/product/*` page: a landing page and download host for ClipStack,
a macOS clipboard-history app, built from `Clipboard-Landing-page.md` (also in
the ClipStack project as `site/LANDING-PAGE.md`; identical).

| Decision | Reasoning |
|---|---|
| **Standalone route** (own nav/footer, in `STANDALONE_ROUTES`) | The brief specifies its own chrome, and a native-Mac page with an OS-following dark scheme cannot share the site's light-only chrome. Same mechanism as `/melos`. |
| **Own visual tokens, scoped** (`.clipstack` in globals.css) | Restyled 2026-09-10 to the owner's reference (the "ORB AI" Framer template): monochrome, glass cards (`.cs-glass*`) over soft grey blooms, ripple orb behind the mark. **Light only** — the owner removed the dark scheme the brief asked for. |
| **Leads go through `/api/contact`** as `clipstack-download` / `clipstack-request` | Keeps `/api/contact` the only dynamic route (§ invariant 1). The route composes a message for download leads, validates both selects, prefixes the subject `[ClipStack]`, and sends **no autoresponder** — the form promises the address is used only for a release note. |
| **Headers in `next.config.ts`**, not `vercel.json` | The project's convention. `appcast.json` no-cache; versioned archives immutable; "latest" aliases must-revalidate — a deliberate correction to the brief, which would have cached `ClipStack.pkg` for a year under a name that changes contents every release. |
| Version badge SSR'd from the feed, then refreshed client-side | Right without JS; live with it. The page and installed apps read the same file. |
| Binaries committed to `public/` (~14 MB per release) | The brief's flow; Vercel deploys atomically. Verified the zip's sha256 and length match the feed before committing. |

Release procedure: `docs/reference/clipstack-release-flow.md`.

## 17. Site-wide glass, `/products`, ClipStack indigo — 2026-09-10

Owner's direction after approving the ClipStack page: "update the entire
site with the ClipStack landing page style, but not the blacks."

| Decision | Reasoning |
|---|---|
| **Glass is the site material**, applied at the primitive level | `Card`, `Eyebrow` (now a pill with a dot), `Button` (xl radius; glass secondary), `Badge`, `FaqAccordion`, the `CTA` card, `Navbar` (glass when scrolled), `Footer`, the trainer sticky CTA. Every page inherits without per-page edits. `.glass*` utilities in globals.css; `.cs-glass*` are the ClipStack aliases. |
| **`SiteBackdrop`** — brand-tinted blooms behind the whole site | Blur is invisible without something to diffuse. Blue/violet at ≤10% opacity, positioned by page-height percentage. Body is `relative isolate` so `-z-10` stays inside the page. Hidden on standalone routes via `SiteChrome`. |
| Icons and accents stay **brand blue** | The owner's "not the blacks": the black tiles are ClipStack's; the site keeps its blue/violet identity. |
| **`/products`** listing in the site chrome | One live product plus two "coming soon" cards that say exactly that — no invented names. `Products` joined the header; `Research` moved to footer-only to keep seven links. Content in `src/content/products/`. |
| **ClipStack colour is its icon's indigo `#4868E8`**, not black | Owner asked for "ClipStack's purple"; the app icon sampled is a blue-violet. Tiles, `.cs-glass-dark` and the primary button on that page carry it. Body text stays near-black. If a truer violet is wanted, it is one token. |
| **Copy → paste animation** on the ClipStack hero and bookend | `CopyPasteScene` + `cp-*` keyframes: selection sweep, ⌘C, the item drops into the panel, ⌘⇧V, typed into the target. transform/opacity only; reduced-motion shows the finished state. The brief's "no motion" rule was overridden by the owner. |
| ClipStack SEO reworked | Title/description/keywords/schema lead with the problem and the solution: clipboard history for Mac, clipboard manager macOS, Win+V for Mac. |

### 17a. Canvas and motion corrections — 2026-09-10, later

- **Site canvas is cool grey `#E9EBF2`** (shipped 2026-09-10; was near-white
  `#FBFBFD`, briefly `#F1F2F6`), bands `#E2E5EE`, blooms stronger, glass at
  62% white. Reason: glass is invisible on near-white. **Brand-blue text
  deepened to `#1D4ED8`** (hover `#1E40AF`) because `#2563EB` is 4.2:1 on
  this grey; buttons keep the `#2563EB→#7C3AED` gradient and the logo is
  unchanged. Measured: text-blue on canvas 5.63, on band 5.32; muted 5.15 /
  4.87. On the ClipStack page the canvas is `#E8E8E8`, muted `#616161`
  (5.05), and **links use a deeper indigo `#2E48D6`** via `--color-primary-
  light` — the icon indigo `#4868E8` is 4.0:1 on any grey and is fills only.
  `surface-2` is chips and art stages only; never brand-blue text on it.
- **Copy→paste scene stutter, root-caused:** the new-row keyframe animated
  `max-height` (layout every frame), the typewriter used stepped `scaleX`
  (glyph distortion), and the panel sat inside a `backdrop-filter` element
  (blur recomputed per frame). Fixed: rows reserve space and animate only
  opacity/transform; typing is a stepped `clip-path` reveal; the scene panel
  is near-solid white (`.cp-panel`), glass stays on the sections around it.
- **`HeroBackground` painted over the hero CTAs** — its absolutely positioned
  layer sat above unpositioned content, and its bottom fade covered the
  buttons' lower edge. Now `-z-10` inside an `isolate` hero (homepage and
  service pages).
- **Dev-server rule:** CSS appended while `next dev` runs is not served until
  a clean restart. Verify with a case-insensitive fixed-string grep of the
  served CSS (dev CSS is unminified, hex is lowercased).
- ClipStack nav/footer gained "← Arjun Basnet" and "All products" links —
  there had been no way back to the site.

## 18. Melos moved to `/product/melos` — 2026-09-10

`/melos` → `/product/melos` (`git mv`, history intact) and Melos Studio listed
on `/products` beside ClipStack. `/melos` 301s to the new address — it had
been live and in the sitemap. Standalone-route list, sitemap, canonical and
`llms.txt` updated. The `check:tokens` exemption still matches (`/melos/` is
a substring of the new path). Product cards resolve their glyph through an
explicit `icon` map — ClipStack's clipboard, Melos's waveform.

## 19. SEO / AEO / GEO audit and click tracking — 2026-09-10

Prompted by the AI trainer pillar not yet being indexed (live since
2026-09-09). Audited every key page live: all 200, self-canonical, one h1,
`index,follow`, valid JSON-LD — nothing blocks indexing; the remaining
variable is Google's crawl schedule, which Search Console can nudge.

**Gaps found and fixed** (commit `e9e262b`):

| Gap | Fix |
|---|---|
| Nested routes did not inherit the root `og:image` — pillar, `/products`, `/blog`, every post shared with no image | `buildMetadata` defaults to `/opengraph-image`; routes with their own image override |
| Descriptions > 160 (About was 267); pillar title 70; post titles up to 89 | Builder caps descriptions on a word boundary; `titleAbsolute` for the pillar and posts |
| `llms-full.txt` exported only the nine services' answer blocks | Pillar's five answers + eight FAQs added |
| Pillar had no `Service` schema, no `speakable`, no dates | `standaloneServiceSchema` (provider Person, Nepal + online, six audiences); speakable on `.answer-lead`; datePublished/Modified |
| Person `knowsAbout` lacked the AI-training entity | Added Artificial Intelligence, Generative AI, Machine Learning, AI Training, AI Education, Information Systems |
| `/ai-trainer-in-nepal` (the owner's own spelling) 404'd | 301, plus `/ai-training` |
| Pillar reachable only from nav | Body-copy link from the homepage |

**Click tracking** — `ClickTracker` (client, mounted in the root layout
outside SiteChrome so product pages get it) delegates one `click` listener:
any element with `data-track="<event>"` (+ `data-track-label`) sends the GA4
event with label, href and path. `Button` and `Card` accept `track` /
`trackLabel` props. Instrumented: ClipStack download CTAs and file links
(`product_download`, labels `clipstack_nav_download`, `_hero_`, `_plan_`,
`_bookend_`, `_file_dmg`, `_file_pkg_again`; the form submit fires from its
handler as `clipstack_form_submit` so it counts once); CTA bands and hero
buttons (`cta_click`); header CTA (`nav_cta_click`); product cards
(`product_card_click`). `whatsapp_click` / `calendar_click` were already
tracked via `TrackedLink`. `track()` no-ops outside production.
`product_download` added to `KEY_EVENTS` — **marking key events is GA4 admin
configuration** the code cannot do.

**Not reachable from here:** the Adspirer connector reports Google Analytics
and Search Console as not connected, so event counts and URL-inspection /
sitemap submission wait on the owner authorising both. Event names to read
once connected are the ones above.

## 20. Brand refresh — ARJUN · Variant Aurora, 2026-09-12

The owner delivered a full brand kit in `docs/Updated Branding/` (guidelines
PDF, logo system, colours, Montserrat, favicons, social, an identity web page
and a voice-orb page). Applied site-wide, verified locally.

| Decision | Reasoning |
|---|---|
| **`LogoMark` is generated from the kit's SVG**, defs and paths verbatim | Guidelines §04/§10: never redraw, recolour or move the spark. The mark carries three gradients (A, ribbon with coral tail, spark), not one. Colourways `full` / `white` / `indigo` per §05. |
| Kit staged under `public/brand/` (vectors, 1000px rasters, icons, favicons, font, colours, PDF, trimmed zip 14 MB) | Downloadable assets and the identity page's links. 4000/2048px rasters excluded from the zip to keep the repo sane. |
| **`/brand`** serves the kit's identity HTML (`public/brand/index.html`, rewrite) | Self-contained page from the designer; linked from the footer. |
| Palette → Warm White `#FAF8F6` canvas, Deep Indigo `#221A5C` text, Iris `#5B4BDB` links/actions, Aurora gradient for the mark, hero moments and primary action | Guidelines §06 balance (60/25/10). Measured: Indigo on Warm White 14.5:1, Iris 5.7:1. Surfaces are lavender/blush tints so glass keeps a ground. Favicons/manifest from the kit; theme colour Indigo. |
| **Montserrat** replaces Geist (variable, via next/font) | §07: one geometric family for everything. Type scale from §07; label tracking 0.34em. Geist Mono stays for code. |
| Header: brand lockup + **services mega menu** | Nine services by group with taglines and icons, AI-training and compare links; button + aria-expanded, hover/focus/click, Escape and outside-click close; accordion in the mobile sheet. |
| Footer rebuilt: brand column (stacked logo, slogan), Services, Company, Products, Contact + profiles, legal bar | Was three thin columns. |
| **`/assistant`** — the voice orb as the face of a real assistant | The kit's orb only visualises the microphone; it does not converse. Ported to `VoiceOrb.tsx` with its drawing loop intact. Speech in/out is on-device (browser APIs). Replies from `/api/assistant`: Claude (`ANTHROPIC_API_KEY`, model `ASSISTANT_MODEL` or `claude-sonnet-5`) grounded only in site content, else a rules-based concierge. Standalone route, `noindex`, Night ground. Opened from an orb FAB above WhatsApp. **This is the second deliberate dynamic route**; AGENTS.md invariant 1 and the release gate were updated to expect exactly two. |
| Voice (§11) | Practical, direct, human. Never "AI-powered"; AI is the tool, not the headline. The assistant's system prompt enforces this. |

### 20a. Brand refresh — owner's review fixes, 2026-09-12

| Issue | Cause / fix |
|---|---|
| Mega menu "transparent, content leaking" | A `backdrop-filter` inside the header's `backdrop-filter` only samples the header's own layer, so the panel's 62% white had nothing behind it to blur. Panel and mobile sheet now carry their own near-opaque glass (`bg-white/95` + blur + shadow); the header bar goes `bg-white/85` when open. |
| Hero "AI icon" | The old `ToolOrbit` (client, wrapped in `AnimateIn` above the fold — a standing violation of invariant 5). Replaced by `HeroMark`: the kit's mark with the branding page's own reveal (`rise` from its `--dx/--dy` offsets, staggered; spark scale+rotate), then a float. Pure CSS, paints with the document. |
| Headings too thin | `Heading` set h1/h2 at weight 400 (a leftover from the single-weight serif). Now 700; h3+ 600. Deliberate departure from the guidelines' 600 display weight, at the owner's request. |
| Footer glitches / last item clipped | Five fixed-fraction columns at `md` overflowed; the two floating buttons covered the last links on mobile. Grid is now 1 → 2 → 5 columns with `min-w-0`; `pb-32` on mobile clears the buttons. |
| "Add the dark sections" | `.night` token scope (Night ground, white headings, Lavender copy and links, dark glass) + `Section bg="night"`. Applied: homepage Selected Work, trainer Credentials, and the footer (reversed stacked logo, per §09). |
| Favicon | Owner prefers the filled Aurora tile over the transparent mark: `icon.svg` = rounded Aurora app icon, `apple-icon.png` = square 180, `.ico` built from the tile at 16/32/48, manifest icons = square 192 (maskable) / 512. |

### 20b. Responsive QA pass — 2026-09-12

Owner review after the brand refresh went live: mega menu still see-through,
headings still thin, "no cheap overlap/overflow issues anywhere". A real
browser sweep (`scripts/qa/visual-sweep.js`, Playwright, 38 URLs × 320–1536px)
found and fixed:

- **Header blur broke the mobile sheet.** `backdrop-filter` on `<header>`
  makes it the containing block for `position: fixed` descendants, so the
  `fixed top-16 bottom-0` sheet collapsed to a strip with the page visible
  under it. The blur now lives on `header::before` (`before:backdrop-blur-xl`).
  Rule: never put `backdrop-filter`, `filter` or `transform` on an ancestor of
  a fixed element.
- **Menus are opaque.** `bg-white/95` reads as transparent when a 56px bold
  headline sits behind it (5% bleed of near-black is visible). Mega panel and
  mobile sheet are `bg-white`.
- **Desktop nav needs `lg`, not `md`.** At 768–1023px the seven items plus CTA
  wrapped and collided with the wordmark. Hamburger + sheet up to 1023px.
- **Headings.** Five pages still carried `style={{ fontFamily: "var(--font-dm-serif)" }}`
  from the serif era; the variable no longer exists, so those h1/h2 rendered in
  the 400-weight fallback face — the "thin headings" the owner saw. Removed.
  `@layer base` now sets h1/h2 800 (−0.02em), h3/h4 700; `Heading` uses
  `font-extrabold` / `font-bold`; legacy h1s step `text-4xl sm:text-5xl md:text-6xl`.
- **Horizontal scroll on phones.** About: timeline cards animated in from
  `x: ±28` and sat past the edge until scrolled into view (now `y: 18`); the
  badge row didn't wrap; the tool orbit's rotating layer widened the page
  (`overflow-hidden` on its root). Assistant: grid column `1fr` inherited a
  child's min-content (`minmax(0,1fr)` + `[&>*]:min-w-0`). Footer at 1024: the
  email address could not wrap (column weights rebalanced, `break-words`).
  Brand page (kit HTML in `public/brand/index.html`): 12-column grid gaps
  exceeded 320px, `.tab` nowrap, `.sh` fixed 260px column, gradient labels —
  all patched with small media rules.
- **Legal bar** clears the floating buttons at desktop (`md:pr-24`).
- Assistant top bar spans only the orb column on md+; composer placeholder
  shortened; email templates moved to Aurora colours.

Sweep caveats: blooms, the WhatsApp ripple and hero blobs always overflow by
design; overlap hits inside collapsed accordions or mid-AnimateIn are false
positives — confirm with a targeted screenshot. Full-page screenshots with
sticky labels and `scroll-behavior: smooth` also fake overlaps; the harness
forces `scroll-behavior: auto`.

## 21. Content plan from the first Search Console export — 2026-09-14

The 28-day export (to 2026-09-12) and the plan built from it are in
`docs/content-plan-2026-09.md`. Read that before adding posts; the short
version: the bare query "ai" is 80% of impressions and 0% of clicks, so
filter it out before reading any trend; "custom software development … nepal"
is the strongest commercial family; `/services/ai-automation` is the best
non-brand page; clicks come from brand.

### Blog template — imagery and cross-linking, shipped 2026-09-14

The repo had 15 posts with zero images, zero tables and three in-body
internal links in total, and nothing linked service → post or post → post.

| Change | Where | Reasoning |
|---|---|---|
| `PostCard` — one card for every place a post is listed | `src/components/blog/PostCard.tsx` | `/blog`, "Keep reading" on posts and "From the blog" on services render the same card, so imagery lands everywhere at once. Thumbnail only when `heroImage` is set **and** the file exists (`publicFileExists`, build time). Never `priority`. |
| Post hero image | `/blog/[slug]` | Rendered only when the file exists. It *is* the LCP element, so it is the one image on the page allowed `priority`. Also emitted as `BlogPosting.image`. Not inside `AnimateIn`. |
| "Keep reading" on posts | `/blog/[slug]` | Same cluster first, then shared `serviceSlugs`, never self, three cards. |
| "From the blog" on services | `/services/[slug]` | `getPostsForService` existed since July and was never called. Newest three. |
| Tables and figures styled | `prose-site` in `globals.css` | Tables were unstyled block-scroll; now a bordered glass box with zebra rows, scroll stays inside the box. `img` / `figure` / `figcaption` rules added; in-body figures are raw HTML in the markdown so they can carry a caption. |
| Image slots documented | `public/media/blog/README.txt` | Spec (1600×900, <250 KB, filename = slug) and a brief per post. Owner generates the images; dropping the file in is the whole upgrade. |

Posts added (all with a table, 4–6 in-body links, FAQs, `heroImage` declared):
`custom-software-cost-nepal`, `ai-automation-examples-nepal`,
`ai-training-syllabus-nepal`, `ai-tools-small-business-nepal`, and the study
below. The "local AI" post in the plan was dropped at the owner's request.

**Pricing in `custom-software-cost-nepal`:** honours §2 — the only absolute
number is the global floor; the worked examples are in effort multiples, not
rupee bands. Do not add per-project price ranges to it.

### The AI-search readiness study — 2026-09-14

`nepal-ai-search-readiness-2026` is the link-building asset from the plan,
reframed at the owner's request to lead on AI rather than speed alone.

| Decision | Reasoning |
|---|---|
| Measured locally in headless Chromium, not PageSpeed Insights | PSI's anonymous quota was exhausted (429). Chromium on Lighthouse's slow-4G profile (1.6 Mbps / 150 ms / 4× CPU, 412 px viewport) gives comparable LCP. An API key would let the next run use PSI for CrUX field data too. |
| Ten sectors × the first ten live candidates | `scripts/research/sites.json` is over-provisioned; the sweep keeps the first ten that return 2xx. Five were swapped by hand after the run (2 parked/under construction, 3 behind an F5 "Request Rejected" WAF) — the swap is recorded in the post's method section. |
| Sector medians only, nobody named | Per-site rows live in `docs/research/ai-search-readiness-2026/results.{json,csv}` for reproducibility. The post and any outreach use medians and percentages. Do not publish the per-site table. |
| Charts are inline SVG generated from the data | CSS-variable fills, no hex, no image files, no JS. `scripts/…` does not generate them — the one-off generator was a scratch script; regenerate by hand from `summary.json` if the data changes. |
| `llms.txt` check verified by hand | Two of ten hits were soft-404 HTML; one plugin-generated file (AIOSEO) starts with a comment, not `#`. The script's check is loose; verify hits before quoting the number. |
| Speed rows have two wait modes | 80 sites were measured with `load` + 3 s; 20 that never fired `load` in 60 s were re-measured with DOM-ready + 8 s and carry `loadTimedOut: true`. Stated in the post. Next run: use the DOM-ready mode for all. |

Re-run: `PHASE=A node scripts/research/ai-search-readiness.mjs`, then
`PHASE=B PW_ROOT=<folder with playwright + chromium> node …`, then `PHASE=S`
after any hand edits to `results.json`. Playwright is not a project
dependency (same as the QA sweep).

### Publishing the five posts + Microsoft Clarity — 2026-09-18

- All five posts carry `publishedAt: 2026-09-18` — the day they went live —
  rather than the staggered plan dates, so `datePublished` in schema is true.
  Hero images had not arrived; the posts render text-first and upgrade
  automatically when the files land in `public/media/blog/`.
- **The per-site study data is gitignored** (`docs/research/ai-search-readiness-2026/`,
  `scripts/research/sites.json`). The repo is public and the post promises
  no business is named; the script stays open with `sites.example.json`.
  The raw rows live only on the owner's machine — back them up before the
  2027 re-run.
- **Microsoft Clarity** is loaded in the root layout via `next/script`
  (`afterInteractive`), project ID in `SITE.clarityId`. It is the second
  third-party script on the site after GA4; it records sessions, so if a
  consent banner is ever added, Clarity must sit behind it. Watch mobile
  Lighthouse after deploy — it should stay ≥ 90.

### Search Console "Duplicate, Google chose different canonical" — fixed 2026-09-18

One URL affected, `/product/melos`, since 2026-09-05. Cause: the five pages
with hand-written `metadata` (Melos, About, Work, Research, Contact) did not
set `openGraph`, so they inherited the root layout's block whose `url` is the
homepage. Each of those pages therefore declared canonical = itself and
og:url = homepage — a conflicting canonical hint. Melos was the one Google
acted on because it had also just moved from `/melos`.

Fix: all five now go through `buildMetadata`, so og:url derives from the
same path as the canonical. The root layout's inherited openGraph/twitter
and default title/description were still the pre-July "Project Manager"
positioning; they now read `SITE.brand` / `SITE.tagline` / `SITE.description`.

**Rule:** every page's metadata goes through `buildMetadata`. A hand-written
`export const metadata` without `openGraph.url` re-creates this bug.

Remaining: the About / Work / Research / Contact *titles* still carry the old
positioning ("Project Manager & AI Engineer", "Hire … for PM Engagements").
Rewriting them is part of the zero-click title pass in
`docs/content-plan-2026-09.md` §4, not done here because /work and /research
copy is the owner's.

### Six AI posts — 2026-10-10

Owner asked for "five" posts and listed four; on being asked he chose two
more (agents, company assistant) for six: `latest-ai-updates-nepal`,
`ai-token-optimization-hacks`, `ai-prompting-frameworks`,
`ai-video-generation-evolution` (cluster `ai-training`), and
`ai-agents-for-business-nepal`, `company-ai-assistant-own-documents`
(`ai-automation`). Each has an inline-SVG diagram (CSS-variable fills), a
table, 4 FAQs and 5+ internal links; they cross-link each other.

| Decision | Reasoning |
|---|---|
| Facts after mid-2026 come from a web research pass on 2026-10-10 | GPT-6 family, Claude 5.5 models, Sora's shutdown, Gems → Skills, AI Search merge. openai.com returned 403 to fetches, so OpenAI dates rest on press coverage. Re-check the updates post before quoting it in a pitch. |
| The video post's example is real, made by Claude | `public/media/blog/video/`: the HTML canvas animation Claude wrote (noindex), the 15 s 720p H.264 MP4 rendered frame-by-frame with Playwright + ffmpeg (imageio-ffmpeg in a scratch venv; neither is a project dependency), and a poster frame. The post says plainly Claude writes code, not pixels. |
| `.prose-site video` rule added | Same frame as in-body images; `preload="none"` + poster so the 720 KB file loads only on play. No VideoObject schema: Google only surfaces video results when the video is the page's main content. |
| Hero images | The video post's hero is a 1600×900 frame of the animation. The other five declare `heroImage` with briefs in `public/media/blog/README.txt` and render text-first until the files land. |

### Branded hero images on every post — 2026-10-10

Owner asked for open-source images on all posts with his branding,
watermark and a pattern. 25 Pexels photos (free licence, modification
allowed, picked by eye from six candidates each, professional/editorial
per his 09-22 feedback) plus the video post's own animation frame, each run
through `scripts/media/brand-blog-hero.mjs`: white horizontal logo with slogan
bottom-left (kit: `_white` on photography), the kit's 25% watermark mark
bottom-right, a pattern of the mark's spark alternating with dots fading from
the top-right, and a 12 px Aurora band. Credits stored in
`heroImage.credit`, never rendered. Swap any photo by re-running the script
on a new source; filenames equal the slug.

### Shorter cards, sticky sidebar on posts — 2026-10-10

- `PostCard`: the cluster label sits on the image, the title is clamped to
  3 lines, and the summary is the first sentence of the description clamped
  to 2 lines. The tag row was replaced by "Read article →". The full
  description stays the meta description.
- Posts on `lg+` use a two-column grid (44rem body, 17rem aside). The aside is
  sticky (`top-24`). It holds `PostToc` (client; highlights the current h2
  after hydration, static otherwise) and `PostSidebarCta`, one offer per
  cluster plus WhatsApp, tracked as `post_sidebar_<cluster>`. Below `lg`, the
  inline TOC stays and the sidebar is hidden.

---

## 25. Agent access — 2026-12-14

**Owner's decision:** make the site fully usable by AI agents ("touch every
base" on isitagentready.com), including a way for agents to book an
appointment. Numbered 25 because §22–24 exist on an unmerged preview branch.

What exists, all generated from `src/lib/agents/` and `SITE`:

| Surface | Address | Kind |
|---|---|---|
| Content Signals + `Agentmap` | `/robots.txt` (now `src/app/robots.txt/route.ts`; `MetadataRoute.Robots` cannot emit them) | static |
| Link headers (api-catalog, service-desc, service-doc, describedby) | `/` response headers, `next.config.ts` | static |
| Markdown for any page | `Accept: text/markdown` → `/api/agents/md/<page>`, converts the page's own `<main>` with turndown | dynamic |
| Search for Agents | `/.well-known/search?q=` + `agent:*` meta tags in the root layout | dynamic |
| MCP server (stateless Streamable HTTP) | `/mcp`; card at `/.well-known/mcp/server-card.json` | dynamic |
| A2A agent (the site assistant) | `/a2a`; card at `/.well-known/agent-card.json` | dynamic |
| REST appointment request | `POST /agents/appointments`, described in `/openapi.json` | dynamic |
| API catalog (RFC 9727) | `/.well-known/api-catalog` | static |
| Agent skills | `/.well-known/agent-skills/index.json` + 2 SKILL.md | static |
| ARD catalog | `/.well-known/ai-catalog.json` + `<link rel="ai-catalog">` | static |
| WebMCP | `WebMcp` client component registers the 5 tools; contact form has declarative `toolname` attributes | client |
| auth.md, Poppy | `/auth.md` (no registration needed), `/.well-known/poppy.json` (website-only) | static |

**Booking is a request, not a booking.** Google Calendar appointment
schedules have no booking API. `request_appointment` emails Arjun the
visitor's preferred times (same lead email and autoresponder as the contact
form, rate-limited 5 per 10 min per IP), and every surface says a time is
confirmed by email; the instant path is `SITE.calendarUrl`.

**The assistant's logic moved** from `api/assistant/route.ts` to
`src/lib/assistant-core.ts` (unchanged) so A2A answers exactly like the chat
bubble.

**CountUp now server-renders the real figure.** It rendered "0" before, so
every non-JS reader (GPTBot, ClaudeBot, the Markdown route) saw "0+ projects
delivered". It counts up only when it starts off-screen.

**Not done, and why:** OAuth discovery / protected-resource metadata
(informational in the scanner; there is no OAuth server, so publishing one
would be false). Payments (x402, MPP, UCP, ACP, AP2) need a real paid
product and payment accounts from the owner. DNS-AID needs DNS records on
the Cloudflare zone (owner's account).


---

## 26. Build offers, e-commerce rules and Makura — 2026-12-20

- **Tenth service:** `ecommerce-development`. Page text uses `SERVICE_COUNT`
  from `services/index.ts`; never write the number by hand again.
- **Prices** come from `SERVICE_PRICES` through `servicePrice()` and
  `pricingSummary()`. Posts write
  `{{price:website}}` or `{{npr:website}}`, filled in by `blog/index.ts`.
- **E-commerce rules:** `src/content/ecommerce-rules/index.ts` feeds
  `/ecommerce-rules-checker`; the guide post explains the same rules. Both were
  written from the official Nepali Act 2081, Directive 2082 and the Department's
  notice of 1 Bhadra 2083, because secondary summaries disagree on the fines.
  Change both together if the law changes.
- **Makura Creations is employment history, not the seller.** The owner sells
  under his own name. Makura stays on /about, the timeline, `employer` schema
  and the /work automation case study; it does not belong in service copy,
  keywords, client lists or `llms.txt`.
- **Blog tables stay inside the reading column.** The old 6rem bleed cut off the
  first column once posts had a sidebar.
- **Eleventh service:** `payment-gateway-integration`. Provider facts come from
  the gateways' own documents (sources listed at the top of the file). No
  gateway commission is stated anywhere, because no provider publishes one.
  `proof` is empty on purpose: /work has no payment project.

## 27. Indexing fixes — 2026-12-20

- **Related posts** are the next three in the same cluster, wrapping round, not
  the newest three. Every post gets links; do not go back to "newest".
- **Sitemap `lastmod`** is a real content date or absent, never the build time.
- **Temporary redirects** for the AI training and courses pages that were live
  briefly on 2026-10-01 sit in `next.config.ts`. Delete each when its page ships.

---

## 22. AI Training + AI Courses clusters — pilot built 2026-09-22, deployed 2026-10-01

Built from `docs/reference/ai-training-courses-guide.md` (the owner's guide,
copied from the repo root). Pilot pages: `/ai-training-nepal` (hub),
`/ai-training-schools-nepal`, `/ai-courses-nepal` (hub),
`/ai-courses/ai-fundamentals`. Rollout of the rest of the guide's Phase 1 waits
on the owner's review of these.

| Decision | Reasoning |
|---|---|
| **Owner's answers, 2026-09-22:** pilot 3 pages then roll out; keep `/ai-trainer-nepal` and split intent; courses are **enquiry-based**; stock photos + diagrams | Asked up front. The courses hub was added as a 4th page because every course breadcrumb and CTA points at it. |
| `/ai-trainer-nepal` = the trainer; `/ai-training-nepal` = the programmes hub | Nav "AI Training", the `/ai-training` redirect and the mega-menu link moved to the hub. Answer questions are chosen so the two pages never target the same query. |
| URLs carry the geo modifier, as the guide specifies | Same exception as the trainer pillar (§12). The nine `/services/*` keep clean slugs. |
| Content model in `src/content/training/` (types, hub, `sectors/`, images, enquiry) and `src/content/courses/` | Adding a sector = one file + one line in `sectors/index.ts` + a 3-line route file wrapping `SectorTrainingPage`. Adding a course = one file + one line in `courses/index.ts`; `/ai-courses/[slug]` is static with `dynamicParams = false`. Sitemap, llms.txt, validator follow. |
| **No testimonial, price, date or certificate fields** on the types | Guide §34/§41. Add a field only when the real thing exists. Planned sectors show "Available on request"; planned courses show "Planned · on enquiry" and are never linked. |
| `Course` schema has no `offers` and no dates | Enquiry-based. Add them when real cohort details exist (guide §43). |
| Contact form + `/api/contact` accept `ai-training` / `ai-course` | CTAs link `/contact?service=ai-training` / `ai-course`; the API still validates against a registry (`LEARNING_ENQUIRIES`). |
| Photos: Pexels, via `scripts/fetch-pexels.mjs <id> <public path>` | Prints the `ImageRef` with blur + credit. Chosen for Nepali/South Asian subjects. Alt text describes the scene only — **no stock photo may be captioned as Arjun's session**; the Meet Program 2022 photo is the only one that is. Credits are shown under each photo. Openverse was tried; its results were ≤1024px. |
| `validate:content` covers the clusters | Same answer-block spec and uniqueness maps, plus related course/sector/post/service slug integrity. |

## 23. Search recovery for AI training/courses — preview built 2026-10-25

Published to main 2026-12-28 with the owner's approval. Contents:

- The §22 pilot (cherry-picked 9c0f5b1) with the owner's 2026-09-22 feedback partly applied: photo credit links no longer render (`PhotoFigure`; credit data stays in `ImageRef`), and the three casual Pexels shots (`courses-developers`, `fundamentals-online`, `fundamentals-learner`) are replaced with office/editorial ones. The site-wide "less AI-looking" redesign is still open and deliberately separate.
- Title bug: `/services/[slug]` passed "| Arjun Basnet" and the layout template added it again. Fixed at the source; titles pass through `buildMetadata` bare.
- Five ai-training posts targeting the commercial "AI courses / training / trainer in Nepal" family: `ai-courses-nepal-compared`, `choose-ai-trainer-nepal`, `ai-training-pre-assessment-nepal`, `ai-training-teachers-nepal`, `nepal-ai-policy-employers`. Facts verified against sources on 2026-10-25 (cited in the posts). Hubs and the schools/fundamentals pages now link to them.
- The pre-assessment post uses an anonymised client survey (n = 23). **The owner's instruction: never name the client.** Do not add the company name, team names or free-text answers.

The month plan behind this lives in `docs/content-plan-2026-11.md`. It is untracked; do not commit it.
