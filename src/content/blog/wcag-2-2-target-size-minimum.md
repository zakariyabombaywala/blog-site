---
title: 'WCAG 2.2 Target Size (Minimum): How Big Buttons and Icons Must Be'
description: 'WCAG 2.2 requires pointer targets of at least 24 by 24 CSS pixels, with five exceptions. Here is how to apply the rule, test it, and fix the usual failures.'
metaTitle: 'WCAG 2.2 Target Size Minimum: The 24px Rule Explained'
metaDescription: 'The WCAG 2.2 target size minimum is 24 by 24 CSS pixels. See the spacing exception, what is exempt, the 44px AAA goal, and quick CSS fixes for small controls.'
primaryKeyword: 'wcag 2.2 target size minimum'
pubDate: 2026-12-14
category: design
tags: [Accessibility, WCAG, UI Design, CSS]
cover: ../../assets/blog/wcag-2-2-target-size-minimum.jpg
coverAlt: 'Close-up of a smartphone home screen with rows of tappable app icons, illustrating the touch target sizes covered by WCAG 2.2 Target Size (Minimum)'
---

The WCAG 2.2 target size minimum (Success Criterion 2.5.8, Level AA) says a pointer target must be at least 24 by 24 CSS pixels. A smaller target still passes if enough space surrounds it, or if one of four other exceptions applies. It's a floor, not a recommendation: the stricter 44 by 44 pixel size sits at Level AAA.

The rule is easy to state and surprisingly easy to fail. Icon buttons, modal close buttons and tightly packed toolbars are the usual culprits. This guide covers what the criterion actually says, how the spacing exception works, what's exempt, and how to fix small controls in CSS and in your design files.

## What WCAG 2.2 requires, in plain terms

[WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/) became a W3C Recommendation on 5 October 2023. Among its nine new success criteria is [Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), which W3C words like this: the size of the target for pointer inputs is at least 24 by 24 CSS pixels, except when one of the listed exceptions applies.

The intent is practical. People with tremors, spasticity or limited dexterity, and anyone using a touchscreen or a specialized pointing device, are more likely to activate the wrong control when targets are small and crowded. The criterion sets a minimum size and, when that isn't met, a minimum amount of spacing. Larger targets are encouraged but not required.

A few details that trip people up, all from W3C's own explanation:

- **It's measured in CSS pixels.** Zooming doesn't change CSS pixel sizes, so you can't claim compliance because users can zoom in.
- **The target is the clickable area, not the icon.** A solid, axis-aligned 24 by 24 square has to fit entirely inside the target. A 16 pixel icon inside a 24 pixel button passes.
- **Composite controls count once.** Sliders, gradient color pickers and editable text areas are treated as a single target.
- **New content on top counts.** Targets hidden beneath a modal or cookie banner are exempt, but the banner's own controls are not.

## Is the minimum target size 24px or 44px?

Both numbers are in WCAG, which causes most of the confusion. The 24 pixel size is the Level AA requirement (2.5.8). The 44 pixel size belongs to [Target Size (Enhanced)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html), Success Criterion 2.5.5, which is Level AAA.

W3C explains why the AA number is smaller: 2.5.8 applies to every kind of pointer input, not only touch. So the practical reading is this. If you need to conform at AA, 24 by 24 CSS pixels (or the spacing exception) is the floor. If the control will be tapped on a phone, aim for 44 by 44 where the layout allows, because a minimum that passes an audit isn't always comfortable under a thumb.

## The spacing exception, with real examples

Teams often assume every icon has to be inflated to 24 pixels. It doesn't. The spacing exception lets an undersized target pass when a 24 pixel diameter circle centered on it doesn't intersect another target, or another undersized target's circle.

W3C's own examples make this concrete:

| Scenario                                                       | Result |
| -------------------------------------------------------------- | ------ |
| Six 20 by 20 toolbar buttons with a 4 px gap                   | Pass   |
| The same six buttons with no gap                               | Fail   |
| Two rows of 16 px-high buttons with a 1 px gap                 | Fail   |
| A single row of small buttons, nothing adjacent above or below | Pass   |
| Dropdown menu items 24 px high                                 | Pass   |
| Dropdown menu items 18 px high                                 | Fail   |
| A 16 by 16 control overlapping a large image link              | Fail   |

The circle is centered on the target's bounding box, which for an odd shape may sit outside the shape itself. In practice, the test boils down to this: if two small targets are close enough that their 24 pixel circles overlap, one of them needs to grow or move.

