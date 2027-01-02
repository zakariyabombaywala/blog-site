---
title: 'CSS text-wrap: balance vs pretty, and When Each One Helps'
description: 'Balance evens out short headings, pretty rescues the last line of a paragraph. The exact rules, the line limits, browser support and the mistakes that make balance do nothing.'
metaTitle: 'CSS text-wrap balance vs pretty: when to use each'
metaDescription: 'CSS text-wrap balance vs pretty: which value goes on headings, which on paragraphs, the six-line limit, Safari and Firefox support, and starter CSS.'
primaryKeyword: 'css text-wrap balance vs pretty'
pubDate: 2027-01-02
category: design
tags: [CSS, Typography, Text Wrap, Web Design]
cover: ../../assets/blog/css-text-wrap-balance-pretty.jpg
coverAlt: 'Two open wooden drawers of a printer cabinet filled with vintage letterpress blocks, wooden letters and metal printing plates'
---

For the CSS text-wrap balance vs pretty question, the short answer is this: put `text-wrap: balance` on headings, captions and other short blocks, and `text-wrap: pretty` on paragraphs. Balance makes every line of a short block roughly the same length. Pretty improves how a paragraph ends, mainly by avoiding a last line with one lonely word on it.

Both are opt-in, and both are ignored by browsers that don't know them, so the downside of adding them is close to zero. The interesting part is where they quietly stop working, and that's most of what follows.

## CSS text-wrap balance vs pretty: what's the difference?

`balance` redistributes words so every line of a short block ends at about the same width, which suits headings and captions of up to six lines or so. `pretty` keeps normal wrapping but improves how a paragraph ends, mainly by avoiding a single stranded word, which suits body text.

Under the hood, browsers normally wrap text greedily: fill the line, break at the last space that fits, start again. It's fast, and it's why a three-line heading often ends in a single word hanging under two full lines.

