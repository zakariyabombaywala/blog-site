---
title: View transitions without a framework
description: Native page transitions are here. A walkthrough of the API and how Astro makes it a one-liner.
pubDate: 2026-09-15
author: zakariya
category: web-development
tags: [Astro, Animation]
illustration: view-transitions
coverAlt: 'A thumbnail on a list page morphing into the hero image of a detail page'
coverHue: 230
---

Smooth transitions between pages used to be the exclusive territory of single-page apps. The **View Transitions API** brings them to plain multi-page sites, and Astro wraps it in a single component.

## Turning it on

Add the client router to your document head:

```astro
---
import { ClientRouter } from 'astro:transitions';
---

<head>
  <ClientRouter />
</head>
```

Navigation now cross-fades by default, and the browser keeps scroll position and focus behaviour sensible.

## Shared elements

Give the same element a matching `transition:name` on two pages, and the browser morphs one into the other — a card's image growing into an article's hero, for example.

```astro
<img src={cover} transition:name={`cover-${slug}`} alt="" />
```

Names must be unique on each page, so derive them from something stable like the post slug.

## Things to watch for

### Scripts run once

Module scripts don't re-run after a client-side navigation. Re-initialise per-page behaviour by listening for the `astro:page-load` event, or use event delegation on `document`.

### Respect reduced motion

Some readers find motion uncomfortable. Honour `prefers-reduced-motion` by shortening or disabling animations.

## Worth it?

For content sites, yes. The cost is a few kilobytes, and the result feels noticeably more polished — without giving up the simplicity of real pages.
