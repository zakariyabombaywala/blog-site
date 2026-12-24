---
title: 'Pantone Aqua Splash for 2027: How to Use a Trend Color Without Failing Accessibility'
description: 'Pantone named Aqua Splash (14-4812) its 2027 Color of the Year. Here is what it signals, where it works in interfaces, and how to keep it readable.'
metaTitle: 'Pantone Aqua Splash 2027: Using the Color in UI Design'
metaDescription: 'Pantone picked Aqua Splash 14-4812 for 2027. See what it means for designers, how to pair it, and how to keep it accessible in web and app interfaces.'
pubDate: 2026-12-05
category: design
tags: [Color, Accessibility, Design Trends, Branding]
illustration: oklch
coverHue: 180
coverAlt: 'Design illustration of color ramps in blue-green tones with contrast checks, for an article on Pantone Aqua Splash, the 2027 Color of the Year'
---

On 1 December 2026, Pantone named PANTONE 14-4812 Aqua Splash its Color of the Year for 2027. It's a blue-green, and it ends a run of neutrals: Peach Fuzz was 2024, Mocha Mousse 2025 and Cloud Dancer, a white, 2026. For anyone who designs interfaces, the useful question isn't whether to repaint a brand. It's how a bright, watery hue behaves on a screen, and how to use it without hurting readability.

## Key takeaways

- Aqua Splash is a trend signal, not a standard. Use it as an accent, a campaign color or an illustration tone, and don't rebuild a brand around it.
- Pantone's own screen advice is to use it as a focal point against dark backgrounds.
- Light, bright aquas are risky as text and as thin borders. Measure contrast on the exact color you use.
- A tinted, tokenized scale lets you adopt the trend in one place and drop it just as easily next year.

## What Pantone announced

