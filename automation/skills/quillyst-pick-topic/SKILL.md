---
name: quillyst-pick-topic
description: >-
  Picks one trending Quillyst topic in the assigned category with real
  search demand and ranking potential. Use at the start of each morning or
  evening daily publish run, before research or writing.
---

# Quillyst pick topic

## Goal

One topic that can rank (search demand + durable angle) and can earn (buying intent when category allows).

## Steps

1. `pnpm install --frozen-lockfile` if needed. On `main`: `git pull --ff-only`.
2. Today’s date = Asia/Kolkata `YYYY-MM-DD`. Run = **morning** if UTC hour &lt; 06, else **evening**.
3. Category: `pnpm next:category` (must write in that category). Only if nothing workable: `pnpm next:category --skip <id>`.
4. Scan existing `src/content/blog/` (titles, categories, tags, dates) — no near-duplicates, including today’s other run.
5. Collect 6–10 trending candidates **in that category** (Google Trends RSS `geo=US|IN|GB`, category news queries). Weight morning = overnight IN/GB/US; evening = US morning then GB.
6. Choose **one** that:
   - Matches assigned category
   - Has clear search interest
   - Allows explainer / how-to / comparison / “what it means for you” (not a news copy)
   - Stays useful after the news cycle
   - Prefer buying-intent angles in web-development, design, ai, technology, productivity, business when a real product fit exists
7. Skip country-specific personal-finance topics dominated by banks, government sites and large
   finance publishers (for example UK Premium Bonds or ISA limits: Quillyst's posts ranked 50–90).
   In Finance, choose questions a small independent site can realistically win.
8. Keep a runner-up. Never pick: tragedies/crime victims, elections/war, celebrity gossip, adult/gambling/weapons, get-rich-quick/crypto hype/stock picks, weak medical claims, unverifiable topics.

## Output

Hand off: `{ run, category, topic, primaryKeyword, whyItCanRank, runnerUp }`.
