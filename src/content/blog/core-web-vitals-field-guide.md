---
title: A Field Guide to Core Web Vitals
description: 'What LCP, INP and CLS measure, the thresholds Google uses, how to read real-user data, and the fixes that reliably improve each metric.'
metaTitle: Fix Core Web Vitals and Build a Faster Website
metaDescription: "Turn confusing performance metrics into actionable fixes. Learn how to measure Core Web Vitals, identify bottlenecks, and improve your website's performance."
pubDate: 2026-10-12
updatedDate: 2026-11-30
author: zakariya
category: web-development
tags: [Performance, SEO, Core Web Vitals]
illustration: web-vitals
coverAlt: 'Three gauges showing good field values for LCP, INP and CLS'
coverHue: 330
---

Core Web Vitals are Google's three measurements of how a page feels to real visitors: how fast the main content appears, how quickly the page responds to input, and how much the layout jumps around. Lab tools such as Lighthouse are useful for debugging, but the numbers that count are field data collected from actual Chrome users. This guide explains what each metric measures, where the thresholds sit, and the fixes that move the real-world numbers.

## Key Takeaways

- The three metrics are **Largest Contentful Paint (LCP)**, **Interaction to Next Paint (INP)** and **Cumulative Layout Shift (CLS)**.
- A page passes when at least 75% of visits meet the "good" threshold for all three, measured separately for mobile and desktop.
- Lab scores and field data often disagree. Fix problems you can see in the field first.
- Good vitals help, but they don't outrank relevance. They work best as a tie-breaker between pages that answer a query equally well.

## The Thresholds at a Glance

| Metric | Measures                                            | Good     | Needs improvement | Poor     |
| ------ | --------------------------------------------------- | -------- | ----------------- | -------- |
| LCP    | When the largest visible element finishes rendering | ≤ 2.5 s  | 2.5-4 s           | > 4 s    |
| INP    | How quickly the page responds to interactions       | ≤ 200 ms | 200-500 ms        | > 500 ms |
| CLS    | How much visible content shifts unexpectedly        | ≤ 0.1    | 0.1-0.25          | > 0.25   |

These come from Google's [Web Vitals overview](https://web.dev/articles/vitals). INP replaced First Input Delay as a Core Web Vital in March 2024, because FID only measured the delay before the first interaction and missed slow responses later in a visit.

![Good, needs work and poor bands for LCP, INP and CLS: good means LCP within 2.5 seconds, INP within 200 milliseconds and CLS within 0.1](../../assets/blog/core-web-vitals-field-guide-thresholds.svg)

## Field Data Versus Lab Data

