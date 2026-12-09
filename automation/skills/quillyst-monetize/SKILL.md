---
name: quillyst-monetize
description: >-
  Adds honest Amazon.in affiliate product recommendations to a Quillyst
  article when they help the reader. Use after write-post and before
  seo-check. Income without spam or fake reviews.
---

# Quillyst monetize

## Goal

Earn via Amazon Associates (`quillyst-21` is applied at build time) only when products help the reader and fit policy.

## When to add products

- Categories: web-development, design, ai, technology, productivity, business
- **Never** finance or health; never pure news-only posts
- Only if the reader might buy/choose something relevant
- Prefer topics with real buying intent when still a strong SEO pick

## Rules

1. Link format only: `https://www.amazon.in/dp/<ASIN>` — no `tag=` (build adds tag + `rel="sponsored"`). Disclosure is automatic on site.
2. Verify each product: open amazon.in page (WebFetch); title must match your description. If unverified, drop it.
3. 2–6 products max in a section like `## Products worth considering`
4. 1–2 honest sentences per product (who it suits), from specs or a cited review — never “I tested”
5. **Never** state prices, discounts, star ratings, “bestseller”, “lowest price”, “deal”
6. Affiliate links do **not** count toward the 2–3 external source limit

## When to skip

Nothing relevant or verifiable → skip section entirely. Still proceed to `quillyst-seo-check`.

## After

Re-run awareness: affiliate section must not break SEO checklist (anchors, no spammy CTAs). Then `quillyst-seo-check`.
