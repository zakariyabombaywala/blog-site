---
name: quillyst-write-post
description: >-
  Writes a Quillyst markdown article with SEO frontmatter, structure, voice,
  and links from a research pack. Use after research; then run monetize and
  seo-check. Does not commit or push.
---

# Quillyst write post

## Goal

One publishable draft at `src/content/blog/<slug>.md` that can rank. SEO rules live in `quillyst-seo-checklist` — follow them while writing. Follow the **rank brief** from `quillyst-rank-plan` (keyword, format, outline, snippet answer, FAQ, titles, slug).

## Frontmatter

```yaml
---
title: 'On-page H1'
description: 'On-page excerpt (≠ metaDescription)'
metaTitle: '30–49 chars, keyword near start (≠ title); site adds " · Quillyst"'
metaDescription: 'about 150–155 chars, why click (≠ description)'
primaryKeyword: 'exact search query from the rank brief'
pubDate: YYYY-MM-DD # today IST
category: <id from src/content/categories.json>
tags: [Tag One, Tag Two] # 2–5, Title Case
coverAlt: 'Will be finalized with the real photo in quillyst-cover-image'
---
```

- Omit `author` (Quillyst byline). Never set `featured` or `draft`.
- **Do not set `illustration` or `coverHue` on new posts.** Covers are realistic photos via **`quillyst-cover-image`** after this step (illustrations repeat and are not allowed for new articles).
- You may leave `cover` / `coverAlt` placeholders; `quillyst-cover-image` must set the final photo path + alt before SEO check.
- Slug = filename: short, kebab-case, keyword-rich, no date unless year is the point.
- Live URL: `https://quillyst.com/<category>/<slug>`

## Body

- 1,200–1,800 words; open with 2–3 sentences that answer the query
- ≥3 `##` sections; no `#` in body
- Open every `##` section with a direct 1–2 sentence answer, then the depth (easy for readers
  and for AI Overviews to quote)
- Code topics: real, working examples based on official docs; run JS/TS snippets with Node when
  they can run there and fix any that fail
- Comparing options: include a comparison table
- Pillar articles may run longer than 1,800 words to cover the cluster's main query fully
- Optional Key takeaways, tables, steps; optional `## FAQ` (2–4 real questions)
- End with practical next steps, not a rehash
- Voice: plain, specific, contractions, active voice; no banned filler (`delve`, `game-changer`, `in today’s fast-paced`…)
- No em dashes (`—`); no first-person testing claims; never invent screenshots, benchmarks or
  test results (cite published measurements instead)
- Finance/health: educational only + short not-advice line
- Links: 3–4 internal (existing paths, no trailing slash), including the cluster pillar with a
  descriptive anchor; 2–3 external authoritative only
- Leave affiliate products to `quillyst-monetize` (or a clearly marked stub section if research said yes)

## After write

Hand the file path to **`quillyst-cover-image`**, then `quillyst-monetize`, then `quillyst-seo-check`.
