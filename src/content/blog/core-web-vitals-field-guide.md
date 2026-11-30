---
title: A field guide to Core Web Vitals
description: 'Measure what matters: practical fixes for LCP, INP and CLS that move the numbers in real user data.'
pubDate: 2026-10-12
author: zakariya
category: web-development
tags: [Performance]
illustration: web-vitals
coverAlt: 'Three gauges showing good field values for LCP, INP and CLS'
coverHue: 330
---

Lab scores are a useful smoke test, but Google ranks pages on **field data** — what real visitors experience on real devices. This guide covers the three Core Web Vitals and the fixes that reliably move them.

## Largest Contentful Paint (LCP)

LCP measures when the biggest element in the viewport finishes rendering. The target is under **2.5 seconds**.

### Common fixes

- Serve the hero image in a modern format at the right size.
- Never lazy-load the LCP image; give it `fetchpriority="high"` instead.
- Inline critical CSS and avoid render-blocking web fonts.

```html
<img src="/hero.avif" width="1600" height="900" fetchpriority="high" alt="..." />
```

## Interaction to Next Paint (INP)

INP measures how quickly the page responds to clicks, taps and key presses across the whole visit. Aim for under **200 milliseconds**.

### Common fixes

- Break long tasks into smaller chunks and yield to the main thread.
- Defer non-essential third-party scripts.
- Ship less JavaScript in the first place.

## Cumulative Layout Shift (CLS)

CLS measures unexpected movement of visible content. Keep it under **0.1**.

### Common fixes

- Always set `width` and `height` (or `aspect-ratio`) on images and embeds.
- Reserve space for ads, banners and late-loading widgets.
- Use `font-display: optional` or size-adjusted fallbacks to avoid font swaps.

## Measure in the field

Add a small real-user monitoring script, segment by device type, and watch the 75th percentile. That is the number that counts.
