---
title: 'Astro islands in practice: shipping less JavaScript'
description: How partial hydration changes the way you think about interactivity, with real-world patterns and trade-offs.
pubDate: 2026-11-10
author: zakariya
category: web-development
tags: [Astro, Performance]
illustration: islands
coverAlt: 'A mostly static web page with three glowing interactive islands: an image carousel, an add-to-cart button and a like counter'
coverHue: 25
---

Most pages are mostly static. A blog post, a pricing page, a docs article — the bulk of the content never changes after it reaches the browser. Yet for years we shipped entire application runtimes to render them. Astro's **islands architecture** flips that default.

## What an island is

An island is an interactive component embedded in otherwise static HTML. Astro renders everything to HTML on the server, then hydrates _only_ the components you explicitly mark:

```astro
---
import Counter from '../components/Counter.tsx';
---

<h1>Static heading — zero JS</h1>
<Counter client:visible />
```

The heading costs nothing. The counter loads its JavaScript only when it scrolls into view.

## Choosing a client directive

Each directive answers one question: _when does this component need to be interactive?_

- `client:load` — immediately. Use for above-the-fold UI people touch right away.
- `client:idle` — once the main thread is free. Good for secondary widgets.
- `client:visible` — when scrolled into view. Ideal for comments, carousels and footers.
- `client:media` — only at certain breakpoints, such as a mobile-only menu.

### Default to none

The best directive is often no directive at all. A surprising amount of "interactivity" — tabs, accordions, theme toggles — works with a few lines of vanilla script or plain HTML like `<details>`.

## Trade-offs to know

Islands don't share state automatically. When two islands need the same data, reach for a tiny store library or custom events instead of wrapping the page in one giant component.

## Takeaway

Start static, add islands deliberately, and pick the laziest directive that still feels instant. Your users' devices will thank you.
