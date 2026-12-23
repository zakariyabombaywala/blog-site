# Quillyst publishing skills

Focused skills for the three-times-a-week article autopilot. Add each folder’s `SKILL.md` to Claude as a **separate** skill. Do not merge them into one.

## Order (always)

1. `quillyst-daily-publish` — orchestrator (start here)
2. `quillyst-pick-topic`
3. `quillyst-research`
4. `quillyst-rank-plan` — page-one keyword choice + rank brief
5. `quillyst-write-post`
6. `quillyst-cover-image` — unique **realistic photo** (no repeating illustrations)
7. `quillyst-article-visuals` — 1 to 3 infographics or diagrams inside the article
8. `quillyst-monetize`
9. `quillyst-seo-check` (reads `quillyst-seo-checklist`)
10. `quillyst-quality-gates` (runs `quillyst-editor-review` as an independent reviewer)
11. `quillyst-publish`

`quillyst-seo-checklist` is the shared Google SEO source of truth.

Weekly (separate from the daily run):

- `quillyst-seo-agent` (Monday) measures past changes, improves metas and internal links, and refills the topic queue with `quillyst-keyword-queue` when it runs low.
- `quillyst-promo-scout` (Wednesday) finds discussions worth joining and drafts replies for the owner to post.
- `quillyst-rank-refresh` (Friday, the content agent) gives up to two existing posts a real update.

## Covers

New posts must use a local photo at `src/assets/blog/<slug>.jpg` (or `.webp`). Topic SVG illustrations are for legacy posts only — they repeat and hurt uniqueness.

## Claude setup tip

Import all skills. Scheduled agent prompt: “Follow `quillyst-daily-publish`. Load each named skill before that step.”
