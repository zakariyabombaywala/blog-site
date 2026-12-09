# Quillyst publishing skills

Focused skills for the twice-daily article autopilot. Add each folder’s `SKILL.md` to Claude as a **separate** skill. Do not merge them into one.

## Order (always)

1. `quillyst-daily-publish` — orchestrator (start here)
2. `quillyst-pick-topic`
3. `quillyst-research`
4. `quillyst-write-post`
5. `quillyst-cover-image` — unique **realistic photo** (no repeating illustrations)
6. `quillyst-monetize`
7. `quillyst-seo-check` (reads `quillyst-seo-checklist`)
8. `quillyst-quality-gates`
9. `quillyst-publish`

`quillyst-seo-checklist` is the shared Google SEO source of truth.

## Covers

New posts must use a local photo at `src/assets/blog/<slug>.jpg` (or `.webp`). Topic SVG illustrations are for legacy posts only — they repeat and hurt uniqueness.

## Claude setup tip

Import all skills. Scheduled agent prompt: “Follow `quillyst-daily-publish`. Load each named skill before that step.”
