---
name: quillyst-article-visuals
description: >-
  Adds one to three useful visuals inside a Quillyst article: an original SVG
  infographic or diagram, or a rights-safe photo where a photo explains
  something. Use after quillyst-cover-image for new posts, and from
  quillyst-rank-refresh for existing posts. Not for the cover.
---

# Quillyst article visuals

## Goal

Help the reader understand something faster than the text alone does. If a graphic only decorates,
leave it out and find a better one. New posts need at least 1 visual inside the body, and at most 3.

## Pick the right visual

| The section explains        | Draw                                      |
| --------------------------- | ----------------------------------------- |
| A choice between options    | A decision flow with 2 to 4 questions     |
| A process or request path   | Numbered steps or a timeline              |
| A formula, range or scaling | A small labelled chart                    |
| Limits or thresholds        | Bands with the exact values               |
| Structure or layout         | Labelled boxes showing nesting or regions |

Do not redraw a table that already works, repeat one layout in every post, or put code in an image.
Use a photo (Unsplash or Pexels, downloaded, never hotlinked) only when it shows something the text
describes. Never use a generated picture as a screenshot, and never invent a screenshot, a benchmark
or a chart of made-up data.

## Accuracy

Every number, label and claim in the graphic must also appear in the article text with its source.
For charts, calculate the coordinates from the data. If a shape is not to scale, say so in it.

## SVG rules

- Save as `src/assets/blog/<slug>-<what-it-shows>.svg`. Draw it yourself; never copy another
  site's graphic.
- `viewBox="0 0 600 <height>"`, height up to 760, with matching `width` and `height`. Articles are
  read on phones, where 600 units shrink to about 340 pixels, so **no text smaller than 20** and
  short labels. Set `font-size` as an attribute on each `<text>`; SVG text does not wrap.
- The page cannot pass its fonts, colours or dark mode into the file, so set
  `font-family="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"` and draw a rounded
  background: fill `#f8f9fc`, stroke `#dcdfe8`.
- Palette: text `#1b1f2e`, secondary text `#565d70`, accent `#5b4bdb`, accent fill `#e9e6fc`, good
  `#d5f0df`, caution `#fdebc4`, bad `#fad9d6`. Never rely on colour alone: label it too.
- Start with a short heading inside the graphic. No scripts, external files or em dashes.

## Place it

Put it on its own line, directly after the paragraph it explains, never as the first thing in the
article:

```md
![What the graphic shows, including its main point](../../assets/blog/<slug>-<what-it-shows>.svg)
```

The alt text (40 to 220 characters) states the takeaway, not "infographic of". The article must
still make sense without the image.

## Check it

1. `pnpm visual:preview <file.svg>` writes a phone-width and a full-width PNG and prints their paths.
   Open both with the Read tool. Fix any overlapping, clipped or tiny text, and lines that miss
   their target. Repeat until both are clean.
2. Delete nothing and commit no previews: they are written outside the repository.
3. `pnpm check:articles <post.md>` checks the file, alt text and font sizes.
