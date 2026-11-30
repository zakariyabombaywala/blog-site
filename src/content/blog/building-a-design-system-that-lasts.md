---
title: Building a Design System that Actually Lasts
description: 'Tokens, a small set of primitives, clear documentation and versioning: the practical decisions that keep a design system useful years after launch.'
metaTitle: Stop Design Inconsistencies Before They Slow Your Product Down
metaDescription: 'Tired of inconsistent interfaces and scattered design? Learn how design tokens and reusable components create a system your entire team can build on.'
pubDate: 2026-11-18
updatedDate: 2026-11-30
author: zakariya
category: design
tags: [Design Systems, CSS, Front-End Architecture]
featured: true
illustration: design-system
coverAlt: 'Color and spacing tokens connected to the components built from them: buttons, an input, a card and a toggle'
coverHue: 275
---

Every product team eventually hits the same wall: the interface grows faster than the decisions behind it. Buttons drift, spacing becomes negotiable, and "just this once" turns into a pattern. A design system fixes that by turning those decisions into shared, reusable parts. Plenty of systems launch with fanfare and fade within a year, though. The ones that last tend to share a few unglamorous habits, and this article walks through them.

## Key Takeaways

- Start with **design tokens**, the named values for color, spacing, type and radius, before building components.
- Use two layers of tokens: primitive values, and semantic names that describe where a value is used.
- Build a **small set of primitives** that cover most screens, and grow only when real needs appear.
- Write down the **why** next to each component, version the system like a public API, and give it an owner.

## Start with Tokens, Not Components

Components are the visible part of a system, but tokens are its foundation. A token is a named design decision, such as `--color-accent` or `--space-4`. When every component reads from tokens, changing a brand color or tightening spacing is a one-line change instead of a hunt through hundreds of files.

```css
:root {
  --color-accent: oklch(0.56 0.21 275);
  --radius-card: 1rem;
  --space-section: clamp(3rem, 8vw, 7rem);
}
```

Tokens are also the bridge between design tools and code. The W3C [Design Tokens Community Group](https://www.w3.org/community/design-tokens/) maintains a shared [format for design tokens](https://www.designtokens.org/), a JSON structure that tools can exchange, so a value defined once can feed Figma, CSS, iOS and Android from the same source.

### Two Layers: Primitive and Semantic

Most mature systems separate tokens into layers. Google's Material Design, for example, describes [reference, system and component tokens](https://m3.material.io/foundations/design-tokens/overview). For most teams, two layers are enough:

- **Primitive tokens** hold raw values: `--blue-600`, `--space-4`, `--font-size-2`.
- **Semantic tokens** describe intent and point at primitives: `--color-surface`, `--color-text-muted`, `--space-card-padding`.

```css
:root {
  /* Primitive */
  --blue-50: oklch(0.97 0.02 265);
  --blue-900: oklch(0.25 0.06 265);

  /* Semantic */
  --color-surface: var(--blue-50);
  --color-text: var(--blue-900);
}

:root.dark {
  --color-surface: oklch(0.2 0.02 265);
  --color-text: oklch(0.95 0.01 265);
}
```

Dark mode and themes then become a matter of remapping semantic tokens; no component changes at all. Building the color scales themselves is covered in [accessible color palettes with OKLCH](/design/accessible-color-with-oklch/), and type tokens in [typography for the web](/design/typography-for-the-web/).

> **Tip: Rule of thumb.** If a token name tells you what it **looks like**, it is a primitive. If it tells you where it is **used**, it is semantic. Components should only ever reference semantic tokens.

## Build a Small Set of Primitives

It's tempting to design every component up front. Resist it. A handful of well-made primitives covers most of an interface, and each one is easier to keep consistent than a sprawling catalogue:

- **Container:** consistent page width and side gutters.
- **Stack and grid:** vertical rhythm and layout, using the spacing tokens.
- **Text:** headings and body styles tied to the type scale.
- **Button and link:** the most reused interactive pieces, with every state designed.
- **Field:** label, input, help text and error message as one unit.
- **Card:** a predictable surface for grouped content.

Brad Frost's [atomic design](https://bradfrost.com/blog/post/atomic-web-design/) describes the same idea as building from small pieces (atoms) into larger ones. Whatever you call the layers, the principle holds: large components should be assembled from small ones, not built from scratch with their own one-off styles.

Modern CSS makes these primitives simpler than they used to be. Container queries let a card adapt to wherever it's placed, and subgrid keeps card contents aligned without fixed heights; see the [modern CSS layout cheatsheet](/web-development/modern-css-layout-cheatsheet/).

### Accessibility Belongs in the Primitive

Every product built on the system inherits its primitives' accessibility, good or bad. Build keyboard support, focus styles, labels and ARIA attributes into the components once, following the patterns in the [ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/). Fixing a focus ring in one button component fixes it everywhere.

> A design system is not a project. It is a product serving products, and it needs an owner.

## Document the Decisions

Code shows what a component does; documentation explains why it exists and when to use it. A short page per component pays for itself many times over:

- **Purpose:** one sentence on what problem it solves.
- **When to use it, and when not to:** with a pointer to the right alternative.
- **Variants and states:** every supported option, rendered live.
- **Content guidance:** button label length, error message tone.
- **Accessibility notes:** keyboard behaviour and what screen readers announce.

The "when not to use it" section prevents more misuse than anything else. Most design system drift comes from someone using a reasonable component in a place it was never meant for.

> **Heads up.** Avoid "snowflake" props such as `marginTop` on every component. They feel flexible on day one and quietly dissolve your spacing scale by day ninety. Let layout primitives own spacing instead.

## Version It Like a Public API

Teams depend on the system the way they depend on any library, so changes need the same care. [Semantic versioning](https://semver.org/) gives everyone a shared language: patch releases fix bugs, minor releases add features without breaking anything, and major releases signal breaking changes.

A few practices make upgrades painless:

- **Deprecate before removing.** Mark old props and tokens as deprecated, log a warning in development, and remove them in the next major version.
- **Write a changelog people can scan,** grouped by component, with migration notes for every breaking change.
- **Provide codemods for big changes,** so teams can update hundreds of usages automatically.

## Keep It Alive

Systems decay when nobody owns them. The ones that last have a named owner or small team, a clear way for product teams to request changes, and a regular review of what's actually being used.

- **Track adoption.** Search your codebases for hard-coded colors and one-off components. Each one is either a gap in the system or a candidate for migration.
- **Audit on a schedule.** Every quarter, review new patterns that teams have built themselves and decide whether they belong in the system.
- **Prune.** Removing an unused component is as valuable as adding a new one.

Systems that are maintained get used, and systems that are used get better, because every team that adopts one finds the next improvement.

## Where to Start Next Week

1. Inventory your current colors, font sizes and spacing values. Most products have far more than they need.
2. Collapse them into a primitive token scale, then define semantic tokens on top.
3. Rebuild your two most used components, usually the button and the form field, on those tokens, with full accessibility.
4. Write a one-page doc for each and publish a first version with a changelog.

If you'd rather have help building a token-based system and component library on React, Astro or WordPress, that's the kind of front-end work I take on; see [what I can build for you](/hire/).

## FAQ

### When Does a Team Need a Design System?

Usually once more than one team, or more than one product, builds interfaces from the same brand. Before that point, a shared token file and a few well-made components give most of the benefit at a fraction of the cost.

### Should a Design System Live in Code or in a Design Tool?

Both, connected by tokens. Designers work in their tool, developers use the component library, and the token format keeps the values in sync between them. When the two disagree, treat the coded component as the source of truth, because that's what users actually see.
