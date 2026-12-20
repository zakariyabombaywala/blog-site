---
title: 'ADA Title II and Web Design Agencies: What Contractors Building Government Sites Must Deliver by April 2027'
description: 'The ADA Title II web rule does not bind agencies directly, but it lands on them through contracts. Here is what to deliver, what to promise, and what to put in writing.'
metaTitle: 'ADA Title II Web Design Agency Requirements: 2027 Guide'
metaDescription: 'ADA Title II web design agency work for government clients must meet WCAG 2.1 AA by April 2027. See deadlines, contract clauses, exceptions and a checklist.'
primaryKeyword: 'ada title ii web design agency'
pubDate: 2026-12-20
category: design
tags: [Accessibility, WCAG, Web Design, Compliance]
cover: ../../assets/blog/ada-title-ii-web-design-agency-contractors.jpg
coverAlt: 'Designer workspace with a laptop showing HTML and CSS code beside a large monitor displaying a web page layout, representing agency work on accessible websites'
---

If you run an ADA Title II web design agency project for a city, county, school district or state agency, the site and any mobile app you build must meet WCAG 2.1 Level AA. The deadline is April 26, 2027 for governments serving 50,000 or more people, and April 26, 2028 for smaller ones. The legal duty sits with the government, but it will reach you through the contract.

That is the part many agencies miss. This guide covers who the rule applies to, what clients will now ask you to sign, which content is exempt, and what to deliver so your work holds up. It reflects the rule as of December 2026. It is general information, not legal advice.

## What the Title II web rule requires

