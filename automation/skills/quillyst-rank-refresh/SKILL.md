---
name: quillyst-rank-refresh
description: >-
  Weekly ranking maintenance for Quillyst: pushes articles sitting on page two
  onto page one, fixes low click-through titles, refreshes stale facts,
  strengthens topic clusters with internal links, and resolves keyword
  cannibalisation. Use once a week or when asked to improve rankings of
  existing posts. Not part of the daily publish run.
---

# Quillyst rank refresh (weekly)

## Goal

Most page-one wins for a young site come from **improving pages Google already ranks on
page two**, not from new posts. This skill finds those pages and upgrades them.

## Inputs

- **Search Console data (best):** a Performance export saved as
  `automation/gsc/<YYYY-MM-DD>-queries.csv` and `-pages.csv` (Search results, last 28 days,
  with queries, pages, clicks, impressions, CTR, position). If none exists, ask the user for
  one, or fall back to step 5 (freshness) and step 6 (clusters) only.
- The articles in `src/content/blog/` and `src/content/categories.json`.

## Steps

1. **Striking distance (positions 8–20, the biggest lever).** From the export, list pages whose
   main query sits at average position 8–20 with meaningful impressions. For each (max 3 per
   week):
   - search the query, compare against the current top 5 (same method as `quillyst-rank-plan`);
   - add the missing subtopics, a 40–60 word snippet answer, and People also ask questions to
     the FAQ;
   - make sure the query appears in metaTitle, one H2 and the first 100 words;
   - update facts and set `updatedDate` to today.

2. **Low CTR (ranking but not clicked).** Pages in positions 1–10 with CTR well below the norm
   for their position: rewrite `metaTitle` and `metaDescription` to promise a clearer,
   specific benefit. Never change `title` slugs or URLs.

3. **Cannibalisation.** If two Quillyst pages rank for the same main query, keep the stronger
   one, merge the useful parts of the weaker into it, and redirect the weaker URL with a
   `301` line in `public/_redirects`. Remove the merged file. Do this only with clear evidence.

4. **Topic clusters and internal links.** For each category, identify the strongest article as
   the pillar. Add 1–3 contextual links **from newer related posts to older ones and to the
   pillar**, with descriptive anchor text (the daily run cannot edit old posts, so inbound
   links are added here). Keep every article within 3–4 internal links of its section.

5. **Freshness.** Articles older than 90 days with time-sensitive facts (prices, rules, versions,
   dates): re-verify against primary sources, update, and set `updatedDate`.

6. **Thin or failing pages.** Articles with zero impressions after 8+ weeks of being indexed:
   improve them substantially, or merge them into a stronger related post with a 301. Do not
   keep publishing near-duplicates on the same topic.

7. **Off-page (report to the user; never automate):** suggest 2–3 promotion actions for the
   week's best article: share on LinkedIn with a short takeaway, answer a relevant question on
   Reddit/Quora/Stack Overflow linking the article where it genuinely helps, cross-post to
   dev.to or Medium with a canonical link back to quillyst.com, or pitch a guest post. Never buy
   links, swap links at scale or use link networks.

## Quality gates

Every edited article must still pass `pnpm check:articles <file>`, `pnpm format`, `pnpm check`,
`pnpm build` and `pnpm check:links <file>`. Commit as `Refresh: <title>` (one commit per
article) and push to `main`.

## Report

Per article: what changed and why (query, old position, the fix), plus the off-page suggestions.
Recheck the same queries in Search Console 2–4 weeks later.
