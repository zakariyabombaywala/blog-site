# Topic clusters

Quillyst builds topical authority in three clusters. Every new article belongs to exactly one
cluster: either the cluster's **pillar** (one comprehensive guide to the cluster's main query) or
a **cluster post** (one specific how-to, comparison or troubleshooting query that links back to
the pillar). Target 8–10 cluster posts per pillar.

The weekly `quillyst-keyword-queue` skill turns these gaps into ranked topics in
`automation/topic-queue.json`; the daily routine takes from that queue in `quillyst-pick-topic` and
appends each new article to its cluster in `quillyst-publish`. Paths are live URLs without a trailing slash.

## 1. Astro and web performance

Main query area: building fast sites with Astro, Core Web Vitals, images, loading and rendering.

- **Pillar:** [/web-development/core-web-vitals-field-guide](/web-development/core-web-vitals-field-guide)
- Cluster posts:
  - /web-development/astro-islands-in-practice
  - /web-development/view-transitions-without-a-framework
  - /web-development/jpeg-xl-browser-support-how-to-use
  - /web-development/fetch-streaming-uploads-browser-support
  - /web-development/upgrade-nextjs-before-december-15
  - /web-development/astro-vs-nextjs-content-sites
  - /web-development/lazy-loading-images-lcp
- Gaps to fill next: an Astro performance pillar-level guide (image optimisation, fonts, hydration
  directives), INP troubleshooting, caching on
  Cloudflare.

## 2. Modern CSS architecture

Main query area: modern CSS layout, new CSS features, colour, typography, design tokens and
accessible UI for developers.

- **Pillar:** [/web-development/modern-css-layout-cheatsheet](/web-development/modern-css-layout-cheatsheet)
- Cluster posts:
  - /web-development/css-anchor-positioning
  - /web-development/css-scroll-driven-animations-baseline
  - /web-development/css-playing-pseudo-class-media-states
  - /design/contrast-color-css-fallback
  - /design/accessible-color-with-oklch
  - /design/typography-for-the-web
  - /design/design-tokens-w3c-stable-format-guide
  - /design/building-a-design-system-that-lasts
  - /design/wcag-2-2-target-size-minimum
  - /design/ada-title-ii-web-design-agency-contractors
  - /design/fluid-typography-css-clamp
  - /web-development/css-nesting-vs-sass
  - /design/popover-api-accessible-menu
  - /design/css-text-wrap-balance-pretty
- Gaps to fill next: container queries, cascade layers, `:has()` patterns, CSS
  custom properties architecture, Tailwind v4 vs plain CSS.

## 3. Practical AI workflows for developers

Main query area: coding assistants, prompts, agents and automation used in real development
work.

- **Pillar:** [/ai/ai-coding-assistants-web-project-guide](/ai/ai-coding-assistants-web-project-guide)
- Cluster posts:
  - /ai/claude-code-hooks-examples
- Note: other existing `ai` posts are consumer topics and are not part of this cluster.
- Gaps to fill next: prompt patterns for refactoring, AI code review checklists, agents for
  repetitive front-end tasks, comparing coding assistants for web developers, testing AI-written
  code.
