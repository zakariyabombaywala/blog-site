---
title: 'CSS Scroll-Driven Animations Are Now in Every Major Browser: How to Use Them Safely'
description: 'Firefox 159 completed browser support for scroll-linked CSS animations. Here is how scroll() and view() work, what you can replace in JavaScript, and where they still fall short.'
metaTitle: 'CSS Scroll-Driven Animations: scroll() and view()'
metaDescription: 'Use animation-timeline, scroll(), view() and animation-range to build a progress bar and reveal effects in CSS, with reduced-motion checks.'
pubDate: 2026-12-05
updatedDate: 2026-12-25
category: web-development
tags: [CSS, Animation, Accessibility, Browser Support]
coverAlt: 'Web development illustration of a scrolling page with a progress bar, for an article on CSS scroll-driven animations'
coverHue: 100
---

You can now animate elements based on scroll position in pure CSS and expect it to work in Chrome, Edge, Safari and Firefox. Firefox 159 turned the feature on by default, and MDN now lists `animation-timeline` as Baseline 2026 ("newly available"). For reading-progress bars and reveal-on-scroll effects, that means you can usually delete a scroll listener and an IntersectionObserver.

This guide covers how the pieces fit together, two copy-ready examples, and the traps that catch people on their first try.

## Key takeaways

- Scroll-driven animations swap the clock for scroll position: progress follows the scrollbar, not time.
- Two functions do most of the work: `scroll()` (progress of a scroll container) and `view()` (progress of an element crossing the viewport).
- Declare `animation-timeline` after the `animation` shorthand, or the shorthand resets it.
- Wrap motion in a `prefers-reduced-motion` check, and use `@supports` if you still serve older browsers.
- Native CSS covers simple progress and reveal effects. Pinning and complex sequencing may still need a library.

## What changed, and why it matters now