## Which controls are exempt

There are five exceptions in total. Spacing, covered above, is the most useful. The other four are narrower:

1. **Equivalent.** Another control on the same page does the same job and meets the criterion.
2. **Inline.** The target sits inside a sentence, or its size is set by the line height of surrounding text. Links in paragraphs are exempt, because text reflow makes their placement unpredictable. A full-sentence link standing alone outside a text block is not covered by this.
3. **User agent control.** The browser sets the size and you haven't changed it, such as the default day grid in a native date input. If you restyle a scrollbar, leave enough space around it.
4. **Essential.** The size or spacing is fundamental to the information, such as densely packed map pins, or legally required to replicate a paper form.

Don't lean on "essential" for convenience. It's meant for cases where a different size would change the meaning of the content, not for designs that merely look better with tiny buttons.

## Where designs usually fail

The failures cluster in a few places, so audit these first:

- **Icon-only buttons** (share, bookmark, overflow menus) drawn at the icon's visual size with no padding.
- **Close buttons** on modals, banners and popups.
- **Pagination and carousel dots**, especially in dense rows.
- **Table row actions** that stack tiny edit and delete icons next to each other.
- **Dense toolbars** in editors and dashboards where every pixel of horizontal space is contested.

## How to fix small targets

The fix is almost never to make the icon bigger. Keep the visible mark small and enlarge the area that responds to a click or tap. In CSS, a minimum size on the control does the job, and padding counts toward it:

```css
.icon-button {
  min-inline-size: 24px;
  min-block-size: 24px;
  padding: 4px; /* a 16px icon plus 4px each side = 24px */
}
```

W3C lists using min-height and min-width on the target container as a sufficient technique (C42). For touch layouts, raise the minimum to 44 pixels and keep the visual icon where it is. If a row of controls can't get bigger, add a gap instead and let the spacing exception carry it.

In design files, bake the rule into your components rather than checking screens one at a time. Define a minimum hit area on your icon button component, and keep that value in a token. If you're moving to shared variables, our look at the [W3C design tokens format](/design/design-tokens-w3c-stable-format-guide) shows how to store a value like `size.target.min` once and reuse it. And if your team is still deciding what belongs in the component library, [building a design system that lasts](/design/building-a-design-system-that-lasts) covers why accessibility defaults belong in the component, not in a checklist.

## How to test target size

1. **Inspect the box.** In browser dev tools, select the control and check its rendered width and height, including padding. If both are 24 or more, you're done.
2. **Check neighbors for anything smaller.** For each undersized control, picture the 24 pixel circle and look for overlap with the next target.
3. **Run an automated scan, then verify by hand.** Automated tools can flag many small targets, but exceptions such as inline, essential and equivalent need a human decision.
4. **Test on a real device.** Physical size varies by screen density, and a control that passes in CSS pixels can still feel cramped.

Related checks belong in the same pass. Contrast, text size and spacing are covered in our guides to [accessible color palettes with OKLCH](/design/accessible-color-with-oklch) and [typography for the web](/design/typography-for-the-web).

## FAQ

### Does WCAG 2.2 require 44 by 44 pixel buttons?

No. The Level AA requirement is 24 by 24 CSS pixels. The 44 by 44 pixel size is Success Criterion 2.5.5, which is Level AAA, so it isn't needed for AA conformance but is a sensible goal for touch interfaces.

### Do text links need to be 24 pixels tall?

Not when they're inside a sentence or their size is set by the surrounding line height. That's the inline exception. A link that stands alone as its own block is a target and has to meet the size or spacing rule.

### Does the visible icon have to be 24 pixels wide?

No. The target is the area that responds to input. A smaller visible icon passes when padding or a minimum size makes the clickable area at least 24 by 24 CSS pixels.

### Is WCAG 2.2 a replacement for WCAG 2.1?

W3C describes the earlier success criteria as essentially unchanged in 2.2, with one removal: 4.1.1 Parsing is obsolete. WCAG 2.2 then adds nine new criteria, Target Size (Minimum) among them. Check which version your legal or contractual requirements name.

## Your next step

Open your main icon button component, check its rendered size, and set a 24 pixel minimum. Then audit toolbars, pagination and close buttons for neighbors that fail the circle test. Fix the component once, and every screen that uses it passes. As of December 2026, the criterion text and exceptions above match W3C's published Understanding document.
