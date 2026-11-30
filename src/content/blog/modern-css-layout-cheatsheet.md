---
title: A modern CSS layout cheatsheet for 2026
description: Container queries, subgrid and :has() — the layout features you can finally use everywhere.
pubDate: 2026-11-02
author: zakariya
category: web-development
tags: [CSS]
illustration: css-layout
coverAlt: 'A card grid inside a query container, with shared subgrid rows and the CSS that builds it'
coverHue: 190
---

CSS layout has quietly become excellent. Features that needed JavaScript or fragile hacks a few years ago are now baseline in every evergreen browser. Here is the short list worth memorising.

## Container queries

Media queries ask about the _viewport_. Container queries ask about the _component's own space_, which is what you actually care about when a card can live in a sidebar or a full-width grid.

```css
.card-wrapper {
  container-type: inline-size;
}

@container (min-width: 28rem) {
  .card {
    grid-template-columns: 12rem 1fr;
  }
}
```

## Subgrid

Subgrid lets nested elements align to the parent grid's tracks. Card titles, excerpts and footers finally line up across a row without fixed heights.

```css
.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
}

.card {
  display: grid;
  grid-row: span 3;
  grid-template-rows: subgrid;
}
```

## The :has() selector

`:has()` is the long-awaited parent selector. Style a form field's wrapper when the input is invalid, or change a card's layout when it contains an image:

```css
.card:has(img) {
  grid-template-rows: auto 1fr;
}

.field:has(input:user-invalid) {
  --field-border: var(--color-danger);
}
```

## Honourable mentions

- `aspect-ratio` for media boxes without padding hacks.
- `gap` on flexbox, at last.
- Logical properties like `margin-inline` for writing-mode-aware spacing.
- `text-wrap: balance` for headlines that don't leave a lonely last word.

Put these together and most layouts need no layout JavaScript at all.