Chrome and Edge have had scroll-driven animations since version 115, according to the [Chrome developer documentation](https://developer.chrome.com/docs/css-ui/scroll-driven-animations). MDN's Baseline status, covered below, says the feature works across the latest browsers, Safari included. Firefox was the holdout: according to the [Firefox 159 release notes on MDN](https://developer.mozilla.org/en-US/docs/Mozilla/Firefox/Releases/159), scroll-driven animations were enabled by default in the release of October 27, 2026.

That completes the set. The [MDN page for `animation-timeline`](https://developer.mozilla.org/en-US/docs/Web/CSS/animation-timeline) says the feature has worked across the latest browsers since October 2026. "Newly available" is not "widely available", though. People on older browser versions won't see your animation, so the rule for now is to build the page so it works without it.

## How scroll-driven animations work

A normal CSS animation runs against the document's clock. You set a duration, and the keyframes play over that many seconds. A scroll-driven animation keeps the same `@keyframes` but attaches them to a different timeline, so scrolling 0% of the way is the start of the animation and 100% is the end. Scroll backwards and the animation reverses.

The property that connects them is `animation-timeline`. It accepts:

- `auto`: the default document timeline (a normal time-based animation).
- `scroll()`: an anonymous timeline tracking a scroll container's progress.
- `view()`: an anonymous timeline tracking an element as it moves through its scroll container's visible area.
- A dashed name such as `--card`: a named timeline you define elsewhere.

### scroll(): progress of a container

`scroll()` takes two optional arguments: the scroller (`nearest`, `root` or `self`) and the axis (`block`, `inline`, `x` or `y`). With no arguments you get the nearest scroll container on the block axis, which is vertical scrolling in most languages. Use `scroll(root)` when you want the page itself.

### view(): progress of an element

`view()` measures where an element sits relative to the visible area of its scroller. It starts when the element begins to enter and ends when it has fully left. That makes it the right tool for "animate this as it appears" effects.

### Controlling the window with animation-range

By default a view timeline spans the whole crossing. The `animation-range` property narrows it. The Chrome documentation describes the named ranges:

| Range     | Meaning                                                            |
| --------- | ------------------------------------------------------------------ |
| `cover`   | The full crossing, from first pixel in to last pixel out           |
| `contain` | While the element is fully inside (or fully covering) the scroller |
| `entry`   | While the element is entering                                      |
| `exit`    | While the element is leaving                                       |

Chrome's documentation also lists `entry-crossing` and `exit-crossing`, which cover the stretch where the element crosses the viewport edge, and notes that `entry 0% entry 100%` can be written as just `entry`. Ranges are measured on the element's untransformed box, so a `translate` or `scale` in your keyframes does not move them.

You can combine ranges, for example `animation-range: entry 0% entry 60%` to finish the effect before the element is halfway in.

![The four main animation-range values on a view() timeline: cover spans the whole crossing, entry, contain and exit split it into three stages](../../assets/blog/css-scroll-driven-animations-baseline-view-ranges.svg)

## Example 1: a reading-progress bar

This is the classic case that used to need a scroll listener.

```css
.progress {
  position: fixed;
  inset: 0 0 auto 0;
  height: 4px;
  background: currentColor;
  transform-origin: left;
  transform: scaleX(0);
}

@supports (animation-timeline: scroll()) {
  @media (prefers-reduced-motion: no-preference) {
    .progress {
      animation: grow 1ms linear both;
      animation-timeline: scroll(root);
    }
  }
}

@keyframes grow {
  to {
    transform: scaleX(1);
  }
}
```

A few details matter here:

- The bar animates `transform: scaleX()`, not `width`. The Chrome documentation's own progress-bar example does this to keep the animation composited and avoid layout work on every frame.
- `animation-timeline` comes after the `animation` shorthand. MDN states that the shorthand resets `animation-timeline` to `auto`, so the order is not optional.
- The duration is `1ms`. On a scroll timeline the duration doesn't set the speed, since scroll position does. MDN's examples use `1ms` and Chrome's documentation uses `animation-duration: auto` for its progress bar. Either works; pick one and keep it consistent.
- The base style (`scaleX(0)`) is a sensible resting state, so browsers without support show an empty, invisible bar rather than a broken one.

## Example 2: reveal on scroll

Here each card fades in and slides up as it enters the viewport:

```css
.card {
  opacity: 1;
}

@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .card {
      animation: reveal 1ms linear both;
      animation-timeline: view();
      animation-range: entry 0% entry 60%;
    }
  }
}

@keyframes reveal {
  from {
    opacity: 0;
    translate: 0 2rem;
  }
}
```

Because the default state is fully visible and the hidden state lives inside the keyframes, the content never gets stuck invisible if the feature is missing. That is the single most important habit with this feature: **never hide content in the base style and rely on the animation to reveal it.**

## Named timelines and non-ancestor scrollers

`scroll()` and `view()` are anonymous timelines, which is fine when the animated element sits inside the scroller or is the element you are tracking. When you need to reuse a timeline, or animate one element from another element's scrolling, give the timeline a name with `scroll-timeline-name` or `view-timeline-name` and refer to it in `animation-timeline`.

By default, MDN says, a named timeline can only drive a direct descendant of the element that declares it. To drive an element elsewhere in the page, widen the timeline's reach with `timeline-scope` on a shared ancestor. This is adapted from the MDN example, where a box rotates as a separate panel scrolls:

```css
body {
  timeline-scope: --my-scroller;
}

.scroller {
  overflow: scroll;
  scroll-timeline-name: --my-scroller;
}

.box {
  animation: rotate-appear 1ms linear;
  animation-timeline: --my-scroller;
}

@keyframes rotate-appear {
  to {
    rotate: 720deg;
    translate: 100%;
  }
}
```

If a named timeline silently does nothing, a missing `timeline-scope` is the first thing to check. MDN also lists `animation-timeline: none`, which means no timeline at all, so the animation does not run.

## Where it beats JavaScript, and where it doesn't

The Chrome team's argument is that scroll handlers run into two problems: scroll events arrive asynchronously because browsers scroll on a separate process, and animations driven from the main thread are prone to jank. Declarative scroll-driven animations can run off the main thread, which is why the effect can stay smooth while your page is busy.

Native CSS is a strong fit when you need:

- progress indicators and parallax-style movement;
- reveal, fade and slide effects tied to an element entering view;
- sticky headers that shrink or change as you scroll;
- no extra JavaScript to download, parse or maintain.

A library is still worth considering for pinned sections, scrubbed timelines that coordinate many elements, or scroll-triggered effects that run once and then play on a clock. Scroll-driven animations are linked to scroll position, so "play this once when it appears" is a different job.

If you care about page speed scores, the saved JavaScript helps, but verify it. Our [Core Web Vitals field guide](/web-development/core-web-vitals-field-guide) explains how to measure interaction and layout shifts so you can confirm that a new animation hasn't made things worse.

## Accessibility: scroll motion is not neutral

Scroll-linked movement ties motion to something the user is physically controlling, and large moving objects can cause discomfort. MDN's `prefers-reduced-motion` reference notes that scaling or panning large objects can trigger discomfort in people with vestibular motion disorders, and suggests replacing motion with a gentler effect such as a fade.

Both examples above are wrapped in `prefers-reduced-motion: no-preference`, which means motion only appears for people who haven't asked to reduce it. For a softer approach, keep the opacity change and drop the `translate`. If you're building a wider component set, the [design system guide](/design/building-a-design-system-that-lasts) shows how to make that kind of rule a shared token instead of a per-page decision.

## Common mistakes

1. **Declaring `animation-timeline` before `animation`.** The shorthand resets it, and nothing happens.
2. **Animating layout properties.** Stick to `transform`, `opacity` and similar properties so the browser can keep the work off the main thread.
3. **Forgetting the scroller.** `view()` and `scroll()` look at the nearest scroll container. If an ancestor has `overflow: auto`, the timeline follows that element, not the page.
4. **Testing only in one browser.** Firefox is the newest implementation, so check it directly.
5. **Using a named timeline outside its subtree.** Without `timeline-scope`, the element that is not a descendant of the scroller never receives the timeline.
6. **Using it for essential information.** If a user must see something to complete a task, don't make it depend on a scroll animation.

## What to do next

Start with one low-risk enhancement. Add a reading-progress bar to long articles, or a subtle reveal on a marketing page, using the `@supports` and reduced-motion wrappers shown above. Open it in Chrome, Safari and Firefox, and in a browser with reduced motion switched on in the operating system.

If you already use View Transitions for page changes, the two features pair well: see [View Transitions without a framework](/web-development/view-transitions-without-a-framework) for the navigation side. And if you're rethinking your layout at the same time, the [modern CSS layout cheatsheet](/web-development/modern-css-layout-cheatsheet) covers the grid and container-query patterns that make these effects easier to build.

## FAQ

### Do scroll-driven animations work in all browsers?

They work in the latest versions of Chrome, Edge, Safari and Firefox. Firefox enabled them by default in version 159. Older browser versions ignore them, so use `@supports` and keep content visible by default.

### Do I need JavaScript for scroll-driven animations?

No. `animation-timeline`, `scroll()`, `view()` and `animation-range` are all CSS. JavaScript is only needed for logic CSS can't express, such as pinning complex sequences.

### Why isn't my scroll animation doing anything?

The usual cause is declaring `animation-timeline` before the `animation` shorthand, which resets it. Also check that the scroller is the container you expect, and that a named timeline reaches the animated element (see `timeline-scope` above).
