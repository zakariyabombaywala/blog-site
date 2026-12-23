---
name: quillyst-cover-image
description: >-
  Adds a unique realistic photo cover for a Quillyst article. Use after
  write-post (slug known) and before monetize. Never reuse SVG topic
  illustrations or another post’s photo for new articles.
---

# Quillyst cover image

## Problem this solves

Topic illustrations (`illustration:`) repeat across posts. New articles must use a **realistic photo** cover that is **unique to that article**.

## Goal

Save one photo at `src/assets/blog/<slug>.<ext>` and set frontmatter `cover` + `coverAlt`. Omit `illustration` and `coverHue` on new posts when a photo cover is set.

## Rules

1. **Required for every new post** — do not publish with only `illustration` / gradient.
2. **Realistic** — real-world photo or photorealistic scene matching the topic (desk, travel, device, paperwork, nature, etc.). Not abstract SVG, not cartoon UI chrome, not the built-in CoverIllustration set.
3. **Unique** — never reuse a file already in `src/assets/blog/`. Never copy another post’s `cover` path. One image per slug.
4. **Rights** — only use images you may redistribute:
   - Preferred: Unsplash or Pexels (free license); keep photographer credit in the commit message or a one-line HTML comment above frontmatter is optional, not required on-page
   - Or generate a photorealistic cover with an image tool if available, then save the file locally
   - Never hotlink a remote URL in frontmatter — Astro needs a local `cover` image import path
5. **Format** — JPEG or WebP, landscape ~1600×900 or similar 16:9 / 21:9. Target file under ~400KB when possible (compress with sharp/`pnpm` tooling if available; otherwise download a reasonably sized asset).
6. **Filename** — `src/assets/blog/<slug>.jpg` (or `.webp`). Same slug as the markdown file.
7. **Frontmatter**

```yaml
cover: ../../assets/blog/<slug>.jpg
coverAlt: 'Concrete description of what the photo shows and how it relates to the article'
```

- Remove `illustration` and `coverHue` from new posts once `cover` is set (photo wins anyway; dropping them avoids false “unique hue” noise).

8. **coverAlt** — specific to the photo (people/objects/setting + topic). Not “blog cover” or the title alone.

## Steps

1. Read the draft slug + topic + primary keyword.
2. List `src/assets/blog/` — confirm `<slug>.*` does not exist and you are not reusing another file.
3. Source a unique realistic image (search Unsplash/Pexels for the topic, or generate photorealistic).
4. Download/write to `src/assets/blog/<slug>.jpg` (create the folder if missing).
5. Patch the article frontmatter: set `cover` + `coverAlt`; delete `illustration` / `coverHue` if present.
6. Confirm the file is staged later with the article in `quillyst-publish`.

## Fail

If you cannot obtain a rights-safe unique photo → treat like a quality failure: try runner-up topic or skip the run. Do **not** fall back to a repeating illustration for new posts.

## Hand off

→ `quillyst-article-visuals`, then `quillyst-monetize` (then SEO check).
