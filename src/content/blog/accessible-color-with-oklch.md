---
title: Accessible Color Palettes with OKLCH
description: 'Why HSL makes contrast unpredictable, how OKLCH fixes it, and a step-by-step method for building color scales that pass WCAG in light and dark themes.'
metaTitle: 'OKLCH Color Scales That Pass WCAG Contrast'
metaDescription: 'Build accessible color scales in OKLCH step by step: fixed lightness stops, chroma shaping, dark mode, and why you still verify WCAG contrast.'
pubDate: 2026-10-24
updatedDate: 2026-11-30
author: zakariya
category: design
tags: [Design Systems, Accessibility, CSS]
illustration: oklch
coverAlt: 'Red, green and blue color ramps stepped through identical OKLCH lightness values, with passing contrast checks'
coverHue: 145
---

If you've built a palette in HSL, you've met the problem: `hsl(60 100% 50%)` and `hsl(240 100% 50%)` have the same "lightness" value, yet yellow looks far brighter than blue. Against white, that yellow has a contrast ratio of about 1.07:1, while the blue reaches about 8.6:1. Same number, opposite results. OKLCH is a color space built so that the lightness number matches what people actually see, and it makes accessible palettes far easier to design.

## Key Takeaways

- HSL lightness is a mathematical convenience, not a measure of perceived brightness.
- OKLCH's lightness channel tracks perceived lightness, so colors with the same `L` look about equally bright whatever their hue.
- That makes contrast predictable, but not exact. WCAG contrast uses a different formula, so always verify the final pairs.
- A palette built from fixed lightness steps makes dark mode and new brand colors much cheaper to add.

## What OKLCH Is

