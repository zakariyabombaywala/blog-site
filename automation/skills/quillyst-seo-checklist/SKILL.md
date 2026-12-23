---
name: quillyst-seo-checklist
description: >-
  Shared Google SEO and Search Essentials checklist for Quillyst posts.
  Use as the single source of truth when writing, auditing, or publishing
  articles. Other Quillyst skills must pass these checks; do not invent a
  second SEO policy.
---

# Quillyst SEO checklist (source of truth)

Site generates automatically for every post: canonical URL, Open Graph, Twitter cards, JSON-LD (`BlogPosting`, breadcrumbs, FAQ when present), sitemap, RSS, robots. Skills must still make the **content** SEO-ready.

## Must pass (every article)

### Discovery and crawl

- [ ] URL is clean: `/<category>/<slug>` (no trailing slash); slug kebab-case, ≤70 chars, keyword-rich
- [ ] Not blocked: never `draft: true` for publish; never put content under `/pagefind/`
- [ ] One indexable URL for this topic (no near-duplicate title/metaTitle vs existing posts)

### Titles and snippets

- [ ] `title` = on-page H1 (clear, specific)
- [ ] `metaTitle` = SEO title, **30–49 chars** (the site appends " · Quillyst"; full title under 60), primary keyword near the start, **≠ title**
- [ ] `description` = on-page excerpt
- [ ] `metaDescription` = **about 150–155 chars** (checker allows 110–165), answers why click, includes keyword naturally, **≠ description**
- [ ] No em dashes (`—`) in title, descriptions, headings, or body

### Content quality (Google people-first)

- [ ] Original analysis / how-to / “what it means”, not a rewrite of one news post
- [ ] Opening answers the query in 2–3 sentences
- [ ] ≥3 descriptive `##` headings; no `#` in body (title is H1)
- [ ] 1,200–1,800 words target (hard floor 1,000)
- [ ] Facts dated (“as of Month YYYY”); no invented quotes, stats, or personal testing claims
- [ ] Search intent matches primary keyword + 3–5 related phrases used naturally (no stuffing)

### Page-one targeting (from `quillyst-rank-plan`)

- [ ] `primaryKeyword` set in frontmatter; winnability score was 7+ (or 5–6 after narrowing to a long-tail variant)
- [ ] Keyword in `metaTitle` (near the start), the slug, the first 100 words and one H2; density about 0.5–1.5%
- [ ] Format matches what the current top 10 reward; covers every subtopic of the top 5 plus 2+ gaps
- [ ] A 40–60 word direct answer under a question-style H2 (featured snippet target)
- [ ] Newer or more complete than result #3 on the current SERP

### Links

- [ ] 3–4 internal links to real Quillyst paths (root-relative, no trailing slash)
- [ ] 2–3 external links to authoritative sources only (.gov, standards, official docs/newsrooms, major primaries)
- [ ] No competitor/blog farms (Medium, dev.to, Substack, CSS-Tricks, Smashing, GeeksforGeeks, etc.)
- [ ] Descriptive anchor text (never “click here”)

### Images

- [ ] New posts: local realistic **photo** via `cover: ../../assets/blog/<slug>.jpg` (or `.webp`) — not a repeating topic `illustration`
- [ ] Image file is unique (not shared with another post)
- [ ] `coverAlt` required: describes **this photo** and names the topic (≤240 chars)
- [ ] Do not hotlink remote image URLs in frontmatter

### Structured / on-page extras

- [ ] Optional `## FAQ` with 2–4 real search questions (powers FAQ schema)
- [ ] Finance/health: short “not financial/medical advice” disclaimer

### Trust and spam avoidance

- [ ] No scaled thin pages; one strong article per run
- [ ] Affiliate links only via monetize skill rules (disclosure is automatic on site)
- [ ] No keyword stuffing, doorway pages, or copied content

## Out of skill scope (site already handles)

Canonical, `robots` meta, OG/Twitter, JSON-LD Organization/WebSite/BlogPosting, sitemap, RSS, llms.txt — do not hand-edit those in the markdown file.
