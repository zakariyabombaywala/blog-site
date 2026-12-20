---
name: quillyst-pick-topic
description: >-
  Picks one Quillyst topic in an in-scope web category (web development,
  design for developers, AI workflows for developers) with real search
  demand and ranking potential. Use at the start of each morning or
  evening daily publish run, before research or writing.
---

# Quillyst pick topic

## Goal

One topic that can rank (search demand + durable angle) and can earn (buying intent when category allows).

## Scope (web only, since 2026-12-20)

Write **only** about web development, Astro, CSS, web performance and Core Web Vitals, web design
for developers, and practical AI workflows for developers. This overrides any older rule about
rotating across all categories.

- In-scope categories: `web-development`, `design`, `ai` (developer workflows only).
- If it assigns `ai`, write only a developer-focused topic (coding assistants, prompts, agents,
  automation for developers). General AI news or consumer chatbot topics are out of scope, so
  skip the category if no developer angle is winnable.
- Never: health, finance, lifestyle, business, productivity, travel, legal or general news.
  `technology` only when the topic is squarely one of the in-scope subjects.

## Steps

1. `pnpm install --frozen-lockfile` if needed. On `main`: `git pull --ff-only`.
2. Today’s date = Asia/Kolkata `YYYY-MM-DD`. Run = **morning** if UTC hour &lt; 06, else **evening**.
3. Category: `pnpm next:category`. If it assigns an out-of-scope category, run
   `pnpm next:category --skip <id>` until it gives an in-scope one, listing every skipped id in one
   comma-separated value (`--skip health,finance`). Also skip an in-scope category if nothing
   workable exists in it. Note every skip, with the reason, in the run log.
4. Read `automation/clusters.md` and choose the cluster: `ai` runs go to Practical AI workflows
   for developers; `web-development` and `design` runs go to whichever of the other two has the
   more useful gap. If the cluster has no pillar, this article is its pillar. Otherwise pick one
   specific query from its gaps or a close variant.
5. Scan existing `src/content/blog/` (titles, categories, tags, dates, `primaryKeyword`) — no
   near-duplicates and no keyword cannibalization, including today’s other run.
6. Collect 6–10 candidates **in that cluster**: low-competition, high-intent developer queries
   with worldwide English demand (People also ask, related searches, framework docs and
   changelogs). Avoid country-specific angles. Trending items are fine only when they lead to a
   durable how-to angle.
7. Choose **one** that:
   - Matches the assigned category and the chosen cluster
   - Has clear search interest
   - Is an evergreen how-to guide, comparison or troubleshooting post (prefer these over news)
   - Stays useful after the news cycle
   - Can link to 3–4 related Quillyst web-development and design posts, plus the category page
   - Prefer buying-intent angles (tools, hosting, courses) when a real product fit exists
8. Keep a runner-up. Never pick: tragedies/crime victims, elections/war, celebrity gossip, adult/gambling/weapons, get-rich-quick/crypto hype/stock picks, weak medical claims, unverifiable topics.

## Output

Hand off: `{ run, category, cluster, isPillar, topic, primaryKeyword, whyItCanRank, runnerUp }`.
