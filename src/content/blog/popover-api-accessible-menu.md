---
title: 'Build an Accessible Dropdown Menu with the Popover API'
description: 'The popover attribute handles opening, closing and focus return for you. Here is the markup, the small script and the ARIA choices that finish an accessible dropdown.'
metaTitle: 'Popover API Dropdown Menu: Accessible Build Guide'
metaDescription: 'Build a popover API dropdown menu that works with keyboard and screen reader: markup, arrow keys, anchor positioning, and when role="menu" is wrong.'
primaryKeyword: 'popover api dropdown menu'
pubDate: 2026-12-26
category: design
tags: [Popover API, Accessibility, HTML, CSS]
cover: ../../assets/blog/popover-api-accessible-menu.jpg
coverAlt: 'Close-up of a dark code editor showing colourful HTML and SVG markup at a slight angle, representing hand-written popover menu markup'
---

A popover API dropdown menu needs three things: a button with `popovertarget`, a list with the `popover` attribute placed right after it, and a few lines of script for `aria-expanded` and arrow keys. The browser then handles opening, light dismiss, Escape and focus return, which used to be the bulk of every custom dropdown.

What it doesn't hand you is the decision that matters most for accessibility: whether your list is a menu in the ARIA sense, or just a group of links that happens to open on click. Most dropdowns on websites are the second kind, and getting that wrong is how a "native" dropdown ends up worse than a plain one.

## How do you build a dropdown menu with the Popover API?

Put a `<button>` with a `popovertarget` attribute next to an element that has the `popover` attribute, and keep the popover immediately after the button in the DOM. Clicking the button toggles the popover. Pressing Escape or clicking outside closes it, and focus goes back to the button.

```html
<nav aria-label="Main">
  <button type="button" class="menu-button" popovertarget="docs-menu" aria-expanded="false">
    Docs
  </button>
  <ul id="docs-menu" class="menu" popover>
    <li><a href="/guide">Guide</a></li>
    <li><a href="/api">API reference</a></li>
    <li><a href="/changelog">Changelog</a></li>
  </ul>
</nav>
```

Two details in there are deliberate. The `aria-expanded="false"` starts the button in a known state for the script below. And the list is a real `<ul>` of real links, not a `<div>` stack with click handlers, so it keeps its list semantics and works with middle-click, "open in new tab" and no JavaScript at all.

## What the browser does for you

