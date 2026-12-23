---
title: 'The CSS :playing Pseudo-Class and Its Media State Siblings Are Now in Every Browser'
description: 'Chrome 158 completed browser support for seven media state pseudo-classes. Here is what each one matches, how to use them, and where they still fall short.'
metaTitle: 'CSS :playing Pseudo-Class: Style Video and Audio by State'
metaDescription: 'The CSS :playing pseudo-class and six siblings now work in Chrome, Firefox and Safari. See what each matches, with examples and fallback tips.'
primaryKeyword: 'css :playing pseudo-class'
pubDate: 2026-12-19
category: web-development
tags: [CSS, Browsers, Video, Selectors]
cover: ../../assets/blog/css-playing-pseudo-class-media-states.jpg
coverAlt: 'A laptop screen showing a video editor with a preview window, play controls and a timeline, representing styling media elements by playback state'
---

The CSS :playing pseudo-class matches an `<audio>` or `<video>` element while it is playing, so you can restyle it without JavaScript event listeners. It is one of seven media state selectors that became Baseline Newly available in November 2026, once Chrome 158 joined Firefox and Safari.

That list covers `:playing`, `:paused`, `:seeking`, `:buffering`, `:stalled`, `:muted` and `:volume-locked`. Until now, reacting to any of these states meant listening for `play`, `pause`, `waiting` and similar events, then toggling a class by hand.

## Key takeaways

