---
name: quillyst-quality-gates
description: >-
  Runs Quillyst automated editorial and build checks on a new article until
  they pass. Use after seo-check and before publish in the daily pipeline.
---

# Quillyst quality gates

## Goal

Nothing ships that fails editorial, TypeScript/content schema, build, or link checks.

## Steps (all required)

1. Confirm `src/assets/blog/<slug>.jpg` (or `.webp`) exists and frontmatter `cover` points at it (no `illustration`-only new posts).
2. `pnpm check:articles <path-to-new-md>` — fix every ERROR; fix warnings when reasonable.
3. Human/agent re-read: every claim sourced; no vague filler; opening answers the question; title accurate; cover looks on-topic.
4. `pnpm format`
5. `pnpm check` and `pnpm build` — both must succeed.
6. `pnpm check:links <path-to-new-md>` — fix/remove BROKEN links; for 403, confirm with WebFetch.

## Failure policy

- After **two** fix rounds still failing → delete the draft and try runner-up topic once (back to pick/research/write).
- If runner-up also fails → publish nothing this run; still log via `quillyst-publish`.
- Never push a failing build.

## Pass

Hand file path to `quillyst-publish`.
