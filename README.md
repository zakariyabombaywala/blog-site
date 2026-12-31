# Quillyst

Source for [quillyst.com](https://quillyst.com).

A modern blog built with [Astro](https://astro.build), Tailwind CSS v4 and Markdown.

## Commands

| Command        | Action                                     |
| :------------- | :----------------------------------------- |
| `pnpm install` | Install dependencies                       |
| `pnpm dev`     | Start the dev server at `localhost:4321`   |
| `pnpm build`   | Build the production site to `./dist/`     |
| `pnpm preview` | Preview the production build locally       |
| `pnpm check`   | Type-check `.astro`, `.ts` and frontmatter |
| `pnpm format`  | Format everything with Prettier            |

## Writing a post

Add a `.md` file to `src/content/blog/`. The URL is the post's category followed by
the file name (`my-post.md` in `web-development` → `/web-development/my-post/`). Frontmatter is
validated by `src/content.config.ts`:

```yaml
---
title: My new post # required, ≤ 120 chars — on-page H1 and cards
description: One-sentence summary # required, ≤ 240 chars — on-page excerpt and cards
metaTitle: SEO title for search results # required, ≤ 120 chars — must differ from title
metaDescription: SEO meta description # required, ≤ 240 chars — must differ from description
pubDate: 2026-12-01 # required
updatedDate: 2026-12-10 # optional — set when you meaningfully revise a published post
author: zakariya # optional — an id from src/content/authors.json; omit to publish as Quillyst
category: web-development # required — an id from src/content/categories.json (also the URL)
tags: [CSS, Performance] # required, at least one — topic pages under /tags/
featured: false # optional — the newest featured post is shown on the home page
draft: false # optional — drafts show in `pnpm dev` only
cover: ../../assets/blog/my-post.jpg # required for new posts — unique realistic photo in src/assets/blog/
coverAlt: Description of the photo # required — what the image shows + the topic
illustration: islands # legacy only — animated SVG covers; do not use on new posts (they repeat)
coverHue: 200 # legacy only — tint for illustration/gradient when there is no photo
---
```

Reading time and the table of contents are generated automatically. **New posts must use a unique realistic photo** (`cover` + file under `src/assets/blog/`), not a shared topic illustration. Prefer descriptive `coverAlt`, and bump `updatedDate` when you refresh older posts so Google can treat them as current. Daily publishing skills live in `automation/skills/`.

Categories live in `src/content/categories.json` (id = URL slug). A category gets its page at
`/<id>/` as soon as it has a published post. Old `/blog/<post>/` links redirect to the new URL.

## Project structure

```
src/
  components/   ui/ (primitives), layout/, blog/, sections/, seo/
  content/      blog posts (Markdown) and authors.json
  layouts/      BaseLayout → PageLayout / PostLayout
  lib/          posts.ts (content queries), utils.ts
  config/       site.ts (name, navigation, social links)
  styles/       global.css (design tokens, prose, code themes)
  pages/        routes
```

## SEO

- **RSS:** `/rss.xml` lists every published post (`src/pages/rss.xml.ts`).
- **Social cards:** each post gets a 1200×630 PNG at `/og/blog/<slug>.png`, and every other page uses `/og/default.png`. They're rendered at build time by `src/lib/og.ts` (satori + sharp), using the post's `coverHue`.
- **Automatic listings:** `/sitemap` (a readable page), `/sitemaps.xml`, `/llms.txt` and `/llms-full.txt` are generated from **automatic route discovery** in `src/lib/routes.ts`. All of them work in `pnpm dev` too.
- **Robots:** `/robots.txt` is built from `ROBOTS` in `src/config/site.ts`. It points to the sitemap and llms.txt and uses `site` from `astro.config.mjs`, so set that to your real domain before deploying.
- **Meta tags:** canonical URLs, Open Graph, Twitter/X cards and `article:*` tags come from `src/components/seo/BaseHead.astro`. The 404 page and drafts are marked `noindex`.
- **Search Console:** set `PUBLIC_GOOGLE_SITE_VERIFICATION` (Cloudflare Build vars or `.env`) to the HTML-tag token from [Google Search Console](https://search.google.com/search-console). After verifying the property, submit `https://quillyst.com/sitemaps.xml`, then use URL Inspection when you want to see how Google renders a page.
- **Categories:** homepage and `/categories` only list sections with at least `SITE.minListedCategoryPosts` (3) articles. Thinner category archives stay live but are `noindex` and out of the XML sitemap until they grow.
- **AdSense / EU CMP:** set `PUBLIC_ADSENSE_CLIENT=ca-pub-…` in Build vars, then in AdSense open **Privacy & messaging → European regulations** and publish a Google-certified consent message before serving ads in the EEA/UK/CH.

### Redirects

Permanent redirects live in `public/_redirects` (`<from> <to> 301`). Cloudflare serves them as
real HTTP redirects, and `src/integrations/redirects.ts` applies the same rules in `pnpm dev`.
For example, `/sitemap.xml` redirects to the XML sitemap at `/sitemaps.xml`.

## Adding pages

Create a file in `src/pages`, and it appears in `/sitemap`, `/sitemaps.xml` and `/llms.txt` automatically. No list to update.

```astro
---
import type { PageMeta } from '@/lib/routes';

// Optional: without this, the title comes from the URL (/contact → "Contact").
export const meta: PageMeta = {
  title: 'Contact',
  description: 'How to reach us',
  order: 40, // position among the main pages
  // index: false,   // keep it out of every listing (/sitemap, sitemaps.xml, llms.txt)
  // sitemap: false, // leave it out of sitemaps.xml only
};
---
```

- **Dynamic routes** (`[slug].astro`) are expanded through their `getStaticPaths()`. Export `sitemapMeta` to describe each generated page (see `src/pages/blog/[slug].astro`).
- **Skipped automatically:** `404`/`500`, files or folders starting with `_`, and draft posts.
- **Not in `sitemaps.xml`:** the Topics page and every topic page (`/tags/` and `/tags/<topic>/`, still listed in `/sitemap` and `llms.txt`), and paginated blog pages (`/blog/2/` and up, listed nowhere). Their posts are already listed individually.
- **Endpoints** such as `rss.xml.ts` are listed under "For machines" (in `/sitemap` and `llms.txt`) when they `export const meta = { title, description }`.

## Hire me / Upwork promotion

The Upwork link, pitch, services and process live in `HIRE` in `src/config/site.ts`. They feed the `/hire/` page, the call-to-action after every article and on the homepage (`src/components/hire/HireCTA.astro`), the sidebar card next to the table of contents (`HireCard.astro`), the author card's "Hire me" button, the footer credit and `llms.txt`. Change the text or link there and every placement updates.

## Daily articles (automation)

A scheduled Claude Code routine publishes two articles a day on trending topics, one per run at
06:30 and 17:30 IST (01:00 and 12:00 UTC). Its
instructions live in [`automation/daily-articles.md`](automation/daily-articles.md): topic
selection, research and sourcing rules, the writing style, and the quality gates. Every article
must pass `pnpm check:articles <files>` (length, structure, internal and external links,
duplicates, filler phrases, finance/health disclaimers), `pnpm check` and `pnpm build` before it
is pushed to `main`, which deploys it.

Every run, including ones that publish nothing, is recorded with `pnpm log:publish` in
`automation/publish-log.json`; the readable daily report is
[`automation/PUBLISH_LOG.md`](automation/PUBLISH_LOG.md): articles published today, this week
and in total, whether each one is live, and why any run skipped.

Each post also gets BlogPosting and BreadcrumbList structured data (`src/lib/schema.ts`) and,
unless it names its own, its category's animated cover (`illustration` in
`src/content/categories.json`).

## Affiliate links (Amazon Associates)

Link products in articles as plain `https://www.amazon.in/dp/<ASIN>` URLs. After every build,
`src/integrations/affiliate-links.ts` adds the tracking tag (`AFFILIATE.amazonTag` in
`src/config/site.ts`) and `rel="sponsored nofollow noopener"`. Articles with Amazon links show
an affiliate disclosure automatically, and the footer carries Amazon's required statement.
`pnpm check:articles` rejects prices, star ratings, sales claims, wrong link formats and
affiliate links in Finance or Health articles.

## Newsletter signups

The newsletter form posts to `/api/subscribe`, handled by a small Worker (`worker/index.js`).
`wrangler.jsonc` routes only `/api/*` to it; every page is still served as a static asset.

- **Buttondown** is the mailing list: subscribers are created via their API (double opt-in
  confirmation email), and you write/send issues from the Buttondown dashboard.
- Set the API key as a Worker secret: `npx wrangler secret put BUTTONDOWN_API_KEY`
  (create a key at Buttondown → Settings → API). For `pnpm dev`, put the same value in `.env`.
- A backup copy is also stored in the Cloudflare D1 database `quillyst-newsletter`.
- Optional: each new signup emails a notice to the address in the `NOTIFY_TO` secret
  (Worker → Settings → Variables and secrets).
- Hire popup / LP leads (`/api/lead`): stored in D1 `leads`, email you the full details, and send
  the submitter a short acknowledgment. Requires Email Routing + `SEND_EMAIL` (see below).
- Article feedback box (`/api/feedback`): anonymous votes and messages go to D1 `feedback`, and you
  get an email only when a reader writes a message.
- In `pnpm dev`, a local middleware handles the same endpoint (Buttondown if the key is set,
  otherwise `.data/subscribers.json`). Full Worker test: `pnpm build`, then `npx wrangler dev`.
- D1 tables (same database `quillyst-newsletter`):
  - Newsletter: `npx wrangler d1 execute quillyst-newsletter --remote --command "SELECT * FROM subscribers"`
  - Hire popup / LP leads: `npx wrangler d1 execute quillyst-newsletter --remote --command "SELECT * FROM leads"`
  - Article feedback: `npx wrangler d1 execute quillyst-newsletter --remote --command "SELECT page, SUM(vote='yes') AS yes, SUM(vote='no') AS no FROM feedback GROUP BY page"`

### Email Routing setup (owner notice + lead acknowledgment)

1. Cloudflare Dashboard → **Email** → **Email Routing** for `quillyst.com`.
2. Enable Email Routing and add a destination address (your inbox). Verify it.
3. Keep a custom address such as `contact@quillyst.com` (matches `FROM` in `worker/index.js`)
   forwarding to your inbox — you already have this.
4. On the Worker → **Settings** → **Variables and secrets**:
   - `NOTIFY_TO` = your inbox, e.g. `zakariyabombaywala@gmail.com`
     (gets full lead details; Reply-To is the submitter)
5. Redeploy the Worker after changing secrets (`pnpm build` + deploy). Emails only send on the
   live Worker — not during `pnpm dev`.

## Search

Search uses [Pagefind](https://pagefind.app). A small integration (`src/integrations/pagefind.ts`) indexes the built HTML after `pnpm build` and writes the index to `dist/pagefind/`. Only post content is indexed: `PostLayout.astro` marks the article with `data-pagefind-body` and leaves out navigation, cover, share links and the author card.

- Open search with the header button, **Ctrl K** / **⌘K**, or **/**. Use ↑ ↓ to move, ↵ to open and Esc to close.
- **In dev**, search uses the index from the last build. Run `pnpm build` once, and again after adding or editing posts, to refresh it.

## Deploy (Cloudflare Workers, free)

The site is fully static. `wrangler.jsonc` tells Cloudflare to serve `dist/` and use the custom 404 page.

1. In the Cloudflare dashboard, open **Workers & Pages → Create application → Import a repository** and pick this GitHub repo.
2. Set the **build command** to `pnpm build` and the **deploy command** to `npx wrangler deploy`.
3. Under **Build variables and secrets**, add:
   - `SITE_URL` — your public URL (e.g. `https://quillyst.com`)
   - `PUBLIC_GTM_ID` — your Google Tag Manager container ID (e.g. `GTM-XXXXXXX`)
   - `PUBLIC_POSTHOG_KEY` — PostHog project API key (`phc_…`)
   - `PUBLIC_POSTHOG_HOST` — optional; defaults to `https://us.i.posthog.com`
   - `PUBLIC_GTM_HOST` — optional; defaults to `www.googletagmanager.com` (sGTM host if you use one)
4. Save and deploy. Every push to `main` now redeploys automatically.

To add a custom domain later, go to **Worker → Settings → Domains & Routes → Add custom domain**, then update `SITE_URL` and redeploy.

GitHub Actions (`.github/workflows/ci.yml`) runs `check`, `format:check` and `build` on every push and pull request.
