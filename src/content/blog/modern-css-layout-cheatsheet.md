---
title: A Modern CSS Layout Cheatsheet for 2026
description: 'Container queries, subgrid, :has() and the smaller layout features that now work in every major browser, with copy-ready examples and when to use each.'
metaTitle: Modern CSS Layout Cheatsheet for Web Developers
metaDescription: 'Keep essential CSS layout techniques within reach. Explore practical examples of Grid, Flexbox and responsive design to solve layout problems faster.'
pubDate: 2026-11-02
updatedDate: 2026-11-30
author: zakariya
category: web-development
tags: [CSS, Layout, Responsive Design]
illustration: css-layout
coverAlt: 'A card grid inside a query container, with shared subgrid rows and the CSS that builds it'
coverHue: 190
---

CSS layout has quietly become excellent. Features that needed JavaScript or fragile hacks a few years ago now work in every evergreen browser, and most of them reached that point between 2022 and 2024. This cheatsheet covers the ones worth knowing by heart, with examples you can paste into a project today and notes on when each one is the right tool.

A quick way to check whether a feature is safe to use is the [Baseline](https://web.dev/baseline) label that MDN and web.dev show on feature pages. "Widely available" means a feature has worked across the major browsers for at least 30 months.

## Container Queries: Style by the Space You're Given

Media queries ask about the viewport. [Container queries](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries) ask about the component's own box, which is what matters when the same card can sit in a narrow sidebar or a wide grid. Size container queries have worked in Chrome, Safari and Firefox since early 2023.

```css
.card-slot {
  container-type: inline-size;
}

@container (min-width: 28rem) {
  .card {
    display: grid;
    grid-template-columns: 12rem 1fr;
    gap: 1.5rem;
  }
}
```

Two details catch people out. First, the container is the element with `container-type`, not the element you style, so wrap components in a slot element. Second, `inline-size` containment means the container can no longer size itself from its children's width, which is usually fine for cards but can collapse inline elements.

Container query units are the bonus. `cqi` is 1% of the container's inline size, so `font-size: clamp(1rem, 4cqi, 1.5rem)` scales a card's title with the card, not the window.

**Use it when** a component appears in more than one layout context. Keep media queries for page-level decisions such as when the navigation collapses.

## Subgrid: Line Up Nested Content

Cards in a row rarely have equal amounts of text, so titles, excerpts and buttons end up at different heights. [Subgrid](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout/Subgrid) lets a nested element reuse its parent's grid tracks, so every card's parts align across the row without fixed heights. Firefox has supported it since 2019, Safari since version 16 and Chrome since version 117 in 2023.

```css
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
  gap: 1.5rem;
}

.card {
  display: grid;
  grid-row: span 3; /* image, body, footer */
  grid-template-rows: subgrid;
}
```

Each card spans three rows of the outer grid, then adopts those rows. If one card's title wraps to three lines, every card in that row gets a taller title row, and the footers stay aligned.

![Three cards each span three rows of the outer grid with subgrid, so their image, body and footer rows line up across the row](../../assets/blog/modern-css-layout-cheatsheet-subgrid-rows.svg)

**Use it when** sibling components need their internal parts to line up. It also works for columns, which makes form labels and inputs align across nested fieldsets.

## :has(): The Parent Selector

For decades CSS could only style downwards. [`:has()`](https://developer.mozilla.org/en-US/docs/Web/CSS/:has) lets an element react to what it contains, and in December 2023 Firefox completed support across the major browsers.

```css
/* A card with an image gets a different layout */
.card:has(img) {
  grid-template-rows: auto 1fr;
}

/* Highlight a field when its input is invalid after the user edits it */
.field:has(input:user-invalid) {
  --field-border: var(--color-danger);
}

/* Stop the page scrolling while a modal dialog is open */
body:has(dialog[open]) {
  overflow: hidden;
}
```

The last example replaces a common snippet of JavaScript that toggled a class on `<body>`. `:has()` can also look at siblings, as in `h2:has(+ p)` for a heading directly followed by a paragraph.

**Use it when** a parent's style depends on its children or state. Keep selectors specific; a broad `:has()` on `body` that changes often can make style recalculation more expensive on large pages.

## The Smaller Features that Remove the Most Hacks

These don't get headlines, but they delete a lot of old code.

| Feature              | Replaces                                               | Example                      |
| -------------------- | ------------------------------------------------------ | ---------------------------- |
| `aspect-ratio`       | Padding-top percentage hacks for video and image boxes | `aspect-ratio: 16 / 9;`      |
| `gap` in flexbox     | Negative margins on flex containers                    | `display: flex; gap: 1rem;`  |
| Logical properties   | Separate left/right rules for right-to-left languages  | `margin-inline: auto;`       |
| `text-wrap: balance` | Manual line breaks in headings                         | `h1 { text-wrap: balance; }` |
| `text-wrap: pretty`  | Single short words stranded on the last line           | `p { text-wrap: pretty; }`   |
| `inset`              | Four separate `top`/`right`/`bottom`/`left` lines      | `inset: 0;`                  |

[Logical properties](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_logical_properties_and_values) are worth adopting even on English-only sites. `padding-inline` and `margin-block` say what you mean, and the layout flips correctly if the site ever adds Arabic or Hebrew.

[`text-wrap`](https://developer.mozilla.org/en-US/docs/Web/CSS/text-wrap) needs a note. `balance` evens out the line lengths of short blocks such as headings, and browsers limit how many lines it considers, so don't apply it to long paragraphs. `pretty` targets orphaned last words in body text. Both are progressive enhancements: browsers that don't support them simply wrap text normally. Our guide to [text-wrap balance vs pretty](/design/css-text-wrap-balance-pretty) covers the line limits and where each value belongs.

Floating UI has its own native route now too: the `popover` attribute covers dropdowns without a positioning library, and our guide to a [popover API dropdown menu](/design/popover-api-accessible-menu) shows how to keep one accessible.

## Putting It Together: A Card that Adapts Anywhere

Here is a component that uses most of this cheatsheet at once.

```css
.card-slot {
  container-type: inline-size;
}

.card {
  display: grid;
  grid-template-rows: subgrid;
  grid-row: span 3;
  gap: 0.75rem;
  padding-inline: 1.25rem;
}

.card img {
  aspect-ratio: 16 / 10;
  inline-size: 100%;
  object-fit: cover;
}

.card h3 {
  text-wrap: balance;
}

@container (min-width: 36rem) {
  .card:has(img) {
    grid-template-columns: 14rem 1fr;
  }
}
```

The card aligns with its neighbours, switches to a side-by-side layout when its slot is wide enough, and only does so when it actually has an image. None of it needs JavaScript, which also keeps pages light, as covered in our guide to [Astro islands](/web-development/astro-islands-in-practice).

## Mistakes that Cost the Most Time

**Querying the element you're styling.** An element can't be both the container and the thing its own container query styles. If `@container` rules seem to do nothing, check that `container-type` sits on a parent or wrapper, not on the card itself.

**Forgetting that subgrid needs a span.** A child only gets rows to adopt if it spans them. Without `grid-row: span 3` (or however many parts the card has), `grid-template-rows: subgrid` has a single track to work with and nothing lines up.

**Using `:has()` where a class would do.** `:has()` is perfect for state the browser already knows, such as an open dialog or an invalid input. For state your own code controls, a data attribute is just as readable and keeps selectors cheap.

**Mixing physical and logical properties.** If a component sets `margin-left` in one rule and `margin-inline-start` in another, the result depends on writing direction and source order. Pick logical properties for new code and convert old rules when you touch them.

**Shipping a fallback nobody needs.** Old layout hacks often survive long after the features that replace them reach every browser. Before keeping a fallback, check the feature's Baseline status; if it has been widely available for years, the fallback is probably dead weight.

## What to Reach for First

- **A component looks wrong in some places but not others:** container queries.
- **Content in neighbouring cards doesn't line up:** subgrid.
- **You're toggling classes with JavaScript to reflect state:** try `:has()`.
- **You're maintaining a spacing or radius scale by hand:** move it into design tokens, as described in [building a design system that lasts](/design/building-a-design-system-that-lasts).
- **Headings break awkwardly:** `text-wrap: balance`, and see [typography for the web](/design/typography-for-the-web) for line length and rhythm.
- **Text sizes jump at every breakpoint:** make them fluid with `clamp()`, using the formula in [CSS clamp font size: a fluid formula you can reuse](/design/fluid-typography-css-clamp).
- **You're reaching for Sass only to nest rules:** native nesting may be enough, and [CSS nesting vs Sass](/web-development/css-nesting-vs-sass) shows what carries over and what doesn't.

Most layouts in 2026 need no layout JavaScript at all. When you find yourself writing some, it's worth checking whether one of these features has already solved the problem.

## FAQ

### Do Container Queries Replace Media Queries?

No. They answer different questions. Media queries are still the right tool for page-level layout, user preferences such as `prefers-reduced-motion`, and print styles. Container queries handle how a component responds to the space it's placed in.

### Is Subgrid Safe to Use Without a Fallback?

For most audiences, yes. It has worked in Chrome, Safari and Firefox since 2023. Browsers without support treat `subgrid` as an invalid value and fall back to a normal grid, so cards still render, just without cross-card alignment.

### Does `:has()` Slow Pages Down?

In normal use, no. Browser engines optimise it heavily. Problems appear only with very broad selectors that browsers must re-check on every change in a large document, so scope `:has()` to components rather than the whole page where you can.
