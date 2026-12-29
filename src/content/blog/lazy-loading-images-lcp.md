---
title: 'Lazy Loading Images Without Hurting LCP'
description: 'Why loading="lazy" on the wrong image slows your Largest Contentful Paint, which images to leave alone, and the exact Astro and HTML settings that fix it.'
metaTitle: 'Lazy Loading Images LCP Fix: Astro and HTML'
metaDescription: 'Lazy loading images LCP problems start with one wrong attribute. Learn which images to skip, how fetchpriority helps and what the Astro priority prop does.'
primaryKeyword: 'lazy loading images lcp'
pubDate: 2026-12-29
category: web-development
tags: [Core Web Vitals, LCP, Astro, Images]
cover: ../../assets/blog/lazy-loading-images-lcp.jpg
coverAlt: 'Eyeglasses in sharp focus in front of a blurred monitor showing code and editing panels, for a guide to image loading and LCP'
---

When lazy loading images hurts LCP, it's usually one image: the largest one on screen when the page loads. Leave `loading="lazy"` on everything below the fold, but never put it on the hero or any other image that is in the first viewport. If it is the LCP element, mark it `fetchpriority="high"` too.

Most of the damage comes from defaults. A theme, a CMS or a framework component applies `loading="lazy"` to every image, including the one that decides your LCP score.

## Does lazy loading images hurt LCP?

Yes, when it's applied to the LCP image. A lazy image isn't requested until the browser has laid out the page and decided the image is near the viewport, while a normal image can be found in the raw HTML much earlier. The hero's download starts late, and LCP slips by about that gap.

Below the fold the trade is the opposite. Skipping images the visitor may never scroll to saves bandwidth, and that bandwidth goes to the things that are visible.