The [Pantone Color of the Year program](https://www.pantone.com/color-of-the-year) has picked a color annually since 1999. The 2027 choice, Aqua Splash (14-4812), is described by the Pantone Color Institute as a water-borne blue-green that refreshes and revives. The institute framed it as a "motivating and sharpening focus in a deeply digital world," according to Dezeen's coverage, and positioned it against screen-based culture and AI.

Two Pantone executives gave the colour its public story. Leatrice Eiseman, executive director of the Pantone Color Institute, called it "an expansive aqua shade evocative of vast sea waters" (as quoted by Creative Boom). Laurie Pressman, the institute's vice president, described it as hydrating and restorative, a way to meet the rapid swings of modern life.

Wallpaper reports that Pantone's researchers first spotted the hue in spring/summer 2027 fashion collections, then in interiors, cosmetics and finishes. Pantone also published six suggested palettes, including "Surf and Turf," which pairs it with blue and sandy tints, and "A Place in Space," which pairs it with teals and fuchsias.

There's a partnership angle too. Water.org, a non-profit working on safe water and sanitation, is Pantone's partner for the launch, and Pantone held an exhibition at the Rubell Museum in Miami on 3 December. Launch collaborations include a watch, curtains, a candle and a detergent. Expect packaging, wellness and drinks brands to move first.

## The irony: a color for a "screen-weary" year, used on screens

Pantone's pitch is that Aqua Splash is a counterweight to digital life. Most of what you will actually do with it, though, is on screens, which behave differently from paper, fabric or paint.

Pantone codes like 14-4812 describe a physical swatch. On a display, the same color depends on your color space (sRGB, Display P3), the monitor and the surrounding colors. None of the launch coverage we reviewed gave a hex value, so don't trust one from a random site. Sample the color from Pantone's own digital library or an official brand file, then work from that.

The other point is luminance. Colors described as luminous, as Eiseman describes this one, are usually mid to light in lightness. That's what makes them eye-catching, and it's also what makes them struggle against white. A bright aqua on a white page is a classic contrast trap.

## Where Aqua Splash works in an interface

Think of it as a spotlight, not a workhorse. Pantone's own screen guidance, as reported by Creative Boom, is to use it as a focal point against dark backgrounds, and that matches how light accents behave.

**Good fits:**

- A primary button fill on a dark surface, with dark text on the button
- Highlights in charts, progress rings and data visualizations (with a second cue besides color)
- Hero gradients and illustration accents
- Active-state indicators on dark navigation
- Seasonal campaign pages and social graphics

**Risky fits:**

- Body text or links on a white background
- Thin borders on inputs, which need enough contrast to be found
- Small icons with no label
- Placeholder or helper text

## The accessibility checks that matter

Two WCAG 2.2 success criteria cover almost everything here.

### Text contrast

[SC 1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) requires at least 4.5:1 for normal text and 3:1 for large text. Large text means 18 point (about 24 CSS pixels) or 14 point bold (about 18.5 CSS pixels). The ratios are strict thresholds: 4.499:1 fails.

### Interface components and graphics

[SC 1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) requires at least 3:1 against adjacent colors for the visual information needed to identify controls and their states, and for graphical objects needed to understand content. That covers input borders, focus rings, toggle states and chart lines. A pale aqua outline on a white form field is exactly what this criterion catches. While you're checking a control, check its size too: WCAG 2.2 also sets a [minimum target size of 24 by 24 CSS pixels](/design/wcag-2-2-target-size-minimum), with a few exceptions.

### A practical test

1. Sample your exact Aqua Splash value in the color space you ship.
2. Check it against every background it will sit on: white, your page background, your dark surface.
3. Test text both ways: aqua text on dark, and dark text on aqua.
4. If it fails as text on light, don't dilute it. Derive a darker step from the same hue for text and borders, and keep the bright value for fills.

## Build a scale instead of using one swatch

The safest way to adopt a trend color is to treat it as one step in a scale, not the only value. Our guide to [accessible color palettes with OKLCH](/design/accessible-color-with-oklch) shows how holding lightness steady lets you generate matching light and dark variants, so a darker text-safe aqua feels related to the bright one.

Here is the shape of it. The values are placeholders to replace with your sampled color, not Pantone's.

```css
:root {
  /* Replace with your sampled Aqua Splash value */
  --aqua-fill: oklch(0.8 0.1 195);
  /* Darker step of the same hue for text and borders on light backgrounds */
  --aqua-ink: oklch(0.45 0.09 195);
  --accent: var(--aqua-fill);
  --accent-text: var(--aqua-ink);
}
```

Then verify each pair with a contrast checker, because OKLCH lightness predicts but does not equal WCAG contrast.

If your team already runs on tokens, this is a one-file change. If it doesn't, [building a design system that lasts](/design/building-a-design-system-that-lasts) explains why semantic names such as `--accent` survive a trend, while `--aqua` hard-coded into forty components doesn't.

## Pairing it without a clash

Pantone's suggested palettes give a starting point, but you can also reason about it:

- **With deep navy or near-black:** the safest pairing for UI, and the one that follows Pantone's dark-background advice.
- **With warm sand or off-white neutrals:** softens the cool hue and fits the "Surf and Turf" idea.
- **With fuchsia or coral:** high energy, best for campaigns and not for dense interfaces.
- **With your existing brand color:** if your brand is blue, aqua is a neighbor, so keep enough lightness difference between them that they don't read as the same element.

Typography matters as much as hue. A bright accent is easy to overuse, and a clear type hierarchy stops it competing with your content. The principles in [typography for the web](/design/typography-for-the-web) still apply: let the text carry meaning and the color guide attention.

## Should you adopt it at all?

For most products, a light touch is the right call. Color of the Year picks reflect what Pantone's researchers see across fashion, interiors and cosmetics, and they shift each year. Eiseman herself noted that Cloud Dancer "opened up that clean slate," which shows how quickly the mood moves. A SaaS dashboard or a documentation site gains little from changing its palette annually.

Consumer, wellness, travel and lifestyle brands have more reason to try it, and campaign pages and social assets are the low-risk place to start. A good rule: if removing the color in a year would take more than an afternoon, you've adopted it too deeply.

## What to do this week

1. Get the official Aqua Splash value from Pantone's digital resources, and note the color space.
2. Add it as an accent token and generate a darker text-safe step.
3. Test every pairing against WCAG 1.4.3 and 1.4.11, including focus rings and disabled states.
4. Try it first on one campaign page or illustration set.
5. Keep your brand color as the anchor and review the trend color again next December.

## FAQ

### What is the Pantone Color of the Year for 2027?

It's PANTONE 14-4812 Aqua Splash, a blue-green announced on 1 December 2026. Pantone describes it as refreshing and revitalizing, and linked it to water.

### Is Aqua Splash accessible for text?

That depends on the exact value and the background. Bright, light aquas usually struggle as text on white, so check against the WCAG 4.5:1 threshold for normal text and use a darker step when it fails.

### Do I need to rebrand around it?

No. It's a trend signal, and trend colors fit best as accents or campaign colors. Anchor your product on your own brand color.
