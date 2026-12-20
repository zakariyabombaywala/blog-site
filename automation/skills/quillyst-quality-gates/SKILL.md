---
name: quillyst-quality-gates
description: >-
  Runs Quillyst automated editorial and build checks, plus the independent
  editor review, on a new article until they pass. Use after seo-check and
  before publish in the daily pipeline.
---

# Quillyst quality gates

## Goal

Nothing ships that fails editorial, TypeScript/content schema, build, or link checks, or that an
independent editor would not sign off.

## Steps (all required)

1. Confirm `src/assets/blog/<slug>.jpg` (or `.webp`) exists and frontmatter `cover` points at it (no `illustration`-only new posts).
2. `pnpm check:articles <path-to-new-md>` — fix every ERROR; fix warnings when reasonable.
3. **Independent editor review:** load **`quillyst-editor-review`** and run it as a separate
   reviewer (a subagent that did not write the draft). It checks facts and dates against the
   cited sources, that code runs, no thin or filler sections, natural keyword use, scope and
   title length. On FAIL, fix every BLOCKER and MAJOR finding, re-run step 2, and start a new
   reviewer; each review-and-fix counts as one fix round below. Also confirm the cover looks
   on-topic.
4. `pnpm format`
5. `pnpm check` and `pnpm build` — both must succeed.
6. `pnpm check:links <path-to-new-md>` — fix/remove BROKEN links; for 403, confirm with WebFetch.

## Failure policy

- A failed editor review counts as a failing check: fix rounds for it share the same limit.
- After **two** fix rounds still failing → delete the draft and try runner-up topic once (back to pick/research/write).
- If runner-up also fails → publish nothing this run; still log via `quillyst-publish`.
- Never push a failing build.

## Pass

Hand file path, the editor verdict (for the log note) and `queueId` to `quillyst-publish`.
