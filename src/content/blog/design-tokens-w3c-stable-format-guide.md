---
title: 'Design Tokens Now Have a Stable Format: What the DTCG 2025.10 Spec Means for Your Design System'
description: 'The Design Tokens Community Group published its first stable spec, 2025.10. Here is what is in it, what it is not, and how to adopt it in a real design system.'
metaTitle: 'DTCG 2025.10 Design Tokens: Format and Migration'
metaDescription: 'What the first stable Design Tokens spec contains: $value, groups, aliases and color syntax, where tools stand, and how to migrate gradually and what to check first.'
pubDate: 2026-12-10
updatedDate: 2026-12-25
category: design
tags: [Design Tokens, Design Systems, Figma, CSS]
cover: ../../assets/blog/design-tokens-w3c-stable-format-guide.jpg
coverAlt: 'A spiral notebook open to a hand-drawn website wireframe with a blue pen and smartphone on a wooden table, representing the planning behind a design system'
---

The Design Tokens Community Group (DTCG) published the first stable version of its design tokens specification, version 2025.10, on 28 October 2025. It defines one JSON format for colors, spacing, typography and other design decisions, so design tools and code tools can exchange them without custom converters. If you maintain a design system, it's the first time there's a documented format you can build on and expect to stay put.

## Key takeaways

- The spec is a stable Community Group report, not a W3C Standard. Its own FAQ says it isn't on the W3C Standards Track.
- A token is any JSON object with a `$value`. Groups, aliases, types and descriptions all use `$`-prefixed properties.
- Tool support is uneven and arriving in stages, so check your tooling before migrating.
- You can adopt it gradually: rename properties first, then move colors and dimensions to the structured formats.

## What the DTCG 2025.10 design tokens spec actually is

