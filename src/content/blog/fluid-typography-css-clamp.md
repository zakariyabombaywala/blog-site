---
title: 'CSS Clamp Font Size: A Fluid Formula You Can Reuse'
description: 'Derive the clamp() formula for fluid type, generate it with a small JavaScript function, and keep it accessible when readers zoom or change their font size.'
metaTitle: 'CSS Clamp Font Size: A Reusable Fluid Formula'
metaDescription: 'Learn the CSS clamp font size formula: pick two sizes and two viewports, get the exact clamp() value, keep text accessible when readers zoom in or resize.'
primaryKeyword: 'css clamp font size'
pubDate: 2026-12-22
category: design
tags: [CSS, Typography, Responsive Design, Accessibility]
cover: ../../assets/blog/fluid-typography-css-clamp.jpg
coverAlt: 'Close-up of lines of HTML code on a dark monitor viewed at an angle, representing writing CSS for responsive text'
---

A CSS clamp font size uses `clamp(min, preferred, max)` to let text grow with the viewport but never drop below a minimum or rise above a maximum. The preferred value is a straight line: a `vw` slope plus a `rem` offset. Once you know the two sizes and two viewport widths you want, the numbers come from simple arithmetic.

This guide derives that arithmetic, gives you a small function that outputs the finished `clamp()` value, and covers the accessibility limits that most fluid type tutorials skip.

## Key takeaways

- `clamp(min, preferred, max)` is shorthand for `max(min, min(preferred, max))`.
- For two points (size at a small viewport, size at a large one), the preferred value is `slope × 100vw + intercept`.
- Always keep a `rem` term in the preferred value and use `rem` for the bounds, so text still responds to user settings.
- Keep the maximum at least twice the minimum where you can, then test with browser zoom.

## How does a CSS clamp font size work?

