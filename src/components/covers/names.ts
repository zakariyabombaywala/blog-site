/**
 * Topic illustrations available as post covers. Set one in a post's frontmatter with
 * `illustration: <name>`; the artwork lives in src/components/covers/<Name>.astro.
 */
export const COVER_ILLUSTRATIONS = [
  'islands',
  'css-layout',
  'web-vitals',
  'oklch',
  'typography',
  'view-transitions',
  'design-system',
  'anchor-positioning',
] as const;

export type CoverIllustrationName = (typeof COVER_ILLUSTRATIONS)[number];