According to the [group's announcement](https://www.w3.org/community/design-tokens/2025/10/28/design-tokens-specification-reaches-first-stable-version/), the 2025.10 release is the first stable version of the specification, aimed at interoperability between design tools and code. The [spec site](https://www.designtokens.org/tr/2025.10/format/) publishes it as a Format Module, with companion modules for color and for resolving themes.

The DTCG FAQ is clear about status: the spec "is not on the W3C Standards Track," and it's still being refined. Its list of "adopters and participants" includes Figma, Adobe, Sketch, Penpot, Framer, Style Dictionary, Tokens Studio, Terrazzo, Zeplin and zeroheight, and it recommends starting to use it in production, especially on new projects, while keeping your setup flexible enough to absorb later changes.

The spec's own cover is just as careful: a Final Community Group Report that it calls "stable." That wording matters. Stable here means the group won't casually break 2025.10, not that a standards body has ratified it.

## The format in plain terms

Token files are JSON. The spec recommends the `.tokens` or `.tokens.json` extension and the media type `application/design-tokens+json`, though tools must also accept `application/json`.

A few rules cover most of what you'll write:

- **Tokens.** An object with a `$value` property is a token.
- **Types.** `$type` is an optional string. If a token doesn't set one, it inherits from the nearest parent group. Tools must not guess a type.
- **Metadata.** `$description`, `$deprecated` (a boolean or an explanatory string) and `$extensions` (keys in reverse domain notation) are all optional.
- **Names.** A name can't start with `$` and can't contain `{`, `}` or `.`.
- **Groups.** An object without `$value` is a group. A group can use `$extends` to inherit another group's tokens, and `$root` names a token that represents the group itself.

Two of those rules deserve a closer look. The spec resolves a token's type in a fixed order: the token's own `$type`, then the type of the token it aliases, then the nearest parent group. If none of those gives a type, the token is invalid, and tools must not infer one from the value. And `$extends` takes a group, never a single token; it deep-merges, so a local token at the same path replaces the inherited one entirely.

Beyond `color` and `dimension`, the format defines `fontFamily`, `fontWeight`, `duration` (a `value` plus `ms` or `s`), `cubicBezier`, `number`, and the composite types `strokeStyle`, `border`, `transition`, `shadow`, `gradient` and `typography`.

Here's a small example in the spec's style:

```json
{
  "color": {
    "$type": "color",
    "brand": {
      "$description": "Primary brand color",
      "$value": {
        "colorSpace": "srgb",
        "components": [0, 0.4, 0.8],
        "hex": "#0066cc"
      }
    },
    "link": { "$value": "{color.brand}" }
  },
  "space": {
    "$type": "dimension",
    "base": { "$value": { "value": 16, "unit": "px" } }
  }
}
```

### Aliases and references

Curly braces create an alias to another token, as in `"{color.brand}"`. Per the spec, curly brace references can only target complete tokens. If you need to reach inside a token, say one component of a color, the format also supports JSON Pointer references with `$ref`, which tools must support. The spec's own example points at a single color component, `#/colors/blue/$value/components/0`. A group's base token is referenced through `$root`, as in `{color.accent.$root}`.

### Colors and dimensions are structured now

Two details trip up people moving from older files. Dimensions are objects with a numeric `value` and a `unit` of `px` or `rem`, and both fields are required, so zero is written `{ "value": 0, "unit": "px" }`. Colors use a `colorSpace` plus `components` array, with optional alpha and a hex fallback. That structure is what lets tokens carry wide-gamut colors instead of only sRGB hex strings.

The spec's color module accepts `srgb`, `srgb-linear`, `hsl`, `hwb`, `lab`, `lch`, `oklab`, `oklch`, `display-p3`, `a98-rgb`, `prophoto-rgb`, `rec2020`, `xyz-d65` and `xyz-d50`. Each entry in `components` is a number or the keyword `none`, and a `none` hue is not the same as a hue of `0`, which matters when colors are interpolated. `alpha` runs from 0 to 1 and defaults to 1 when you leave it out. The optional `hex` fallback must be six digits, so there is no `#rgba` shorthand in it; alpha lives in the `alpha` field instead. Here is an OKLCH token written that way:

```json
{
  "color": {
    "accent": {
      "$type": "color",
      "$value": {
        "colorSpace": "oklch",
        "components": [0.62, 0.19, 265],
        "alpha": 1,
        "hex": "#4c7df7"
      }
    }
  }
}
```

The `hex` value is that OKLCH color converted to sRGB (it sits inside the sRGB gamut, so nothing is clipped). Most colors you pick in OKLCH won't, so let your build tool generate the fallback. If you're working with perceptual color, our guide to [accessible color palettes with OKLCH](/design/accessible-color-with-oklch) pairs well with this.

## Where tools stand

As of December 2026, support is real but incomplete, and it varies by tool and version.

Style Dictionary, one of the reference implementations alongside Tokens Studio and Terrazzo, says it has had first-class DTCG support since version 4. Its [DTCG page](https://styledictionary.com/info/dtcg/) has also noted that the latest format, 2025.10, didn't yet have full support, with the rest planned for a later major version. Read the release notes for the version you actually run.

Figma appears on the FAQ's list of adopters, but how much of the spec its native import and export covers is something to test yourself rather than assume. A round trip with a real file, including descriptions and aliases, will tell you more than any compatibility chart.

Don't treat any tool's marketing claim as proof. Run your own tokens through it and diff the output.

## How to migrate without breaking your build

Most teams already have tokens in some JSON shape. A staged approach keeps risk low.

1. **Inventory your current files.** Note which tools read them: a build script, Style Dictionary, a design tool plugin, a documentation site.
2. **Rename properties.** Move `value`, `type` and `description` to `$value`, `$type` and `$description`. Style Dictionary's DTCG page describes a conversion that does this and moves types from shared parent groups down to individual tokens. It doesn't convert legacy type names, so `size` stays `size` until you change it.
3. **Fix the types.** Replace legacy type names with the spec's, such as `dimension` for lengths.
4. **Convert dimensions.** Change `"16px"` strings into `{ "value": 16, "unit": "px" }` where your toolchain accepts the structured form.
5. **Convert colors.** Move hex strings to `colorSpace` and `components` once every tool in your chain can read them. Keep `hex` as a fallback while you transition.
6. **Validate and diff outputs.** Generate your CSS variables or platform files before and after, and compare them. They should match.

![A six-step migration path: inventory files, rename properties, fix type names, convert dimensions, convert colors, then validate and diff outputs](../../assets/blog/design-tokens-w3c-stable-format-guide-migration-steps.svg)

If one tool in the chain only understands strings, stop at the step it can handle and wait for an update. Partial adoption is fine.

## Why this matters for design systems

A format doesn't make a design system good. Naming, governance and restraint still do the work, which we covered in [building a design system that actually lasts](/design/building-a-design-system-that-lasts). What a shared format changes is the cost of switching tools and of keeping design files and code in agreement.

It also makes trend decisions cheaper. When a seasonal color arrives, like the one in our piece on [Pantone Aqua Splash for 2027](/design/pantone-aqua-splash-2027-designers-guide), you can change a single semantic token and let the alias chain carry it, rather than hunting through files. Typography scales fit the same pattern; see [typography for the web, from first principles](/design/typography-for-the-web) for how to think about them.

## FAQ

### Is the DTCG format a W3C standard?

No. The DTCG FAQ states it isn't on the W3C Standards Track. It's a Community Group specification, and version 2025.10 is its first stable release.

### Do I have to use the `$` prefix?

For 2025.10 compliance, yes: tokens use `$value`, and types and descriptions use `$type` and `$description`. Many existing tools were built on older, unprefixed files, so conversion is a common first step.

### Should I migrate everything now?

The FAQ recommends using the spec in production, especially for new projects. For existing systems, move at the pace your slowest tool allows, and keep a record of which tools read which files.

## Next steps

- Pick one token file and run the property rename on it first.
- Test a round trip between your design tool and your build, including aliases and descriptions.
- Read the format module once, end to end. It's the source of truth, and it's more readable than most specs.
- Check the release notes of each tool in your pipeline before changing color or dimension syntax.
