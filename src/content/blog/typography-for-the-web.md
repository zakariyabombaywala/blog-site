---
title: Typography for the Web, from First Principles
description: 'Line length, line height, type scale and font loading: the principles behind comfortable reading on screens, with CSS you can use right away.'
metaTitle: Master Web Typography for Better Website Design
metaDescription: 'Stop guessing with fonts and spacing. Learn practical web typography principles to create readable layouts, stronger visual hierarchy, and polished websites.'
pubDate: 2026-09-30
updatedDate: 2026-11-30
author: zakariya
category: design
tags: [Design, CSS, Accessibility]
illustration: typography
coverAlt: 'A serif type specimen with cap height, x-height and baseline lines beside a text column showing measure and line height'
coverHue: 55
---

Good typography is mostly invisible. Readers don't notice it; they just keep reading. Bad typography gets noticed immediately, even by people who couldn't explain what's wrong. The good news is that a handful of principles cover most of the difference, and each one maps to a few lines of CSS.

## Key Takeaways

- Keep body text to roughly 45-75 characters per line. In CSS, `max-width: 65ch` is a sensible default.
- Use a line height around 1.5 for body text and tighter values for headings.
- Size headings with a consistent ratio, and make the scale fluid with `clamp()`.
- Size text in `rem`, leave room for users to change spacing, and load fonts in a way that doesn't shift the page.

## Measure: How Long a Line Should Be

Line length, or measure, has the biggest effect on reading comfort. Long lines make it hard for the eye to find the start of the next line; very short ones break phrases apart and force constant jumps. Matthew Butterick's [Practical Typography](https://practicaltypography.com/line-length.html) recommends 45 to 90 characters per line, and traditional book typography settles around 60 to 70.

Accessibility guidance points the same way. WCAG's [visual presentation criterion](https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation.html), a Level AAA requirement, asks that blocks of text be no wider than 80 characters.

The `ch` unit makes this easy. It's based on the width of the "0" character in the current font, so a `ch`-based width adapts to the typeface and size:

```css
.prose {
  max-width: 65ch;
  margin-inline: auto;
}
```

Average characters are a little narrower than "0", so `65ch` usually lands a few characters above 65 in real text. Adjust by eye with your actual font.

## Rhythm: Line Height and Spacing

Body text reads best with a line height of about 1.5. Large headings need much less, often 1.1 to 1.25, because tall gaps between big lines make a heading fall apart into separate phrases. Use unitless line heights so they scale with the font size of each element.

```css
body {
  line-height: 1.55;
}

h1,
h2,
h3 {
  line-height: 1.15;
  text-wrap: balance;
}
```

Spacing between elements should come from a consistent scale too. A common approach ties paragraph spacing to the line height, for example `margin-block: 1em` between paragraphs, and gives headings more space above than below, so each heading clearly belongs to the text that follows it.

Readers also need room to adjust. WCAG's [text spacing criterion](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html) says content must still work when someone increases line height to 1.5 times the font size, paragraph spacing to 2 times, letter spacing to 0.12 times and word spacing to 0.16 times. Avoid fixed heights on text containers so text can grow without being clipped.

## Scale: Sizing Headings with Intent

Random heading sizes look unplanned. A modular scale multiplies each step by the same ratio, so sizes feel related. With a 1.25 ratio and a 16 px base, the steps are roughly 16, 20, 25, 31 and 39 px. Larger ratios such as 1.333 suit editorial layouts with big headlines; smaller ones such as 1.2 work better in dense interfaces.

![Bars showing a 1.25 type scale from a 16px base: 16, 20, 25, 31 and 39 pixels, each step 1.25 times the last](../../assets/blog/typography-for-the-web-type-scale.svg)

### Make the Scale Fluid