- The seven selectors match `<audio>` and `<video>` by playback and volume state.
- Per [web.dev's November 2026 platform roundup](https://web.dev/blog/web-platform-11-2026), Chrome 158 added support, joining Firefox and Safari.
- `:buffering` and `:stalled` are subsets of `:playing`, so they stack on top of it.
- They are Baseline Newly available, not Widely available. Plan a fallback for older browsers.

## What does the CSS :playing pseudo-class match?

`:playing` matches a playable element that is currently playing its media resource. [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/:playing) adds an important detail: an element also counts as playing when it has temporarily stopped for reasons other than user intent, such as buffering or stalling. In other words, `:playing` means "the user wants this to be playing", not "frames are moving right now".

```css
video:playing {
  outline: 3px solid seagreen;
}
```

The inverse is `:paused`, which matches a playable element that is not playing. Because the two are complementary, you rarely need both on one rule. Style the default state normally, then override it with one of them.

## The seven media state pseudo-classes at a glance

| Selector         | Matches when                                                                 |
| ---------------- | ---------------------------------------------------------------------------- |
| `:playing`       | The element is playing, including while buffering or stalled                 |
| `:paused`        | The element is not playing                                                   |
| `:seeking`       | The user asked for a new position and the element has not reached it yet     |
| `:buffering`     | Playback cannot continue because there is not enough data yet                |
| `:stalled`       | Data was requested but nothing has arrived for some time (browser-dependent) |
| `:muted`         | The element can make sound but is muted                                      |
| `:volume-locked` | The OS or browser, not the page, controls the volume                         |

These definitions follow MDN's reference pages for each selector, and both the Selectors Level 4 and HTML specifications define them. Note that `:muted` and `:volume-locked` describe different things: a muted element is one the page can unmute, while a volume-locked element is controlled by the user's device or browser.

## How do buffering and stalled relate to playing?

This is the part that trips people up. MDN states that if `:buffering` matches an element, `:playing` matches it too. The same is true for `:stalled`. So a spinner rule should be more specific than a general "playing" rule, or the two will fight.

```css
video:playing {
  opacity: 1;
}

video:buffering {
  opacity: 0.7;
}
```

Both rules match a buffering video. The second wins because it comes later with equal specificity. If you reorder them, the buffering style disappears. Keep the narrower states after the broader ones.

The difference between the two narrow states is timing. Buffering means the element is loading data but does not yet have enough to continue. Stalled means it expected data and nothing arrived for a while, which MDN describes as roughly three seconds, though the exact time depends on the browser.

`:seeking` is separate. MDN notes that a seeking element is not loading data, it is skipping to a new position, so it is different from buffering.

## Practical patterns

### Hide a play overlay while playing

The motivating example in Chrome's intent to ship was hiding a large play button overlay while the media is playing. With a wrapper, you can do it in a few lines:

```css
.player .overlay {
  opacity: 1;
  transition: opacity 0.2s;
}

.player:has(video:playing) .overlay {
  opacity: 0;
  pointer-events: none;
}
```

The `:has()` selector lets the wrapper react to the state of the video inside it. The Chrome intent notes that this does not mean you can build full custom controls in CSS alone. You still need script to call `play()` and `pause()`.

### Show a muted indicator

MDN's own example outlines muted and unmuted videos differently. A more useful version marks a muted autoplay clip so users know to turn sound on:

```css
video:muted + .sound-hint {
  display: block;
}
```

### Respect volume locks

`:volume-locked` is the odd one out. According to MDN, an element in that state cannot be muted, unmuted or have its volume changed by JavaScript, because the lock is an operating system or browser preference. Use it to hide a custom volume slider that would do nothing:

```css
video:volume-locked ~ .volume-slider {
  display: none;
}
```

## Browser support and fallbacks (as of December 2026)

The selectors are Baseline Newly available since November 2026, according to the [web-features explorer](https://web-platform-dx.github.io/web-features-explorer/features/media-pseudos). That listing gives Chrome 158, Edge 158, Firefox 150 and Safari 15.4 as the first versions with support, and expects Widely available status in May 2029. web.dev cautions that its compatibility data comes from MDN and may lag very recent releases, so check the live tables before depending on exact version numbers.

Because the status is "newly", some visitors are on older browsers. Treat these selectors as progressive enhancement:

1. **Use them for polish, not function.** A dimmed buffering state is nice. A missing pause button is a bug.
2. **Keep the default state valid without them.** A browser that does not understand a pseudo-class drops the whole rule, so the base styles must stand alone.
3. **Do not put them in a selector list.** An unknown pseudo-class invalidates the entire list. Write `video:playing` and `.is-playing` as separate rules.
4. **Keep the JavaScript class for now** if analytics or logic already depends on it, and remove it once your support targets allow.

You can also test support with `@supports selector(:playing)` and layer enhanced styles inside it.

## FAQ

### Is :playing the same as :not(:paused)?

Nearly, but not by definition. Both describe an element that is not in the paused state, so for ordinary playback they agree. Prefer `:playing` for readability, and remember it stays true during buffering and stalling.

### Can I style the native controls with these selectors?

No. They match the media element itself, so you can change its outline, opacity, filters or the look of sibling elements. They do not reach inside the browser's built-in control bar.

### Do they work on elements other than video and audio?

They are defined for playable elements, which means `<audio>` and `<video>`. Other elements never match.

## A quick testing checklist

Because these states depend on real media behavior, test them in a browser rather than guessing. Open DevTools, throttle the network to a slow profile and start a video to see `:buffering` and `:stalled` in action. Drag the seek bar to a part that has not loaded to trigger `:seeking`. Toggle the mute control to watch `:muted` flip. For `:volume-locked`, you may not be able to reproduce it on a desktop at all, since it depends on the device and browser preference, so write the rule defensively and make sure nothing breaks if it never matches.

You can also drive the real element from the console with `video.play()`, `video.pause()` and `video.currentTime = 30`, then watch which rules apply.

## What to do next

Pick one place where you toggle a class on `play` or `pause` today and replace it with `:playing` or `:paused`, wrapped so older browsers still get a sensible default. If you like moving logic out of JavaScript and into the platform, these related Quillyst guides follow the same idea: [scroll-driven animations](/web-development/css-scroll-driven-animations-baseline), [A Modern CSS Layout Cheatsheet](/web-development/modern-css-layout-cheatsheet) and [View Transitions without a framework](/web-development/view-transitions-without-a-framework). More practical browser-feature guides live in [Web Development](/web-development).
