---
name: quillyst-seo-check
description: >-
  Audits a Quillyst draft against the shared Google SEO checklist before
  quality gates and again before publish. Use after writing (and after
  monetize edits) on every article in the daily publish pipeline.
---

# Quillyst SEO check

## When

After `quillyst-write-post` and `quillyst-monetize`. Run again if the article changes before push.

## Steps

1. Read and follow **`quillyst-seo-checklist`** in full against the draft file. Confirm the draft delivers the `quillyst-rank-plan` brief: every outline H2 covered (including the gap sections), the 40–60 word snippet answer present, FAQ from People also ask, and `primaryKeyword` set.
2. Confirm a unique realistic `cover` photo exists (from `quillyst-cover-image`); fail if only `illustration` is set.
3. Read the draft frontmatter + body. Tick every must-pass item mentally; fix failures in the file.
4. Verify vs live inventory:
   - List existing `src/content/blog/*.md` titles/`metaTitle` — reject near-duplicates.
   - Confirm each internal link path exists (or will exist after this post’s category has posts).
5. Keyword check: primary keyword appears in `metaTitle`, slug (when natural), one H2 or early body — not stuffed.
6. Output a short pass/fail:
   - **PASS** → hand off to `quillyst-quality-gates`
   - **FAIL** → list concrete fixes, edit the file, re-check until PASS

## Do not

- Skip this skill because “the checker will catch it” (SEO intent and uniqueness need human/agent judgment)
- Change site-wide SEO components unless the user asked
