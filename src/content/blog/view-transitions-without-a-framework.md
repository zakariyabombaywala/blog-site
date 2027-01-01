---
title: View Transitions Without a Framework
description: 'How the View Transitions API animates page changes on plain multi-page sites, when to use the CSS-only version or Astro, and the details to get right.'
metaTitle: 'View Transitions API Without a Framework'
metaDescription: "Animate page changes on a plain multi-page site with one CSS rule, morph shared elements, or use Astro's ClientRouter. Includes reduced-motion handling."
pubDate: 2026-09-15
updatedDate: 2026-11-30
author: zakariya
category: web-development
tags: [Astro, Animation, CSS]
illustration: view-transitions
coverAlt: 'A thumbnail on a list page morphing into the hero image of a detail page'
coverHue: 230
---

Smooth transitions between pages used to be the exclusive territory of single-page apps. To animate from one screen to the next, you had to take over routing with JavaScript. The View Transitions API changes that: the browser itself snapshots the old page, renders the new one and animates between them, and it works on ordinary multi-page sites.

This guide explains how the API works, the two ways to use it on a content site (pure CSS, or Astro's router), and the details that separate a polished result from a distracting one.

## Key Takeaways

- The browser captures before and after snapshots and cross-fades them by default. You customise the animation with CSS pseudo-elements.
- On multi-page sites, a single CSS rule enables transitions between same-origin pages in supporting browsers. Other browsers simply navigate normally.
- Give matching elements the same `view-transition-name` to morph them between pages, such as a thumbnail growing into a hero image.
- Always respect `prefers-reduced-motion`, and keep transitions short.

## How the API Works

When a transition starts, the browser takes a snapshot of the current state, updates the page, then takes a snapshot of the new state. It builds a tree of pseudo-elements from the two snapshots and animates them with ordinary CSS animations. The [MDN overview of the View Transition API](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API) and the [CSS specification](https://www.w3.org/TR/css-view-transitions-1/) describe the model in full.

![Four steps of a view transition: snapshot the old page, update it, snapshot the new state, then animate with CSS](../../assets/blog/view-transitions-without-a-framework-four-steps.svg)

The pseudo-elements you'll style most are:

- `::view-transition-old(root)`: the snapshot of the outgoing page.
- `::view-transition-new(root)`: the live view of the incoming page.
- `::view-transition-group(name)`: the box that moves and resizes a named element between its old and new positions.

There are two flavours. **Same-document** transitions animate a change within one page; you trigger them with `document.startViewTransition()` around a DOM update. **Cross-document** transitions animate a normal navigation from one page to another, which is what most content sites want.

## Option 1: Cross-Document Transitions with CSS Only

For same-origin navigations, a single at-rule on both pages opts in. Chrome's guide to [cross-document view transitions](https://developer.chrome.com/docs/web-platform/view-transitions/cross-document) covers the details.

```css
@view-transition {
  navigation: auto;
}
```

That's enough for a cross-fade between every page on the site. Browsers that don't support cross-document transitions ignore the rule and navigate as usual, so it's a safe progressive enhancement. Chromium-based browsers and Safari support it; check MDN's compatibility table for the current state in other browsers.

### Custom Animations

Override the default cross-fade by targeting the pseudo-elements:

```css
@keyframes slide-out {
  to {
    transform: translateX(-30px);
    opacity: 0;
  }
}

@keyframes slide-in {
  from {
    transform: translateX(30px);
    opacity: 0;
  }
}

::view-transition-old(root) {
  animation: 180ms ease-in both slide-out;
}

::view-transition-new(root) {
  animation: 240ms ease-out both slide-in;
}
```

Keep durations short. Around 150 to 300 ms feels responsive; longer transitions start to feel like waiting.

## Shared Elements: Morphing Between Pages

The most striking effect is a shared element. Give an element on the old page and an element on the new page the same `view-transition-name`, and the browser animates its position and size from one to the other. A card's image can grow into the article's hero image, for example.

```css
/* On the list page */
.card-image {
  view-transition-name: var(--vt-name);
}

/* On the article page */
.hero-image {
  view-transition-name: var(--vt-name);
}
```

Set the variable per item in your HTML, for example `style="--vt-name: cover-astro-islands"`. Names must be unique within a page: if two visible elements share a name, the transition is skipped. Deriving names from something stable such as the post slug avoids collisions.

## Option 2: Astro's ClientRouter

Astro's [view transitions guide](https://docs.astro.build/en/guides/view-transitions/) offers a second route: a small client-side router that intercepts navigation, fetches the next page and swaps it in using the same browser API.

```astro
---
import { ClientRouter } from 'astro:transitions';
---

<head>
  <ClientRouter />
</head>
```

In templates, `transition:name` sets a shared element's name, `transition:animate` picks a built-in animation such as `fade` or `slide`, and `transition:persist` keeps an element, such as a playing video, alive across navigations. If you want that video to look different while it plays, the [CSS `:playing` pseudo-class](/web-development/css-playing-pseudo-class-media-states) does it without event listeners.

```astro
<img src={cover} alt="" transition:name={`cover-${slug}`} />
```

### Which Option to Choose

|                                   | CSS `@view-transition`            | Astro `ClientRouter`                                |
| --------------------------------- | --------------------------------- | --------------------------------------------------- |
| JavaScript needed                 | None                              | A small router script                               |
| Browsers without support          | Normal navigation                 | Fallback animation or a plain swap                  |
| Keep elements alive between pages | No                                | Yes, with `transition:persist`                      |
| Script behaviour                  | Unchanged; every page loads fresh | Scripts don't re-run automatically after navigation |

If you only want cross-fades and shared elements, the CSS-only version is simpler and adds nothing to your JavaScript. Choose the router when you need persistent elements, such as an audio player that keeps playing, or consistent animations in browsers without native support.

## Things to Get Right

### Scripts with a Client-Side Router

With the ClientRouter, navigating no longer reloads the page, so module scripts that ran once on the first page don't run again. Re-initialise per-page behaviour by listening for the `astro:page-load` event, or attach listeners to `document` with event delegation so they keep working for swapped-in content. This catches almost everyone the first time.

### Respect Reduced Motion

Some people get dizzy or nauseous from motion on screen. The [`prefers-reduced-motion` media query](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion) tells you when a reader has asked for less of it. Turn off movement and keep at most a quick fade:

```css
@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*),
  ::view-transition-old(*),
  ::view-transition-new(*) {
    animation: none !important;
  }
}
```

### Keep Performance in Mind

The browser waits for the new page to be ready to render before animating, so a slow page makes the transition feel slow too. Transitions don't fix a sluggish site; they make a fast one feel polished. Our [Core Web Vitals guide](/web-development/core-web-vitals-field-guide) covers getting the underlying page fast first. Light pages with little JavaScript, such as those built with [Astro islands](/web-development/astro-islands-in-practice), make the best foundation.

### Don't Animate Everything

Use shared elements for the one or two things a reader is following, such as the item they clicked. If every element on the page moves at once, the effect turns into noise.

## Debugging Transitions

Transitions happen fast, which makes problems hard to see. A few techniques help:

- **Slow them down.** The Animations panel in Chrome DevTools can play animations at 10% speed or pause them, which makes it easy to inspect each pseudo-element while the transition runs.
- **Watch the console.** When two visible elements share a `view-transition-name`, the browser skips the transition and logs an error naming the duplicate.
- **Opt elements out.** Set `view-transition-name: none` on an element that shouldn't be captured separately, such as a sticky header you want to stay still.
- **Check stacking.** Named elements are lifted into the transition layer and drawn above the rest of the page, so overlapping parts can briefly appear in front of headers or menus. Naming the header too usually fixes it.

## A Rollout Plan

1. Add `@view-transition { navigation: auto; }` to your global stylesheet and check the default cross-fade on a few page types.
2. Add the reduced-motion rule before shipping anything else.
3. Pick one meaningful shared element, usually the image a reader clicked, and give it matching names on both pages.
4. Adjust timing and easing; aim for well under 300 ms.
5. Only move to a client-side router if you need persistent elements or support in more browsers.

## FAQ

### Do View Transitions Hurt SEO?

No. With the CSS-only approach, pages load exactly as before and search engines see normal HTML. Astro's router also serves complete HTML for every URL, so crawlers aren't affected.

### What Happens in Browsers Without Support?

With the CSS approach, navigation works as usual, just without animation. Astro's router can show a simulated animation or swap pages instantly, depending on its fallback setting.

### Can I Use View Transitions in a Single-Page App Too?

Yes. Same-document transitions with `document.startViewTransition()` work in any framework. Chrome's [view transitions documentation](https://developer.chrome.com/docs/web-platform/view-transitions) includes examples for both kinds.
