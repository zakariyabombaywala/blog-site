---
title: 'Astro Islands in Practice: Shipping Less JavaScript'
description: 'How Astro islands hydrate only the parts of a page that need JavaScript, which client directive to pick, and the trade-offs to plan for.'
metaTitle: 'Astro Islands: Hydrate Only What Needs JavaScript'
metaDescription: 'How Astro islands work, which client directive to pick (load, idle, visible), how server islands fit in, and the trade-offs to plan for as a site grows.'
pubDate: 2026-11-10
updatedDate: 2026-11-30
author: zakariya
category: web-development
tags: [Astro, Performance, JavaScript]
illustration: islands
coverAlt: 'A mostly static web page with three glowing interactive islands: an image carousel, an add-to-cart button and a like counter'
coverHue: 25
---

Most pages are mostly static. A blog post, a pricing page or a docs article barely changes after it reaches the browser, yet for years the default was to ship a whole application runtime to render it. Astro's islands architecture flips that default: the page is plain HTML, and only the components you mark as interactive load any JavaScript at all.

This guide covers how islands work, how to choose between Astro's client directives, and the trade-offs that show up once a site grows.

## Key Takeaways

- An island is an interactive component inside an otherwise static page. Everything else ships as HTML with no JavaScript.
- Each island hydrates on its own schedule, chosen with a `client:*` directive.
- The cheapest island is the one you don't need. Many "interactive" widgets work with plain HTML or a few lines of script.
- Islands don't share state by default, so plan how they talk to each other.

## Where the Idea Comes From