[`clamp()`](https://developer.mozilla.org/en-US/docs/Web/CSS/clamp) lets a size grow with the viewport between a minimum and a maximum, so you don't need breakpoints for every heading:

```css
:root {
  --step-0: clamp(1rem, 0.95rem + 0.25vw, 1.125rem);
  --step-1: clamp(1.25rem, 1.15rem + 0.5vw, 1.5rem);
  --step-2: clamp(1.56rem, 1.35rem + 1vw, 2rem);
  --step-3: clamp(1.95rem, 1.6rem + 1.75vw, 2.75rem);
}

h1 {
  font-size: var(--step-3);
}
```

Calculating these values by hand is tedious. [Utopia](https://utopia.fyi/) generates a fluid type scale from a minimum and maximum viewport width and two ratios. If you'd rather work out a single value yourself, here is the [CSS clamp() font size formula](/design/fluid-typography-css-clamp). Keep a `rem` part in every `clamp()` formula, as above, so text still responds to the reader's browser zoom.

## Units and User Settings

Set font sizes in `rem`, not `px`. A `rem` follows the root font size, which respects the default size a reader chose in their browser settings. Pixel sizes ignore that preference. The same applies to `max-width` on text: `ch` and `rem` scale with the text, while pixel widths can produce awkwardly long lines when someone enlarges the font.

## Choosing and Loading Fonts

**Fewer is better.** One family for body text and, at most, one for headings is plenty. Each extra weight and style is another file to download. Variable fonts pack many weights into one file, which often saves requests.

**Pick for the job.** Body text needs a typeface with a generous x-height and clear letter shapes at small sizes. Display faces with delicate details belong in headlines.

**Load without layout shifts.** When a web font loads after the fallback font has rendered, text can reflow and push content around, which counts against [Cumulative Layout Shift](/web-development/core-web-vitals-field-guide). Two techniques help:

- `font-display: swap` shows fallback text immediately; `optional` uses the web font only if it arrives quickly, which avoids swaps entirely on slow connections.
- Match the fallback's proportions with `size-adjust` in an `@font-face` rule, or [`font-size-adjust`](https://developer.mozilla.org/en-US/docs/Web/CSS/font-size-adjust), so both fonts take up similar space.

## Contrast and Weight

Text needs enough contrast to read comfortably, at least 4.5:1 for body text under WCAG. Very high contrast, such as pure black on pure white, is technically fine but can feel harsh on bright screens; a very dark grey on an off-white still passes easily and is gentler over long reads. Our guide to [accessible color with OKLCH](/design/accessible-color-with-oklch) covers building a palette that meets these ratios.

Weight matters as much as color. Thin weights (300 and below) lose contrast at small sizes, especially on low-resolution screens. Keep body text at 400 or above and use weight, not only size, to set headings apart.

## A Starting Stylesheet

```css
:root {
  font-size: 100%;
}

body {
  font-family: 'Inter', system-ui, sans-serif;
  font-size: var(--step-0);
  line-height: 1.55;
  color: oklch(0.25 0.02 260);
  background: oklch(0.98 0.005 260);
}

.prose {
  max-width: 65ch;
}

.prose p + p {
  margin-block-start: 1em;
}

h1,
h2,
h3 {
  line-height: 1.15;
  text-wrap: balance;
}
```

It's short on purpose. Most good typography comes from restraint: a sensible measure, comfortable spacing, a clear scale and well-loaded fonts. If you're building these values into reusable tokens, see [building a design system that lasts](/design/building-a-design-system-that-lasts).

## Common Mistakes

**Full-width paragraphs on large screens.** Text that runs edge to edge on a desktop monitor can reach 150 characters per line. Cap the measure even when the layout is wide; use the extra space for margins, images or a sidebar.

**Justified text without hyphenation.** Browsers justify by stretching word spaces, which leaves uneven gaps and "rivers" of white space, especially in narrow columns. Left-aligned text is easier to read on screens. If you must justify, turn on `hyphens: auto` and set the `lang` attribute correctly.

**Light grey body text.** Low-contrast grey looks elegant in a mock-up and fails readers in sunlight or on older screens. Keep body text comfortably above 4.5:1.

**Too many sizes.** If a page uses nine different font sizes, the hierarchy stops reading as a hierarchy. Most content pages need four or five steps from the scale.

**All caps for long labels.** Uppercase removes the word shapes readers rely on. Keep it for short labels, add a little letter spacing, and never use it for sentences.

## The Final Check

Read your page on a phone, outdoors, at arm's length, and then zoom the browser to 200%. If the text is comfortable in both cases, with no clipped lines or horizontal scrolling, the typography is doing its job.

## FAQ

### What's the Best Font Size for Body Text?

Most sites land between 16 and 20 px for body text on desktop, with 16 px as the minimum on phones. The right size depends on the typeface's x-height, so compare candidates at the same size before deciding.

### Should Line Height Be the Same for Every Element?

No. Body text needs around 1.5, while large headings look better tighter, around 1.1 to 1.25. Unitless values let each element scale its line height with its own font size.
