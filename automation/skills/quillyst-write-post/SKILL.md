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
- Answer the main query directly near the top (and in the snippet section from the rank brief).
  Other sections get to the point quickly but do not all open the same way
- Code topics: real, working examples based on official docs; run JS/TS snippets with Node when
  they can run there and fix any that fail
- Comparing options: include a comparison table
- Plan 1 to 3 visuals inside the body for the parts that are hardest to follow in text. They are
  drawn in `quillyst-article-visuals`
- Pillar articles may run longer than 1,800 words to cover the cluster's main query fully
- Optional tables, steps, `## FAQ` (2–4 real questions the article has not already answered). Leave
  out any block the topic does not need
- End with practical next steps, not a rehash
- Voice: plain, specific, contractions, active voice; no banned filler (`delve`, `game-changer`, `in today’s fast-paced`…)
- No em dashes (`—`); no first-person testing claims; never invent screenshots, benchmarks or
  test results (cite published measurements instead)
- Finance/health: educational only + short not-advice line
- Links: 3–4 internal (existing paths, no trailing slash), including the cluster pillar with a
  descriptive anchor; 2–3 external authoritative only
- Leave affiliate products to `quillyst-monetize` (or a clearly marked stub section if research said yes)

## Natural writing (required)

The article should read like a knowledgeable developer explaining something to a colleague.

- **Vary the shape.** Before writing, open the three newest posts in `src/content/blog/`. Do not
  reuse their section order, heading patterns, opening move or closing move.
- **Vary the rhythm.** Mix short and long sentences, and one-line paragraphs with longer ones.
- **Take a position.** Say "use X unless you need Y" and why. Do not balance every option evenly.
- **Be specific.** Prefer exact property names, version numbers, real error messages from docs or
  issue trackers, and edge cases over general advice.
- **Prefer prose to bullets.** Use a list only for steps or items a reader will scan. Avoid runs of
  bullets that each start with a bold label, and avoid grouping everything in threes.
- **Cut stock phrasing**: scene-setting intros ("In modern web development"), "it's not just X,
  it's Y", "whether you're a beginner or", "it's worth noting", "in conclusion", rhetorical
  questions as transitions, and closing paragraphs that summarize the article.
- **Stay honest.** Natural does not mean pretending. No invented personal stories, clients, tests or
  opinions attributed to a person, and never set `author` to a real person.

Then do one **editing pass**: read the draft from the top, and rewrite or delete every sentence that
could appear unchanged in an article on a different topic.

## After write

Hand the file path to **`quillyst-cover-image`**, then `quillyst-article-visuals`, `quillyst-monetize`, then `quillyst-seo-check`.