`balance` changes that for short blocks. [Chrome's documentation](https://developer.chrome.com/docs/css-ui/css-text-wrap-balance) describes the approach as a search for the narrowest width that doesn't add a line, so the block keeps its line count and the lines even out. The box itself doesn't shrink. Only the wrap points move, which matters later when we get to centered cards.

`pretty` is aimed at a different failure. [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/text-wrap-style) describes it as a slower algorithm that favours layout quality over speed, intended for body copy, with orphan reduction as the headline use. In Chrome it also adjusts earlier lines to make room for a better ending. WebKit's implementation, described in its "Better typography with text-wrap: pretty" post, goes further: it looks at every line of the paragraph to improve the rag and cut hyphenation, while Chromium only adjusts the last four lines.

That difference is worth knowing before you compare screenshots across browsers. `pretty` is allowed to behave differently in each engine, because the spec leaves the algorithm to the browser.

![Schematic of the same three-line heading wrapped with auto and with balance: auto leaves a short last line, balance makes the three lines nearly equal](../../assets/blog/css-text-wrap-balance-pretty-line-lengths.svg)

## The stylesheet to start with

Two rules cover most sites. Put them in your global stylesheet (in an Astro project that's usually the file your base layout imports):

```css
/* src/styles/global.css */
h1,
h2,
h3,
h4,
blockquote,
figcaption {
  text-wrap: balance;
}

p,
li {
  text-wrap: pretty;
}
```

`text-wrap` is a shorthand for `text-wrap-mode` and `text-wrap-style`, and `balance` and `pretty` are values of the second one. Writing `text-wrap: balance` is the same as `text-wrap-style: balance`, and it's what most people type.

You can't combine the two on one element, because `text-wrap-style` takes a single keyword. If a component has a heading and a paragraph inside one wrapper, set each on its own element, as in this scoped Astro component:

```astro
---
const { title, excerpt } = Astro.props;
---

<article class="card">
  <h3>{title}</h3>
  <p>{excerpt}</p>
</article>

<style>
  .card h3 {
    text-wrap: balance;
  }
  .card p {
    text-wrap: pretty;
  }
</style>
```

Don't reach for `* { text-wrap: balance }`. Chrome's own guidance warns against applying it globally, because balancing costs extra layout work, and most of your text is either too long for it to apply or doesn't need it.

## When balance does nothing

This is the part that trips people up, because nothing errors. The declaration is valid, DevTools shows it applied, and the text wraps exactly as before.

**The block is too long.** MDN says balancing is only supported for a limited number of lines: six or fewer in Chromium, ten or fewer in Firefox. Past the limit the browser falls back to normal wrapping, so `balance` on a long paragraph is a silent no-op. A heading that wraps to seven lines on a narrow phone will look unbalanced there, even though the same heading balances on a laptop.

**`white-space: nowrap` is in play.** Chrome's documentation notes that `nowrap` conflicts with balancing. A heading that inherits `nowrap` from a utility class or a component reset won't balance until you unset it.

**There's nothing to balance against.** Balancing needs a wrapping constraint. A heading in a container that's wider than the text has no wrap to even out. Setting a `max-inline-size` in `ch` on headings gives the browser a measure to work with, and keeps line length sane on wide screens anyway. The [typography guide](/design/typography-for-the-web) covers how to choose that measure.

**The box is wider than the text.** Since `balance` moves the wrap points and not the box, a centered heading in a bordered card or a coloured banner can look lopsided: the lines are even, but they sit inside a box that's still full width. Chrome's docs raise this as a reason to question balance in containers with visible edges. Centering the text is the quickest way to make it less obvious. If the box must hug the text, that's a layout fix, not a `text-wrap` one.

## Where each value goes

Headings and subheadings are the obvious home for `balance`, and so are blockquotes and image captions. Short centered text such as a hero tagline, a pricing-card title or an alert message benefits the most, since lopsided centered lines are the easiest to spot. Card titles in a grid are worth balancing as well, though balance changes only where lines break. If titles of different lengths push the card bodies out of line, that's a job for subgrid.

Body paragraphs, list items, and longer descriptions get `pretty`. You'll notice it least in wide single-column layouts and most in narrow ones, where one word on the final line is a bigger share of the block. It also helps with fluid type. When you scale headings and body text with [`clamp()`](/design/fluid-typography-css-clamp), the width at which a line breaks moves continuously, and `pretty` keeps the paragraph ending tidy as it does.

Leave the default (`auto`) on code blocks, table cells with short values, buttons, navigation and anything that animates its width. MDN also lists `stable`, meant for `contenteditable` regions so the lines before the cursor don't re-wrap while someone types. It's rarely needed outside editors.

![Decision flow: short block of text gets balance, body paragraph gets pretty, editable area gets stable, everything else stays auto](../../assets/blog/css-text-wrap-balance-pretty-which-value.svg)

## Browser support for balance and pretty

`balance` is the safe one. Chrome's documentation lists it from Chrome 114 and Edge 114, Firefox 121 and Safari 17.5, and MDN marks `text-wrap-style` as Baseline 2024, newly available since October 2024.

`pretty` has a shorter history. Chrome and Edge got it in 117, and WebKit's "WebKit Features in Safari 26.0" post says Safari 26.0 adds support for it. [web.dev's September 2025 platform roundup](https://web.dev/blog/web-platform-09-2025) confirms Chrome and Edge 117 and still listed Firefox as unsupported, so check the MDN compatibility table before you promise anyone the same paragraph endings everywhere.

| Value     | Chrome / Edge | Firefox                            | Safari | Line limit for balance                 |
| --------- | ------------- | ---------------------------------- | ------ | -------------------------------------- |
| `balance` | 114           | 121                                | 17.5   | 6 lines (Chromium), 10 lines (Firefox) |
| `pretty`  | 117           | Not supported (web.dev, Sept 2025) | 26     | Not limited by a line count            |

You don't need `@supports` for either. A browser that doesn't recognise a value drops the declaration and wraps as usual, which is exactly the fallback you want: nobody loses content, and the text is a little less polished. Reach for `@supports (text-wrap: balance)` only when another rule depends on the balance being there, such as a tighter `max-inline-size` you'd only want with balanced text.

If you've been fixing orphans by hand with a non-breaking space between the last two words (`last&nbsp;word`), keep those in copy where an orphan would be embarrassing, like a hero line. They work in every browser, and they don't conflict with `pretty`.

## Does either one cost you anything?

MDN says `pretty` has a negative effect on performance and recommends it for longer body text where layout matters more than speed. For `balance`, it says the impact is negligible for headings, captions and blockquotes because of the line limit. WebKit's post adds that its cost depends on paragraph length, and a slowdown would only show up in paragraphs hundreds or thousands of lines long.

Nothing in those sources gives a benchmark you should quote, so treat this as a reason not to be careless rather than a number. Apply `pretty` to text elements, not to a wrapper around a 400-line legal document, and leave it off anything that re-wraps continuously during an animation.

## FAQ

### Can I use text-wrap balance and pretty on the same element?

No. Both are values of `text-wrap-style`, which takes one keyword, so the last declaration wins. Put `balance` on the heading and `pretty` on the paragraph next to it.

### Does Tailwind have classes for these?

Yes. Tailwind's text-wrap utilities include `text-balance` and `text-pretty`, which set the matching `text-wrap` value. The same rules apply: use `text-balance` on headings and captions, and don't put it on long copy.

### Is text-wrap balance the same as adding a line break to the heading?

No. A `<br>` breaks the line at every screen width, including phones where that break makes things worse. `balance` recalculates the breaks for whatever width the heading has, and it never adds lines to do it.

## Add the two rules and check one heading

Paste the two rules from the stylesheet section into your global CSS. Then find your longest heading, narrow the window until it wraps to seven lines, and see what the fallback looks like at that size. For the wider CSS picture these two properties fit into, the [modern CSS layout cheatsheet](/web-development/modern-css-layout-cheatsheet) is the place to go next, and the rest of our [design articles](/design) cover type and spacing decisions around it.
