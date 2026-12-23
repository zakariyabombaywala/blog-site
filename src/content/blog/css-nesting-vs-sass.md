---
title: 'CSS Nesting vs Sass: What Native Nesting Can and Cannot Do'
description: 'A practical comparison of native CSS nesting and Sass nesting: the syntax that carries over, the four places it breaks, and when you can drop the preprocessor.'
metaTitle: 'CSS Nesting vs Sass: What Native Nesting Lacks'
metaDescription: 'CSS nesting vs Sass: see which Sass habits work in plain CSS, where &-suffix, specificity and declaration order differ, and when you can drop Sass.'
primaryKeyword: 'css nesting vs sass'
pubDate: 2026-12-23
category: web-development
tags: [CSS, Sass, Frontend]
cover: ../../assets/blog/css-nesting-vs-sass.jpg
coverAlt: 'A developer typing on a laptop whose screen shows a CSS stylesheet with nested rules, on a wooden desk'
---

CSS nesting vs Sass comes down to one question: do you use Sass for more than nesting? Native CSS nesting now works in every major browser and covers the common case of writing child, pseudo-class and media rules inside a parent. It does not support Sass's string-joining `&-suffix` and `&__element` pattern, and its `&` behaves like `:is()`, which changes specificity.

This guide compares the two side by side, shows the four places where identical-looking code produces different CSS, and gives a checklist for deciding whether you can drop the preprocessor.

## Key takeaways