OKLCH is the polar form of Oklab, a perceptual color space published by Björn Ottosson in 2020. His [Oklab write-up](https://bottosson.github.io/posts/oklab/) explains the goal: changes in the numbers should match how different colors look to people. The CSS Color Module Level 4 specification added the [`oklch()` function](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/oklch), and it has worked in all major browsers since 2023.

An OKLCH color has three channels:

- **L, lightness:** from 0 (black) to 1 (white), or 0% to 100%.
- **C, chroma:** how colorful it is. 0 is grey; most screen colors stay below about 0.37.
- **H, hue:** an angle from 0 to 360, such as roughly 25 for red, 145 for green and 265 for blue.

```css
:root {
  --red-600: oklch(0.55 0.15 25);
  --green-600: oklch(0.55 0.15 145);
  --blue-600: oklch(0.55 0.15 265);
}
```

Those three colors look equally heavy on the page. Against white text they measure 5.2:1, 4.6:1 and 5.0:1 using the WCAG formula. That's close, not identical, which leads to the most important rule in this article.

## Perceptual Is Not the Same as WCAG Contrast

The contrast requirements in [WCAG 2.2](https://www.w3.org/TR/WCAG22/) use relative luminance calculated in the sRGB color space. OKLCH lightness is a better model of human perception, but it isn't the same quantity. So two colors with identical `L` values produce similar, slightly different contrast ratios, and the green in the example above only just clears the 4.5:1 minimum.

The practical consequence: use OKLCH to design the scale, then check each text and background pair with a real WCAG contrast checker. Perceptual lightness gets you most of the way; the checker confirms the last step.

The thresholds to check against, from the WCAG guidance on [minimum contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) and [non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html):

| Element                               | Level AA | Level AAA |
| ------------------------------------- | -------- | --------- |
| Body text                             | 4.5:1    | 7:1       |
| Large text (24 px, or 18.66 px bold)  | 3:1      | 4.5:1     |
| UI components and meaningful graphics | 3:1      | -         |

For US state and local government sites, the AA column is a legal requirement with a deadline. Our guide to [ADA Title II for web design agencies](/design/ada-title-ii-web-design-agency-contractors) covers who it applies to and when.

## Building a Scale Step by Step

### 1. Pick Lightness Stops Once

Choose a set of lightness values and reuse them for every hue. For example:

```css
/* Lightness stops shared by every hue */
--l-50: 0.97;
--l-100: 0.93;
--l-200: 0.86;
--l-300: 0.77;
--l-400: 0.67;
--l-500: 0.58;
--l-600: 0.5;
--l-700: 0.42;
--l-800: 0.33;
--l-900: 0.25;
```

Because the steps are perceptual, the difference between 200 and 300 feels the same in blue as it does in orange. That's what makes a scale feel consistent.

### 2. Shape the Chroma

Very light and very dark colors can't hold much chroma before they leave the range a screen can display. Lower chroma at both ends of the scale and peak it in the middle. Tools such as [oklch.com](https://oklch.com/) show where each hue runs out of displayable chroma.

```css
--blue-50: oklch(0.97 0.02 265);
--blue-500: oklch(0.58 0.17 265);
--blue-900: oklch(0.25 0.06 265);
```

If you ask for more chroma than a display can show, browsers map the color back into range, which can shift its appearance. Staying inside the visible range keeps the palette predictable.

### 3. Assign Roles by Lightness Distance

Contrast follows lightness distance, so you can write rules in terms of steps. A reasonable starting point is body text at least five steps away from its background (for example 900 text on a 50 background) and large text or icons at least four. Then verify each pair with a checker, because some hues, greens and yellows especially, need one more step to pass.

As a reference point, `oklch(0.97 0.01 265)` behind `oklch(0.25 0.05 265)` text measures about 14.7:1, comfortably past AAA.

### 4. Add the Other Hues

New hues reuse the same lightness stops and chroma curve. Changing only the hue angle gives you a red, amber or teal scale that sits at the same visual weight as the original, with no hand-tuning.

## Dark Mode with the Same Scale

Dark themes usually need the scale mirrored: light text on dark surfaces. Because every step is defined by lightness, mapping a semantic token from step 900 to step 50 gives a dark theme with the same contrast relationships.

```css
:root {
  --surface: var(--blue-50);
  --text: var(--blue-900);
}

:root.dark {
  --surface: oklch(0.2 0.02 265);
  --text: oklch(0.95 0.01 265);
}
```

Two adjustments help. Lower chroma slightly for large dark surfaces, since saturated dark backgrounds feel heavy, and raise the lightness of accent colors a step or two so they still stand out against the dark background. This is much easier when components use semantic tokens such as `--surface` and `--text` instead of raw color names, an approach covered in [building a design system that lasts](/design/building-a-design-system-that-lasts).

## Common Mistakes

- **Trusting the numbers without checking.** OKLCH predicts contrast well, but WCAG compliance is judged with the WCAG formula. Check every text pair.
- **Pushing chroma too high.** Out-of-range colors get mapped back by the browser and can look duller or shifted. Keep chroma within what the hue can hold.
- **Forgetting states.** Hover, focus, disabled and error states need contrast too, and focus indicators need at least 3:1 against their surroundings.
- **Relying on color alone.** Error messages and required fields need an icon or text, not just red, for readers who can't distinguish the hue.

Evil Martians' detailed article on [moving from RGB and HSL to OKLCH](https://evilmartians.com/chronicles/oklch-in-css-why-quit-rgb-hsl) covers migration in an existing codebase, including how to convert old values.

## Making Contrast Checks Routine

A palette that passes on day one can drift as people add colors. Three habits keep it honest:

1. **Document the approved pairs.** List which text tokens may sit on which surface tokens, with their measured ratios, next to the palette itself. For surfaces you can't list in advance, such as tags in user-picked colors, `contrast-color()` can choose black or white text for you, but [set a fallback and check the mid-tones](/design/contrast-color-css-fallback).
2. **Check in the browser.** Chrome, Edge and Firefox developer tools show the contrast ratio when you inspect a text element, and flag pairs that fail.
3. **Review new colors like code.** Any new token should arrive with its contrast results against the surfaces it will be used on.

## Where to Go Next

Color is one part of readable interfaces. Line length, size and spacing matter just as much, and our guide to [typography for the web](/design/typography-for-the-web) covers those. If you're turning this palette into code, start by defining the lightness stops as tokens, generate each hue from them, and add a contrast check to your review process so new colors can't slip below the thresholds.

## FAQ

### Can I Use OKLCH in Production Today?

Yes. `oklch()` has worked in Chrome, Safari, Firefox and Edge since 2023. If you need to support much older browsers, provide a hex or `rgb()` fallback before the OKLCH declaration.

### Does OKLCH Replace WCAG Contrast Checking?

No. It makes contrast predictable while you design, but conformance is measured with the WCAG 2 formula. Keep a contrast checker in your workflow.

### Why Do Greens and Yellows Need Darker Shades to Pass?

At the same perceived lightness, greens and yellows have higher relative luminance in sRGB than blues and reds, so the WCAG formula rates them as lighter. They need a lower lightness step to reach the same ratio against white.
