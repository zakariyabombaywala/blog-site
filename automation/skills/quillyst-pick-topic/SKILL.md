---
name: quillyst-pick-topic
description: >-
  Picks one Quillyst topic in an in-scope web category (web development,
  design for developers, AI workflows for developers): the next ranked topic
  from automation/topic-queue.json first, with its own research only as a
  fallback. Use at the start of each daily publish run, before research or
  writing.
---

# Quillyst pick topic

## Goal

One topic that can rank (search demand + durable angle) and can earn (buying intent when category allows).
The weekly `quillyst-keyword-queue` skill has already done the keyword research; this step takes
its next topic and only researches from scratch when the queue has nothing suitable.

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
2. Today’s date = Asia/Kolkata `YYYY-MM-DD`. Run = **morning** (the only run of the day, 06:30 IST).
3. Category: `pnpm next:category`. If it assigns an out-of-scope category, run
   `pnpm next:category --skip <id>` until it gives an in-scope one, listing every skipped id in one
   comma-separated value (`--skip health,finance`). Also skip an in-scope category if nothing
   workable exists in it. Note every skip, with the reason, in the run log.
4. **Take the next queued topic first.** Run `pnpm topic:next --category <category>`. It prints
   the highest-ranked `queued` topic in `automation/topic-queue.json` for the assigned category
   (a cluster's missing pillar always comes first), or `null` when there is none. It already
   skips topics that a published post covers (same slug as the topic `id`, or same
   `primaryKeyword`). **The daily run never edits `automation/topic-queue.json`**; the weekly
   `quillyst-keyword-queue` run records used topics.
   - If it prints a topic, check it still holds: scan `src/content/blog/` (titles, slugs,
     `primaryKeyword`) for a post that covers the same query in other words. If one does, take
     the next entry from `pnpm topic:next --category <category> --all` instead.
   - Use the topic's `primaryKeyword`, `relatedKeywords`, `intent`, `angle`, `cluster`,
     `isPillar`, `pillarUrl` and `internalLinks` as the hand-off. `quillyst-rank-plan` still
     studies the live SERP and may drop it below 5; then take the next queued topic once before
     falling back.
   - **Slug = the topic `id`** (it is already a short kebab-case slug), and `primaryKeyword` = the
     topic's `primaryKeyword`, unless `quillyst-rank-plan` finds a clearly better keyword. Keep
     the slug equal to the `id` even then: that is how the queue knows the topic is published.
   - Take the runner-up from the same category's queue (`pnpm topic:next --category <category> --all`,
     second entry). If the queue has only one, use step 5 for the runner-up.
5. **Fallback: research a topic (only when step 4 gives nothing usable).** Note `queue empty` or
   `queue topic dropped: <reason>` in the run log, then:
   - Read `automation/clusters.md` and choose the cluster: `ai` runs go to Practical AI workflows
     for developers; `web-development` and `design` runs go to whichever of the other two has the
     more useful gap. If the cluster has no pillar, this article is its pillar. Otherwise pick one
     specific query from its gaps or a close variant.
   - Scan existing `src/content/blog/` (titles, categories, tags, dates, `primaryKeyword`): no
     near-duplicates and no keyword cannibalization, and no primary keyword that a `queued` topic
     in `automation/topic-queue.json` already holds.
   - Collect 6–10 candidates **in that cluster**: low-competition, high-intent developer queries
     with worldwide English demand (People also ask, related searches, framework docs and
     changelogs). Avoid country-specific angles. Trending items are fine only when they lead to a
     durable how-to angle.
   - Choose **one** that:
     - Matches the assigned category and the chosen cluster
     - Has clear search interest
     - Is an evergreen how-to guide, comparison or troubleshooting post (prefer these over news)
     - Stays useful after the news cycle
     - Can link to 3–4 related Quillyst web-development and design posts, plus the category page
     - Prefer buying-intent angles (tools, hosting, courses) when a real product fit exists
6. Keep a runner-up. Never pick: tragedies/crime victims, elections/war, celebrity gossip, adult/gambling/weapons, get-rich-quick/crypto hype/stock picks, weak medical claims, unverifiable topics.

## Output

Hand off: `{ run, category, cluster, isPillar, topic, primaryKeyword, relatedKeywords, angle, pillarUrl, internalLinks, whyItCanRank, queueId, runnerUp }`.
`queueId` is the queue topic's `id` (and the slug to use), or `null` when the topic came from the fallback research.
