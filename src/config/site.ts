/**
 * Single source of truth for site-wide metadata, navigation and social links.
 * Components read from here instead of hard-coding strings.
 */
import type { NavItem, SocialLink } from '@/types';

export const SITE = {
  name: 'Quillyst',
  title: 'Quillyst — Ideas, guides & stories worth your time',
  description:
    'Clear, well-researched articles on the ideas and trends shaping technology, work and everyday life.',
  author: 'Quillyst',
  /** Homepage headline; `accent` renders in the italic display font. Also on the default social image. */
  headline: { text: 'Ideas, guides & stories', accent: 'worth your time.' },
  locale: 'en-US',
  postsPerPage: 6,
} as const;

/**
 * Color theme. `default` applies to first-time visitors (it ignores the OS setting);
 * once someone uses the theme toggle, their choice is remembered and wins.
 * `browserColors` tint the mobile browser UI (theme-color) to match each theme.
 */
export const THEME = {
  default: 'dark',
  browserColors: { light: '#fafafc', dark: '#14151c' },
} as const satisfies {
  default: 'light' | 'dark';
  browserColors: Record<'light' | 'dark', string>;
};

/**
 * Crawler rules for /robots.txt. Add a group to block a specific bot, e.g.
 * `{ userAgent: 'GPTBot', disallow: ['/'] }`.
 */
export const ROBOTS: {
  rules: { userAgent: string; allow?: string[]; disallow?: string[] }[];
} = {
  rules: [
    {
      userAgent: '*',
      allow: ['/'],
      // Search index fragments aren't pages; keep them out of search results.
      disallow: ['/pagefind/'],
    },
  ],
};

/** Dimensions of generated social cards (src/lib/og.ts). */
export const OG_IMAGE_SIZE = { width: 1200, height: 630 } as const;

export const NAV_ITEMS: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Blog', href: '/blog/' },
  { label: 'Topics', href: '/tags/' },
  { label: 'About', href: '/about/' },
];

export const SOCIAL_LINKS: SocialLink[] = [
  { label: 'GitHub', href: 'https://github.com', icon: 'github' },
  { label: 'X', href: 'https://x.com', icon: 'x' },
  { label: 'LinkedIn', href: 'https://linkedin.com', icon: 'linkedin' },
  { label: 'RSS feed', href: '/rss.xml', icon: 'rss' },
];

export const FOOTER_LINKS: { title: string; links: NavItem[] }[] = [
  {
    title: 'Explore',
    links: [
      { label: 'All posts', href: '/blog/' },
      { label: 'Topics', href: '/tags/' },
      { label: 'About', href: '/about/' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'RSS feed', href: '/rss.xml' },
      { label: 'Sitemap', href: '/sitemap/' },
      { label: 'XML sitemap', href: '/sitemap.xml' },
    ],
  },
];