It picks the preferred value while that value sits between the minimum and the maximum, and otherwise snaps to whichever bound it crossed. [MDN's `clamp()` reference](https://developer.mozilla.org/en-US/docs/Web/CSS/clamp) describes the three parameters as the lower bound, the preferred value and the upper bound.

```css
h1 {
  font-size: clamp(2rem, 5vw, 4rem);
}
```

Here the heading never goes below `2rem`, tracks 5% of the viewport width between those limits, and stops at `4rem`. The function has been supported in every major browser since 2020 (Chrome and Edge 79, Firefox 75, Safari 13.1), so a fallback is only needed for very old browsers. If you want one, declare a plain `font-size` first and the `clamp()` line after it; a browser that can't parse `clamp()` ignores that line and keeps the first.

The catch with a bare `5vw` is that you don't control where the scaling starts and stops. The formula below fixes that.

## How do you calculate a fluid clamp() formula?

Choose a size at a small viewport and a size at a large viewport, then draw the straight line between those two points. The slope becomes the `vw` part and the intercept becomes the `rem` part.

Let `minSize` apply at `minVw` and `maxSize` apply at `maxVw`, all in pixels:

```text
slope     = (maxSize - minSize) / (maxVw - minVw)
intercept = minSize - slope × minVw
preferred = slope × 100vw + intercept
```

Multiply the slope by 100 because `1vw` is one hundredth of the viewport width. Divide the intercept by the root font size (16px by default) to get `rem`. A worked example: 36px at a 600px viewport growing to 52px at 1400px gives `clamp(2.25rem, 2vw + 1.5rem, 3.25rem)`.

Check it by hand: the slope is (52 − 36) / (1400 − 600) = 0.02, so the `vw` part is 2vw. The intercept is 36 − 0.02 × 600 = 24px, which is 1.5rem. The bounds are 36px = 2.25rem and 52px = 3.25rem.

![Line chart of the worked example: the font size stays at 36px up to a 600px viewport, rises in a straight line, then holds at 52px from 1400px](../../assets/blog/fluid-typography-css-clamp-size-chart.svg)

## A function that generates the clamp() value

Doing this by hand for every step of a type scale is error-prone, so put it in a function. This JavaScript runs in Node or any browser console:

```js
function fluidClamp({ minPx, maxPx, minVw, maxVw, rootPx = 16 }) {
  if (maxPx < minPx * 2) {
    console.warn(`max (${maxPx}px) is under 2x min (${minPx}px); check 200% zoom.`);
  }
  const slope = (maxPx - minPx) / (maxVw - minVw);
  const interceptPx = minPx - slope * minVw;
  const round = (n) => Number(n.toFixed(4));

  const vw = round(slope * 100);
  const rem = round(interceptPx / rootPx);
  const sign = rem < 0 ? '-' : '+';

  return `clamp(${round(minPx / rootPx)}rem, ${vw}vw ${sign} ${Math.abs(rem)}rem, ${round(maxPx / rootPx)}rem)`;
}

console.log(fluidClamp({ minPx: 36, maxPx: 52, minVw: 600, maxVw: 1400 }));
// clamp(2.25rem, 2vw + 1.5rem, 3.25rem)

console.log(fluidClamp({ minPx: 32, maxPx: 64, minVw: 320, maxVw: 1280 }));
// clamp(2rem, 3.3333vw + 1.3333rem, 4rem)
```

The first call reproduces the worked example above, which is a useful sanity check on the arithmetic. The `sign` handling matters when the intercept is negative, because CSS needs `vw - 0.5rem`, not `vw + -0.5rem`.

Run it once per step of your scale and paste the results into custom properties:

```css
:root {
  --step-body: clamp(1rem, 0.4167vw + 0.9167rem, 1.25rem);
  --step-h2: clamp(1.5rem, 1.25vw + 1.25rem, 2.25rem);
  --step-h1: clamp(2rem, 3.3333vw + 1.3333rem, 4rem);
}

h1 {
  font-size: var(--step-h1);
}
```

If you'd rather not generate values yourself, [Utopia](https://utopia.fyi/) builds a complete fluid scale from a minimum and maximum viewport, and our [typography for the web](/design/typography-for-the-web) guide covers line length, rhythm and how to choose the ratio between steps.

## Which values should you choose for the min and max?

Pick the minimum for your narrowest supported phone and the maximum for the widest layout where the text still looks proportionate. Then widen the gap between them only as far as accessibility allows.

| Text role | Typical min       | Typical max         | Notes                                               |
| --------- | ----------------- | ------------------- | --------------------------------------------------- |
| Body      | 1rem              | 1.125rem to 1.25rem | A small range; body text rarely needs to scale much |
| H2 / H3   | 1.25rem to 1.5rem | 1.75rem to 2.25rem  | Moderate range                                      |
| H1 / hero | 2rem              | 3.5rem to 4rem      | The place fluid type earns its keep                 |

These are starting points to tune by eye, not values taken from a standard. Viewport widths of 320px and 1280px are common choices for the two anchor points because they roughly cover small phones and a standard desktop layout, but your own content width should decide.

## How do you keep clamp() font sizes accessible?

Use `rem` for the bounds, keep a `rem` term in the preferred value, and test zoom. Pure viewport units ignore the font size a reader has set in their browser.

MDN's accessibility note says that when `clamp()` controls text size, the maximum should be a relative length unit no less than twice the minimum, so text can still reach 200% when the page is zoomed. That connects to WCAG's [Resize Text criterion (1.4.4)](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html), which requires text to be resizable up to 200% without loss of content or function. Capping text growth with `vw` or `clamp()` can undermine that, so test with real zoom rather than trusting the formula.

In practice:

1. **Bounds in `rem`, never `px`.** A reader who raises their default font size then raises both bounds.
2. **A `rem` term in the middle value.** `2vw + 1.5rem` still reacts to browser settings; bare `2vw` doesn't.
3. **Mind the 2× rule on large ranges.** The function above warns when the maximum is under twice the minimum. A body-text range such as 16px to 20px triggers it. That's a guideline rather than a failure, but it's the case where you should zoom to 200% and confirm the text still gets bigger.
4. **Zoom-test the real page.** Zoom to 200% at a desktop width, then at a phone width, and read a paragraph.
5. **Fall back to fixed sizes when in doubt.** If testing shows fluid scaling holds text back, plain responsive `rem` sizes with a media query or two are fine.

## Should you use clamp() for spacing and layout too?

Yes, often. The same formula works for any length, such as padding, gaps and container widths, and a single scale of fluid values keeps spacing proportional to the text.

```css
.section {
  padding-block: clamp(2rem, 6.6667vw + 0.6667rem, 6rem);
  max-width: min(100% - 2rem, 70ch);
}
```

Spacing is less likely to affect text resizing than font size is, but still test at 200% zoom. For the layout side of the picture, see the [modern CSS layout cheatsheet](/web-development/modern-css-layout-cheatsheet), which covers container queries, subgrid and the other tools that reduce the number of breakpoints you need.

## Common mistakes

**Using `px` in the bounds.** It looks right on first load and ignores the reader's default font size.

**Putting only `vw` in the middle.** The text can't respond to browser font settings, and the line has no offset, so it can't hit the size you planned at the viewport you planned.

**Writing `vw + -0.5rem`.** A negative intercept needs a minus sign in the expression, which is why the generator above formats the sign itself.

**Scaling everything.** Fluid type works best for headings and large display text. Small UI labels and body copy usually need a narrow range or none at all.

**Skipping a design-system home for the values.** Scattered `clamp()` lines drift apart. Store them as tokens, as described in [building a design system that lasts](/design/building-a-design-system-that-lasts).

## FAQ

### What is the formula for clamp() font size?

Set the middle value to `slope × 100vw + intercept`, where slope is (max size − min size) divided by (max viewport − min viewport), and intercept is the min size minus the slope times the min viewport. Convert the intercept and the bounds to `rem`, then write `clamp(minRem, slope·100 vw + interceptRem, maxRem)`.

### Is clamp() accessible for font sizes?

It can be, if the bounds use `rem`, the middle value contains a `rem` term, and you aim for a maximum at least twice the minimum. Where the range is narrower, confirm in a browser that text reaches 200% when you zoom, which is the goal of WCAG 1.4.4.

### Can I use clamp() without media queries?

Yes. One `clamp()` declaration replaces the several media-query breakpoints you would otherwise write to step a font size up, and it scales smoothly between them. You may still want a media query for large layout changes, but not for font size alone.

### What is the difference between clamp(), min() and max()?

`min()` picks the smaller of its values, `max()` picks the larger, and `clamp(a, b, c)` is equivalent to `max(a, min(b, c))`. Use `clamp()` when you want both a floor and a ceiling in one declaration.

## Next steps

Pick one heading style on your site, choose its small and large sizes, and run them through `fluidClamp()`. Put the result in a custom property, zoom to 200%, and only then roll the approach out to the rest of your scale. For more on the design side, browse the rest of [Design](/design).