web.dev published an [A/B test of WordPress's lazy loading](https://web.dev/articles/lcp-lazy-loading). Turning lazy loading off improved LCP on archive pages by 13% on desktop and 15% on mobile, but it also doubled the image bytes (577 KB to 1,173 KB on desktop archives). Their fix, skipping lazy loading only for images above the fold, brought LCP down by 14% (desktop) and 18% (mobile) against the default while keeping the byte savings. On single post pages, turning lazy loading off made LCP slightly worse (4% on desktop, 2% on mobile), which the authors treat as neutral given the variance. So the effect is real but depends on how many images sit above the fold.

That same article reports a median 75th-percentile LCP of 2,922 ms for pages without native lazy loading and 3,546 ms for pages with it, and warns that this is correlation, not proof. Treat it as a pointer for where to look, not a number to promise.

## Which images should be lazy, eager or high priority?

Decide per image, not per site. There are four cases.

![Decision flow: off-screen images stay lazy, on-screen non-LCP images are eager, the LCP image gets priority (eager plus fetchpriority high), hidden carousel slides are lazy with low priority](../../assets/blog/lazy-loading-images-lcp-which-attributes.svg)

| Image                                | `loading` | `fetchpriority` | Why                                                              |
| ------------------------------------ | --------- | --------------- | ---------------------------------------------------------------- |
| Below the fold                       | `lazy`    | omit            | Saves bytes, nothing visible waits for it                        |
| Above the fold, not the LCP element  | `eager`   | omit            | Visible, so it shouldn't wait for layout                         |
| The LCP element (usually the hero)   | `eager`   | `high`          | Needs to start first and win the bandwidth                       |
| Above the fold but hidden (carousel) | `lazy`    | `low`           | Not painted on load, so it shouldn't compete (my recommendation) |

Raise priority on one or two critical images at most, because if everything is high, nothing is. Don't combine `fetchpriority="high"` with `loading="lazy"`, since one asks for urgency and the other for delay. And leave `fetchpriority` out rather than writing `auto`, which is already the default.

In plain HTML the "eager" column just means leaving `loading` off, because eager is the browser default:

```html
<!-- LCP image: discoverable in the HTML, high priority, not lazy -->
<img
  src="/hero-1200.webp"
  width="1200"
  height="675"
  fetchpriority="high"
  alt="Product dashboard on a laptop"
/>

<!-- Below the fold -->
<img src="/feature.webp" width="600" height="400" loading="lazy" alt="Settings panel" />
```

Keep the `width` and `height` on both, so the layout doesn't jump when the files arrive.

## How fetchpriority fits in

Lazy loading decides when a request starts. `fetchpriority` decides how it ranks once it has started. It's a hint, and Google's [Fetch Priority guide](https://web.dev/articles/fetch-priority) is clear that the browser can override it. As of December 2026 it's supported from Chrome and Edge 102, Safari 17.2 and Firefox 132, and browsers that don't know it ignore it, so it's safe as an enhancement.

The best-known result is Google Flights, where boosting the hero image's priority took LCP from 2.6 s to 1.9 s. The same guide notes the gain can be small if you already preload the image early in the `<head>`. It doesn't replace discovery: a hint can't help an image the browser hasn't found yet, so keep the hero in the HTML.

## Fix lazy loading on the hero in Astro

Astro's `<Image />` component outputs `loading="lazy"` and `decoding="async"` by default (the examples in the Astro docs show both), which is the right call for most images and exactly wrong for a hero. Since Astro 5.10 there's a `priority` prop for this, and the [Astro docs](https://docs.astro.build/en/reference/modules/astro-assets/) say it sets `loading="eager"`, `decoding="sync"` and `fetchpriority="high"` in one go.

```astro
---
import { Image } from 'astro:assets';
import hero from '../assets/hero.jpg';
---

<Image src={hero} alt="Product dashboard on a laptop" width={1200} priority />
```

Without `priority`, the component renders `loading="lazy" decoding="async"`. With it, the output looks like this (the hash and height will differ in your build):

```html
<img
  src="/_astro/hero.abc123.webp"
  alt="Product dashboard on a laptop"
  loading="eager"
  decoding="sync"
  fetchpriority="high"
  width="1200"
  height="675"
/>
```

You can also set the attributes by hand, which is useful if you want eager loading with async decoding: `<Image src={hero} alt="Product dashboard on a laptop" loading="eager" fetchpriority="high" />`. `<Picture />` takes the same props, so an AVIF and WebP hero works the same way.

One `priority` image per page is plenty. Put it on the component that actually renders the hero, not on a shared card component that is also used further down the page.

### Markdown images and layout covers

Images written in plain Markdown go through Astro's image service and come out lazy by default, with no way to set a prop on them. In MDX you can import `<Image />` and pass `priority` yourself. That's fine in the body of an article, where nothing in the first viewport is an image. It's a problem if your post layout renders a cover image above the text: that cover needs to come from a component where you can pass `priority`. You can check any page in a minute by viewing the built HTML and searching for `loading="lazy"` on the first image.

## When lazy loading comes from somewhere else

A native attribute is the easy case. The harder ones are scripts and themes.

JavaScript lazy loaders, the kind that swap `data-src` to `src` when an element is observed, tend to add a chain before the image can start: the HTML, then the script, then the swap. The fix is to exclude the hero from the loader, or use a plain `<img>` for it. If you're building something new, native `loading="lazy"` gives you the below-the-fold savings without that chain.

CMS themes and plugins are a different problem: you can fix a template and a plugin may quietly put `loading="lazy"` back. Check the rendered HTML, not your template. The WordPress test above found the cause in exactly this place, because WordPress lazy-loaded images above the fold.

## Check which image is your LCP element

Don't guess which image gets `priority`. The LCP element depends on viewport size, and on a phone it can be a different image than on a desktop. In Chrome DevTools, the Performance panel marks the LCP element, so profile the page at phone and desktop widths and note which image it picks each time.

For a quick check in the console, this snippet logs a warning if the LCP element on the current page was lazy loaded. Paste it into the console, or add it to a debug build:

```js
new PerformanceObserver((list) => {
  const entries = list.getEntries();
  const lcp = entries[entries.length - 1];
  const el = lcp.element;
  if (el && el.tagName === 'IMG' && el.loading === 'lazy') {
    console.warn('LCP image is lazy loaded:', el.currentSrc);
  }
}).observe({ type: 'largest-contentful-paint', buffered: true });
```

It uses the standard `largest-contentful-paint` entry type and reads the `loading` property of the element it points at. Because the LCP element can change as the page loads, it checks the latest entry, which is the current candidate. The web.dev article above suggests this same kind of observer.

## FAQ

### Should I lazy load every image?

No. Lazy load images below the fold and keep the first viewport's images eager. A page with no lazy loading at all downloads far more bytes than it needs to, as the WordPress test showed with its doubled image weight.

### Can I use fetchpriority="high" on more than one image?

You can, but the effect fades. A hero plus a logo that appears in the first paint is reasonable; a whole gallery isn't.

### Is a preload better than fetchpriority?

They solve different problems. A `<link rel="preload" as="image">` makes the browser discover the file early, which matters for images set from CSS or JavaScript. For an `<img>` that is already in the HTML, `fetchpriority="high"` is usually enough.

## Fix the first image first

Open your slowest template, find the first image a visitor sees, and look at its attributes in the rendered HTML. If it says `loading="lazy"`, change that one image first and leave the rest alone. If the file itself is the slow part, see what [JPEG XL support](/web-development/jpeg-xl-browser-support-how-to-use) means for your image formats. For the other causes of a slow LCP, the [Core Web Vitals field guide](/web-development/core-web-vitals-field-guide) walks through them. More guides like these are in the [web development category](/web-development).