A bare `popover` attribute gives the element `popover="auto"` behaviour. According to [MDN's guide to using the Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API/Using), auto popovers close when the user clicks outside them or presses Esc, and usually only one is open at a time (nested ones are the exception). The element renders in the top layer, so you don't fight `z-index` or an ancestor's `overflow: hidden`.

Focus is handled as well. When the popover opens, the focusable elements inside it follow the invoker in the tab order, and closing with Esc returns focus to the invoker. That only lines up with what a screen reader announces if the popover sits right after its button in the source, which is why the markup above never moves it to the end of `<body>`.

The API is also safe to rely on now. MDN lists it as [Baseline 2025, newly available](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API), working in the current versions of all major browsers since January 2025. If you must support older ones, check `Object.hasOwn(HTMLElement.prototype, 'popover')` and leave the list as plain visible links when it's false.

## What you still have to write

Browsers expose the expanded state on the invoker automatically, but an explicit `aria-expanded` is a belt-and-braces choice, and it gives you a CSS hook for the pressed style. MDN is explicit that `popovertarget` doesn't set `aria-controls` or `aria-haspopup` for you either. Add `aria-haspopup` only if the popover really is a widget such as a menu, which is the next section's question.

The `toggle` event fires after the state changes and carries `newState`, so it's the right hook. (`beforetoggle` fires first and can be cancelled, and it carries both `oldState` and `newState`. Use `toggle` because it fires once the change has happened.)

```js
const button = document.querySelector('.menu-button');
const menu = document.getElementById('docs-menu');

menu.addEventListener('toggle', (event) => {
  button.setAttribute('aria-expanded', String(event.newState === 'open'));
});
```

One trap: `showPopover()` and `hidePopover()` can throw when the popover isn't in the expected state, for example when you call them inside a `beforetoggle` handler while another popover is changing state. Guard hand calls with `menu.matches(':popover-open')`.

## Is it a menu, or just links?

Here's my position: if the items are links to pages, don't use `role="menu"`. The ARIA menu role promises desktop-application behaviour: a single tab stop, arrow keys between items, Home and End, type-ahead. A screen reader that sees `role="menu"` switches into a mode that expects exactly that, so if you haven't built it, the user gets a worse experience than with plain links.

The W3C's own [disclosure navigation example](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/) makes the same call. It says it doesn't use the menu role "because it does not provide the complex functionality", and notes that typical site navigation doesn't need all the keyboard interactions of the menu pattern. A button with `aria-expanded` that reveals a list of links is the right shape for a site navigation dropdown.

Use `role="menu"` and `role="menuitem"` for a list of commands, such as Rename, Duplicate and Delete in an app toolbar. Then you also owe the user the full keyboard model, and `aria-haspopup="menu"` on the trigger.

![Decision flow: links to pages get a button with aria-expanded and a popover list; commands get role menu with arrow keys; a blocked page behind means a dialog](../../assets/blog/popover-api-accessible-menu-which-markup.svg)

## Add arrow keys without taking over Tab

For a link dropdown, Tab alone already works: the links join the tab order right after the button. Arrow keys are an optional extra, and the disclosure example lists them as optional too. They make a long list quicker to move through, and they cost about twenty lines.

```js
button.addEventListener('keydown', (event) => {
  if (event.key !== 'ArrowDown') return;
  event.preventDefault();
  if (!menu.matches(':popover-open')) menu.showPopover();
  items()[0]?.focus();
});

menu.addEventListener('keydown', (event) => {
  const list = items();
  const i = list.indexOf(document.activeElement);
  const target = {
    ArrowDown: list[(i + 1) % list.length],
    ArrowUp: list[(i - 1 + list.length) % list.length],
    Home: list[0],
    End: list.at(-1),
  }[event.key];
  if (!target) return;
  event.preventDefault();
  target.focus();
});

const items = () => [...menu.querySelectorAll('a[href], button:not([disabled])')];
```

Notice what's missing: no Escape handler, no focus trap, no click-outside listener. All three are native. Don't add a handler for Tab either, because leaving the menu with Tab is correct. The popover does stay open until the user presses Esc or clicks outside, so if you want it to close when focus leaves, add a `focusout` listener that calls `menu.hidePopover()` when `event.relatedTarget` is outside both the button and the menu.

If the list is a true command menu, add `role="menu"` to the list, `role="menuitem"` to each item, and `aria-haspopup="menu"` to the button. The newer `focusgroup` attribute is meant to replace this kind of script with native arrow-key handling, but it's too new to rely on, so keep the script and feature-detect before dropping it.

## Position it with CSS anchor positioning

A popover opens in the top layer, centred in the viewport by default, so it needs positioning to hang under its button. CSS anchor positioning does that without measuring anything in JavaScript. For a dropdown it's a handful of declarations.

```css
.menu-button {
  anchor-name: --menu-button;
}

.menu {
  margin: 0;
  position-anchor: --menu-button;
  position-area: block-end span-inline-end;
  margin-block-start: 0.25rem;
  position-try-fallbacks: flip-block, flip-inline;
}

.menu a {
  display: block;
  min-block-size: 44px;
  padding: 0.6rem 0.75rem;
}

.menu-button[aria-expanded='true'] {
  background: #e9e6fc;
}
```

The `margin: 0` matters because the browser's default popover styles centre the element with auto margins. `position-try-fallbacks` flips the menu above the button when there's no room below, which is the part people used to reach for a positioning library to get. `position-area` is newer than the popover attribute, so check the support table on MDN against your audience before relying on it. On anything older the menu simply opens centred, still usable.

Whatever colour you give the pressed button, check its contrast against the text; our [OKLCH colour guide](/design/accessible-color-with-oklch) shows how to build steps that pass.

The 44px minimum height on each link is a touch-target choice. WCAG 2.2 only requires 24 by 24 pixels, and our [target size explainer](/design/wcag-2-2-target-size-minimum) covers where that line sits, but menu rows are cheap to make bigger.

## Popover or dialog?

Don't pick by how it looks. Pick by whether the rest of the page should still be usable. Popovers don't make the rest of the page inert, so use a modal `<dialog>` when the page behind must be blocked. The two overlap, and `<dialog popover>` is valid markup if you want both.

| Need                                 | Use                                    |
| ------------------------------------ | -------------------------------------- |
| Dropdown, tooltip, filter panel      | `popover` on a list or `<div>`         |
| Page behind must be inert and dimmed | `<dialog>` with `showModal()`          |
| Dialog semantics but light dismiss   | `<dialog popover>`                     |
| Several panels open at once          | `popover="manual"`, you manage closing |

A `popover` on a plain `<div>` maps to the `group` role, so give it a role or use a semantic element when the content needs one. A `<ul>` of links, as above, already says what it is.

## FAQ

### Can I use commandfor instead of popovertarget?

Both do the same job for popovers, and MDN shows `commandfor` with `command="show-popover"`. `popovertarget` has the longer track record, so it's the safer default today.

### Does the Popover API replace Floating UI?

For a simple dropdown, yes. If you need collision handling beyond flipping, such as shifting along an edge with custom padding, keep the library.

### Will the popover break my page layout?

No. It renders in the top layer, outside normal flow, so it doesn't push grid or flex siblings around. Our [modern CSS layout cheatsheet](/web-development/modern-css-layout-cheatsheet) covers the layout side, and the [design category](/design) has more accessible UI guides.

## Where to start

Start with the link version: one button, one list, the `toggle` listener. Tab through it with the screen off, then with a screen reader. Add arrow keys only if the list is long enough to need them.