The term "islands architecture" was coined by Katie Sylor-Miller at Etsy and popularised by Jason Miller in his 2020 essay [Islands Architecture](https://jasonformat.com/islands-architecture/). The pitch is simple. Render the page on the server as HTML, then add small, independent pockets of interactivity where they're needed, instead of hydrating the whole page as one big application.

That fits a long line of thinking about rendering trade-offs. Google's overview of [rendering on the web](https://web.dev/articles/rendering-on-the-web) explains why: hydrating everything means the browser downloads, parses and runs code for parts of the page that never change. On a mid-range phone, that work competes with the reader's first scroll and tap.

## How an Island Works in Astro

Astro renders every component to HTML at build time (or on the server), whatever framework it's written in. By default, nothing is hydrated. A React, Vue, Svelte or Solid component becomes static markup unless you add a client directive. The [Astro islands documentation](https://docs.astro.build/en/concepts/islands/) describes this as zero JavaScript by default.

```astro
---
import Counter from '../components/Counter.tsx';
import Comments from '../components/Comments.tsx';
---

<h1>Static heading, no JavaScript</h1>
<Counter client:load />
<Comments client:visible />
```

The heading costs nothing. The counter hydrates as soon as the page loads, and the comments widget waits until it scrolls into view. Each island loads its own code and hydrates separately, so a slow component never blocks the others.

![An Astro page where the heading ships no JavaScript, the counter hydrates on load and the comments widget waits until it is in view](../../assets/blog/astro-islands-in-practice-page-and-islands.svg)

## Choosing a Client Directive

Every directive answers one question: when does this component need to be interactive? The full list lives in the [directives reference](https://docs.astro.build/en/reference/directives-reference/), but five cover nearly every case.

| Directive        | Hydrates                                       | Good for                                                                    |
| ---------------- | ---------------------------------------------- | --------------------------------------------------------------------------- |
| `client:load`    | Immediately on page load                       | Above-the-fold controls people use right away, such as search or a cart     |
| `client:idle`    | When the browser is idle                       | Secondary widgets: newsletter forms, chat launchers                         |
| `client:visible` | When it enters the viewport                    | Comments, carousels, embeds far down the page                               |
| `client:media`   | When a media query matches                     | Mobile-only menus, desktop-only sidebars                                    |
| `client:only`    | In the browser only, skipping server rendering | Components that can't render on the server, such as ones that need `window` |

A practical rule: pick the laziest directive that still feels instant. If a reader can't touch the component in the first second, `client:load` is usually too eager. Note that `client:only` needs the framework name, for example `client:only="react"`, because Astro can't infer it without rendering the component.

### Default to None

The best directive is often no directive. A surprising amount of interactivity needs no framework at all:

- **Accordions and disclosure panels** work with the native [`<details>` element](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/details).
- **Theme toggles, copy buttons and tabs** need a few lines of vanilla script in a `<script>` tag, which Astro bundles and deduplicates for you.
- **Image galleries** often need nothing more than CSS scroll snapping.

Every island you avoid is a bundle you don't ship and a hydration step the browser never runs.

## Patterns that Hold Up as a Site Grows

### Keep Islands Small

Wrap the interactive part, not the whole section. A product page doesn't need a hydrated product card to get an interactive "Add to cart" button. Render the card in Astro and make only the button an island. Smaller islands mean smaller bundles and fewer chances for a layout shift when hydration finishes.

### Pass Serialisable Props

Props cross the boundary from server to browser, so Astro serialises them into the HTML. Plain data such as strings, numbers, arrays and objects is fine. Functions and class instances can't make the trip. If an island needs a callback, define it inside the island.

### Share State Deliberately

Islands are independent by design, so two of them can't read each other's React state. Astro's guide to [sharing state between islands](https://docs.astro.build/en/recipes/sharing-state-islands/) recommends a small store library such as Nano Stores, which works across frameworks. For simple cases, custom DOM events are enough: one island dispatches `cart:updated`, another listens for it.

Resist the temptation to solve shared state by wrapping the page in one giant component. That turns the page back into a single-page app and throws away the benefit you came for.

### Use Server Islands for Personalised Content

Astro also supports server islands with the `server:defer` directive. The page is cached and served as static HTML, and personalised fragments (a signed-in avatar, a price in the visitor's currency) render separately on the server and stream in afterwards. It's the same idea applied to server work instead of client JavaScript.

## Trade-Offs to Plan For

Islands aren't free of costs; the costs just move.

- **Many tiny islands each load framework code.** Astro shares framework runtimes between islands of the same framework, but mixing React, Vue and Svelte on one page means three runtimes. Pick one framework for interactive parts unless you have a strong reason not to.
- **Hydration timing can surprise people.** A `client:visible` widget isn't interactive until it scrolls into view and its code arrives. For something a reader might click immediately after scrolling, `client:idle` is often a better fit.
- **App-like screens don't fit the model.** A dashboard where almost everything is interactive gains little from islands. Astro still works there, but the payoff comes from content-heavy pages. If your project sits between the two, our comparison of [Astro and Next.js for content sites](/web-development/astro-vs-nextjs-content-sites) can help you choose.

## Measuring the Difference

Islands show up most clearly in interaction responsiveness and load metrics. Less JavaScript on the main thread usually means a better Interaction to Next Paint and a faster Largest Contentful Paint, two of the [Core Web Vitals](/web-development/core-web-vitals-field-guide) Google uses as page experience signals. Compare your JavaScript transfer size before and after moving a page to islands, then watch the field data over the following weeks rather than relying on a single lab run.

If you also want smooth page changes without a single-page app, islands pair well with native [view transitions](/web-development/view-transitions-without-a-framework).

## What to Do Next

1. List every interactive component on your busiest template.
2. For each one, ask whether plain HTML or a short script could replace it.
3. Give the remaining components the laziest directive that still feels instant.
4. Check the JavaScript your page ships in the browser's network panel, then compare field data after a few weeks.

Start static, add islands deliberately, and treat every `client:load` as something you should be able to justify.

## FAQ

### Can I Use React, Vue and Svelte Components on the Same Astro Page?

Yes. Astro supports several UI frameworks side by side, and each island hydrates with its own framework. It works, but every extra framework adds its runtime to the page, so most sites standardise on one.

### Is an Astro Island the Same as a Lazy-Loaded Component?

Not quite. Lazy loading delays downloading code. An island also renders to HTML on the server first, so readers see the content immediately, and only the interactivity waits for its directive.