- Native nesting is [Baseline Widely Available](https://web-platform-dx.github.io/web-features-explorer/features/nesting) as of June 2026. Browser releases: Firefox 117 (August 2023), Chrome 120 and Safari 17.2 (December 2023).
- Child selectors, `&:hover`, `&.active` and nested `@media` rules work the same in both.
- `&-suffix` and `&__element` do not exist in native CSS. Write the full class name instead.
- Native `&` acts like `:is()`, so a parent selector list can raise specificity compared with Sass output.
- Sass still earns its place for variables with logic, mixins, functions and loops.

## Does native CSS nesting replace Sass?

For nesting alone, usually yes. If Sass is in your project mainly to avoid repeating a parent selector, native CSS nesting does that job with no build step. If you also rely on `&-suffix` concatenation, mixins, functions or `@each` loops, native nesting covers only part of what you use.

[MDN's nesting guide](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Nesting/Using) describes the feature as nesting style rules inside other style rules, with the nested selector resolved against the parent. In a 2023 post, the Sass team said it would keep its own nesting behaviour in the short term and parse plain CSS nesting in `.css` files, emitting it unchanged ([Sass blog](https://sass-lang.com/blog/sass-and-native-nesting/)). The same post says Sass plans to emit `:is()` for nesting once `:is()` reaches 98% global support, as a breaking change in a major version. For now the two coexist rather than compete.

## What works the same in CSS nesting and Sass

The everyday patterns are identical: nested descendants, `&` for pseudo-classes and compound selectors, and nested media queries. You can copy this block between a `.scss` and a `.css` file unchanged.

```css
.card {
  padding: 1rem;
  border: 1px solid #d0d7de;

  h2 {
    font-size: 1.25rem;
  }

  &:hover {
    border-color: #0969da;
  }

  &.is-featured {
    background: #f6f8fa;
  }

  @media (min-width: 40rem) {
    padding: 1.5rem;
  }
}
```

Two details to remember. A compound selector needs `&`, because without it the browser inserts a descendant space: `.a { .b {} }` means `.a .b`, while `.a { &.b {} }` means `.a.b`. And a nested rule can start with a combinator, so `h2 { + p { ... } }` is read as `h2 + p`. Both behaviours are described in MDN's guide.

## CSS nesting vs Sass: where do the two differ?

They differ in four ways: how the parent selector is wrapped, how `&` combines with descendant combinators, what a suffix or type after `&` means, and the order of declarations. The Sass team lists the first three as the cases where native nesting is "subtly incompatible" with Sass nesting (Sass blog). Declaration order is covered after those three.

| Feature                             | Sass                         | Native CSS nesting                                                |
| ----------------------------------- | ---------------------------- | ----------------------------------------------------------------- |
| `&-suffix`, `&__element`            | Joins strings: `.btn-suffix` | Invalid. No concatenation                                         |
| `.foo, #bar { .baz {} }`            | `.foo .baz, #bar .baz`       | `:is(.foo, #bar) .baz`                                            |
| Specificity of a parent list        | Each selector keeps its own  | Highest in the list, like `:is()`                                 |
| `.foo .bar { .dark & {} }`          | `.dark .foo .bar`            | `.dark :is(.foo .bar)`                                            |
| `&div` (type after `&`)             | `.foodiv`                    | Invalid: a type selector must come first (`div&` gives `div.foo`) |
| Variables, mixins, functions, loops | Yes                          | No (custom properties only)                                       |
| Build step                          | Required                     | None                                                              |

### 1. No &-suffix or BEM concatenation

Native CSS treats `&` as a reference to the parent selector, not as text, so appending characters to it does not work. In Sass, `&__title` inside `.card` compiles to `.card__title`. In native CSS that line is invalid, and per MDN, `&element` makes the entire block invalid because a type selector must come first in a compound selector.

```scss
// Sass: works
.btn {
  &--primary {
    color: blue;
  }
  &__icon {
    width: 1em;
  }
}
```

```css
/* Native CSS: the closest equivalent is flat BEM rules */
.btn--primary {
  color: blue;
}
.btn__icon {
  width: 1em;
}

/* Nesting them works, but the output is not identical */
.btn {
  &.btn--primary {
    color: blue; /* .btn.btn--primary, specificity 0-2-0 */
  }
  .btn__icon {
    width: 1em; /* .btn .btn__icon, a descendant selector */
  }
}
```

In Sass, `&--primary` compiles to `.btn--primary` (specificity 0-1-0), while the nested native form above gives higher specificity or a descendant selector. The Sass team said in 2023 it would keep this behaviour unless it finds an equally ergonomic alternative that is more CSS-compatible, so a BEM-heavy codebase should plan to keep Sass or flatten those rules by hand.

### 2. The parent selector is wrapped in :is()

Native `&` behaves like `:is()`, so a nested rule under a selector list takes the specificity of the most specific item in that list. MDN states that the specificity of `&` is "similar to the `:is()` function", calculated from the highest specificity in the list.

```css
.foo,
#bar {
  .baz {
    color: red;
  }
}
/* Native result: :is(.foo, #bar) .baz */
```

The Sass team's example makes the effect concrete: for `<div class="foo"><p class="baz">`, the native rule counts as 1-1-0 (ID, class, type) because the `#bar` branch sets the specificity of `:is()` even though the element has no ID, while Sass's `.foo .baz` branch is 0-2-0. The Sass blog writes the same comparison in a different notation. If you migrate code with selector lists that mix IDs and classes, check for rules that now win cascades they used to lose.

### 3. & after a descendant selector reads differently

When the parent contains a descendant combinator, native CSS wraps it as a unit. Sass instead splices the text. For `.foo .bar { .green-theme & {} }`, Sass outputs `.green-theme .foo .bar`, and native CSS outputs `.green-theme :is(.foo .bar)`. The native version matches when `.green-theme` is anywhere above `.bar` and `.foo` is also an ancestor, in either order, which is a subtle behaviour change for theme selectors.

## How does declaration order work after a nested rule?

Native CSS applies declarations in the order you write them, even after a nested rule. Older Sass moved them to the top of the rule instead, which changed results. Dart Sass 1.92.0 and later match CSS here, so this difference only bites on older versions.

```scss
.example {
  color: red;
  &--serious {
    font-weight: bold;
  }
  font-weight: normal;
}
```

Sass documents that the old behaviour was deprecated in Dart Sass 1.77.7 and replaced in 1.92.0. The new output repeats the parent after the nested rule: `.example { color: red }`, then `.example--serious { font-weight: bold }`, then `.example { font-weight: normal }`. In the browser, MDN explains that declarations after a nested rule are wrapped in a `CSSNestedDeclarations` object so order is preserved. Browsers without that support may parse such blocks in the wrong order, so keep declarations above nested rules if you must support older engines.

## How to migrate a Sass component to native nesting

Migrate one file at a time: replace concatenated selectors, check parent lists for specificity changes, then delete the compile step for that file. The steps below fit most component stylesheets.

1. Find concatenation: search for `&-`, `&_` and `&__`. Rewrite each as a full selector, either flat or as `&.class` or `.child` inside the parent.
2. Find selector lists with a nested rule beneath them (`.a, .b { .c {} }`). If the list mixes IDs, classes or elements, check the new specificity.
3. Find `&` after a descendant parent (`.a .b { .x & {} }`) and confirm the new `:is()` meaning is what you want.
4. Keep Sass-only features, such as `$variables`, `@mixin`, `@function` and `@each`, in Sass files or replace variables with CSS custom properties. For token naming and structure, see the [design tokens guide](/design/design-tokens-w3c-stable-format-guide).
5. Rename `.scss` to `.css` once the file contains only plain CSS, and test in the browsers you support.

For wider context on what plain CSS can do without a preprocessor, see the [modern CSS layout cheatsheet](/web-development/modern-css-layout-cheatsheet). Nesting also pairs well with fluid type from [a reusable `clamp()` formula](/design/fluid-typography-css-clamp). More CSS guides live in the [Web Development category](/web-development).

## Worked example: a Sass card component, before and after

Here is a small BEM card in Sass, followed by a native CSS version that produces the same selectors for the markup below.

```scss
// Before: Sass
.card {
  padding: 1rem;
  &__title {
    font-size: 1.25rem;
  }
  &--featured {
    background: #f6f8fa;
  }
  &:hover {
    border-color: #0969da;
  }
  .dark & {
    background: #161b22;
  }
}
```

```css
/* After: native CSS */
.card {
  padding: 1rem;

  &:hover {
    border-color: #0969da;
  }
  .dark & {
    background: #161b22;
  }
}
.card__title {
  font-size: 1.25rem;
}
.card--featured {
  background: #f6f8fa;
}
```

```html
<div class="dark">
  <article class="card card--featured"><h2 class="card__title">Title</h2></article>
</div>
```

Sass compiles the first block to `.card`, `.card__title`, `.card--featured`, `.card:hover` and `.dark .card`. In the native version, `&:hover` and `.dark &` resolve to `.card:hover` and `.dark :is(.card)`, and the BEM rules are written flat, so each selector keeps its original specificity. Because `.card` is a single class, `:is(.card)` adds nothing, and `.dark :is(.card)` matches exactly what `.dark .card` does.

## When should you keep Sass?

Keep Sass when you use it for logic, not just nesting. Native CSS has custom properties, `calc()` and nesting, but no mixins, functions, loops or compile-time maths.

| Your project                                | Suggested choice                                             |
| ------------------------------------------- | ------------------------------------------------------------ |
| New project that used Sass only for nesting | Native CSS nesting, no preprocessor                          |
| BEM with heavy `&__element` use             | Keep Sass, or flatten selectors on purpose                   |
| Design system with mixins, loops and maps   | Keep Sass, use native nesting where safe                     |
| Mixed legacy and new code                   | Run both: Sass passes native nesting through in `.css` files |

Nesting reached Baseline Widely Available in June 2026, so browser support is no longer the blocker it was.

## FAQ

### Can I use CSS nesting without Sass?

Yes. CSS nesting is built into Chrome 120+, Firefox 117+ and Safari 17.2+. You write nested rules directly in a `.css` file with no compile step.

### Does CSS nesting support &-suffix like Sass?

No. Native `&` refers to the parent selector as an object, not as a string, so `&-suffix` and `&__element` are invalid. Write the full class name or use `&.class-name` instead.

### Is CSS nesting slower than Sass?

Nesting is resolved when the browser parses the stylesheet, and Sass output is flat CSS that is parsed normally. No measured difference is cited here, so choose on features and maintainability, not speed.

### Will Sass stop working because of native nesting?

No. In 2023 the Sass team said it would not change Sass nesting in the short term and would pass native nesting through unchanged in plain CSS files. Its long-term plan is to emit `:is()` in a future major version.

## Next steps

Pick one small component stylesheet and convert it as in the worked example. Compare its computed styles in the browser against the old output, and repeat for the rest if the result is clean.