The Department of Justice rule sets one technical standard: [WCAG 2.1 Level AA](https://www.ada.gov/resources/web-rule-first-steps/) for the web content and mobile apps of state and local governments. It covers text, images, sound, video and documents that a public entity provides or makes available.

The compliance dates were pushed back a year. According to the [DOJ fact sheet](https://www.ada.gov/resources/2024-03-08-web-rule/), an Interim Final Rule published in the Federal Register on April 20, 2026 extended them, and the current dates are:

| Public entity                | Compliance deadline |
| ---------------------------- | ------------------- |
| Population of 50,000 or more | April 26, 2027      |
| Population under 50,000      | April 26, 2028      |
| Special district governments | April 26, 2028      |

Population is counted from Census data, not from how many employees an agency has or how many people use a site. Private businesses are not covered by Title II, so this rule is about public-sector clients.

## Does the ADA Title II web rule apply to web design agencies?

Title II regulates public entities, not agencies. But the DOJ says a government cannot hand off its responsibility. A public entity must make sure that any content or app a vendor or contractor provides meets WCAG 2.1 AA, and the DOJ's own example of covered content is a page that a web design company maintains for a county.

In plain terms: the rule does not name you, but your client is liable for your output. Expect that liability to be passed back down through contract terms.

## What clients will ask you to sign

The DOJ's guidance for governments suggests contract practices that you should expect to see in procurement documents:

- Accessibility information requested before the contract is signed.
- Warranties that deliverables conform to WCAG 2.1 AA.
- Indemnification if the work does not conform.

Treat each of these as a delivery requirement, not boilerplate. A warranty is only as good as your ability to show your work, so agree up front how conformance will be tested, by whom, and what happens when an issue is found after launch. Scope maintenance explicitly: a site that passes at launch can fail six months later when the client's staff upload an untagged PDF or a new banner with low contrast.

## Which content is exempt

The rule has five exceptions, and the DOJ says exceptions do not remove the duty to provide effective communication, such as an accessible format on request:

1. **Archived web content**, only if it meets the rule's definition: it existed before the deadline, is kept for reference or records, is clearly labeled as archived, and is not changed.
2. **Preexisting conventional documents** (PDFs, word processing files, presentations, spreadsheets) posted before the deadline. This does not cover documents people need to use a service.
3. **Content from truly unaffiliated third parties**, such as public comments on a social post. It does not cover content posted on the government's behalf.
4. **Individualized, password-protected documents** about a specific person, property or account.
5. **Preexisting social media posts.**

Do not build a project plan around the exceptions. New pages, new forms and any document that is still in active use are in scope. The rule also allows for fundamental alteration and undue burden defenses, but the government carries the burden of proving them, so they are not something an agency should count on in a statement of work.

## A WCAG 2.1 AA delivery checklist for designers

Design is where many failures begin, long before development. These are the 2.1 AA items that most often come back as defects in a design file:

- **Text contrast.** Normal text needs at least 4.5:1 against its background. Large text, defined as 18 point or 14 point bold, needs 3:1, per [W3C's explanation of 1.4.3](https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html). Check brand colors early, because a client's logo palette often fails. If you work in OKLCH, [accessible color with OKLCH](/design/accessible-color-with-oklch) shows a more predictable way to build ramps.
- **Non-text contrast.** Input borders, icons that carry meaning and focus indicators need 3:1 against neighboring colors (1.4.11).
- **Color alone.** Errors, links and status cannot rely on color as the only signal (1.4.1).
- **Visible focus.** Every interactive element needs a clear keyboard focus state in your designs, not just the default browser ring (2.4.7).
- **Labels and errors.** Visible labels on every field, and error text that says what went wrong and how to fix it (3.3.1, 3.3.2, 3.3.3).
- **Zoom and reflow.** Layouts must work at 200% zoom and reflow to a 320 CSS pixel width without two-dimensional scrolling (1.4.4, 1.4.10).
- **Media.** Captions for prerecorded video with speech (1.2.2).

Then build these checks into your system. A tokenized palette and documented component states make conformance repeatable, which is the same logic behind [a design system that lasts](/design/building-a-design-system-that-lasts).

## Should you design to WCAG 2.2 instead?

The legal target is 2.1 AA, but designing to 2.2 costs little and protects you. WCAG 2.2 adds nine success criteria, including Target Size (Minimum), Dragging Movements and Accessible Authentication (Minimum), and removes the obsolete 4.1.1 Parsing criterion. If a client or a European customer asks for 2.2, you will already be there. The 24 by 24 pixel minimum is covered in [WCAG 2.2 target size](/design/wcag-2-2-target-size-minimum). Just be clear in your contract which version you are warranting, so a 2.2 extra is not mistaken for a 2.2 guarantee.

## What to put in your proposal and statement of work

- Name the standard: WCAG 2.1 Level AA, and state any extras (such as 2.2) as goals, not warranties.
- List the pages, templates, forms and documents that are in scope, and who remediates client-supplied PDFs.
- Describe testing: automated scans, keyboard-only review and screen reader checks, and who signs off.
- Agree on how defects found after launch are reported and how fast they are fixed.
- Document client responsibilities, such as writing alt text and captioning new media, so content added later does not become your liability.
- Cap indemnification to something your insurer will accept before you sign.

## Next steps

1. Find out which of your public-sector clients fall under the April 2027 deadline and which under 2028, using Census population.
2. Audit your current templates against the checklist above, starting with contrast and focus states.
3. Add an accessibility statement and a testing record to every handoff, so you can show how the work was done.
4. Review your standard contract for warranty and indemnification language before the next renewal.

## FAQ

### What happens if my agency's site fails WCAG 2.1 AA?

The rule makes the public entity responsible, so the client is the one exposed. The DOJ notes that minor noncompliance with minimal impact on access may not violate the rule, but the government must show that. In practice, expect the client to look to you for fixes under the warranty in your contract.

### Is a PDF or document I deliver covered?

Documents posted after the compliance date are in scope. Only conventional documents posted before the deadline, and not used to access a service, fall under the preexisting-document exception.

### Does the rule apply to my private-sector clients?

Not through Title II, which covers state and local governments. Private businesses may still face accessibility claims under other parts of the ADA, so many agencies apply the same WCAG baseline to every client.