Field data comes from the [Chrome User Experience Report (CrUX)](https://developer.chrome.com/docs/crux), which aggregates anonymised measurements from Chrome users who have opted in. It reports a rolling 28-day window, so a fix takes up to four weeks to show fully in the numbers. Search Console's Core Web Vitals report uses the same data, grouped by similar URLs.

Lab data comes from tools that load a page once in a controlled environment. A lab run can't measure INP properly because nobody interacts with the page, and it uses a single device and network profile. That's why a page can score well in Lighthouse and still fail in the field. Treat lab tools as a microscope for diagnosing problems, and field data as the scoreboard.

New and low-traffic sites often have no CrUX data at all. In that case, collect your own with Google's open-source [web-vitals library](https://github.com/GoogleChrome/web-vitals), which reports the same metrics from your visitors' browsers:

```js
import { onCLS, onINP, onLCP } from 'web-vitals';

function send(metric) {
  navigator.sendBeacon('/analytics', JSON.stringify(metric));
}

onLCP(send);
onINP(send);
onCLS(send);
```

## Largest Contentful Paint

[LCP](https://web.dev/articles/lcp) marks the moment the largest image or text block in the viewport finishes rendering. On most pages that's a hero image or the headline.

Google's guide to [optimising LCP](https://web.dev/articles/optimize-lcp) splits the time into four parts: time to first byte, the delay before the browser starts loading the LCP resource, the time that resource takes to download, and the delay before it renders. Finding which part is slow tells you which fix to apply.

**Fixes that work:**

- **Make the LCP image discoverable early.** Put it in the HTML as an `<img>` rather than a CSS background or something injected by JavaScript, so the browser's preload scanner finds it immediately.
- **Never lazy-load it.** `loading="lazy"` on the hero image delays the most important download on the page. Add `fetchpriority="high"` instead; the details, including the Astro `priority` prop, are in [lazy loading images without hurting LCP](/web-development/lazy-loading-images-lcp).
- **Serve the right size and format.** Responsive `srcset` sizes and AVIF or WebP files cut download time on phones.
- **Reduce server response time.** Static pages from a CDN have a head start. Slow time to first byte delays everything after it.
- **Avoid render-blocking resources.** Large stylesheets and synchronous scripts in the `<head>` hold up the first paint.

```html
<img
  src="/hero-1200.avif"
  srcset="/hero-800.avif 800w, /hero-1200.avif 1200w, /hero-1600.avif 1600w"
  sizes="100vw"
  width="1600"
  height="900"
  fetchpriority="high"
  alt="Team planning a product launch around a whiteboard"
/>
```

## Interaction to Next Paint

[INP](https://web.dev/articles/inp) observes clicks, taps and key presses throughout a visit and reports a value close to the slowest one. Each interaction has three phases: the input delay while the main thread is busy, the time your event handlers take to run, and the presentation delay before the browser paints the next frame.

**Fixes that work:**

- **Break up long tasks.** Any task that runs longer than 50 ms blocks input. Split work into chunks and give control back to the browser between them, using `scheduler.yield()` where the browser supports it and `setTimeout` as a fallback. Google's guide to [optimising INP](https://web.dev/articles/optimize-inp) covers the patterns.
- **Do the visible part first.** Update the UI the user asked for, then defer analytics calls and other non-urgent work until after the next paint.
- **Audit third-party scripts.** Tag managers, chat widgets and ad scripts often run long tasks you didn't write. Load them later, or not at all on pages that don't need them.
- **Ship less JavaScript.** The cheapest main-thread work is the work you never send. Architectures that hydrate only interactive parts, such as [Astro islands](/web-development/astro-islands-in-practice), keep INP low by default.
- **Keep the DOM reasonable.** Very large pages make every style recalculation and layout more expensive, which shows up in the presentation delay.

## Cumulative Layout Shift

[CLS](https://web.dev/articles/cls) adds up unexpected movements of visible content. Shifts that happen within half a second of a user's input don't count, because the user caused them. The score uses the largest burst of shifts during the visit, not the total for a long session.

**Fixes that work:**

- **Reserve space for media.** Always set `width` and `height` attributes, or an `aspect-ratio` in CSS, on images, videos and iframes. The browser can then hold the right space before the file arrives.
- **Reserve space for late content.** Cookie banners, ads and embeds that push content down are the most common culprits. Give their containers a minimum height, or overlay them instead of inserting them above content.
- **Tame web fonts.** A fallback font with different metrics causes text to reflow when the web font loads. Size-adjusted fallbacks or `font-display: optional` remove most of the shift; see [typography for the web](/design/typography-for-the-web) for more on fonts.
- **Animate with transforms.** Moving elements with `transform` doesn't trigger layout shifts; animating `top`, `height` or `margin` does.

Google's guide to [optimising CLS](https://web.dev/articles/optimize-cls) lists the browser tools that highlight exactly which elements moved.

## How Much Do Vitals Matter for Rankings?

Google's documentation on [Core Web Vitals in Search](https://developers.google.com/search/docs/appearance/core-web-vitals) says its ranking systems use them as part of page experience, and it also says that good scores don't guarantee a top position. Relevance and content quality come first. In practice, treat vitals as a way to avoid losing close contests and, more importantly, as a measure of whether readers stay. Slow, jumpy pages lose visitors whatever their ranking.

## A Practical Checklist

1. Open Search Console's Core Web Vitals report or the CrUX dashboard and note which metric fails, on which device type, for which group of URLs.
2. Reproduce the problem in Chrome DevTools with CPU and network throttling, using the Performance panel to find the slow phase.
3. Apply the matching fix from the lists above, starting with the template that serves the most traffic.
4. Add the web-vitals library so you get your own field data without waiting for CrUX.
5. Re-check after 28 days, when the CrUX window has fully rolled over.

If the real problem is how much JavaScript your framework ships, see how [Astro and Next.js compare for content sites](/web-development/astro-vs-nextjs-content-sites).

## FAQ

### Why Is My Lighthouse Score Green but Search Console Shows Failing URLs?

Lighthouse tests one load on one simulated device. Search Console uses 28 days of real visits, including slower phones and networks, and it includes INP, which a lab test can't measure. Trust the field data.

### Do Core Web Vitals Apply to Desktop and Mobile Separately?

Yes. CrUX and Search Console report each device type separately, and a page can pass on desktop while failing on mobile. Mobile usually fails first because of slower processors.

### How Long Until a Fix Shows Up?

Field data uses a rolling 28-day window, so improvements appear gradually and fully after about four weeks. Your own web-vitals data shows the change immediately.
