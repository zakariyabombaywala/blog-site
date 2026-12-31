/**
 * Single source of truth for site-wide metadata, navigation and social links.
 * Components read from here instead of hard-coding strings.
 */
import type { IconName } from '@/components/ui/icons';
import type { NavItem, SocialLink } from '@/types';

export const SITE = {
  name: 'Quillyst',
  title: 'Quillyst — Web Development, Performance & AI Guides',
  description:
    'Practical web development guides on Astro, CSS, site speed, and AI tools. Clear tutorials and real-world insights to help you build faster, better websites.',
  author: 'Quillyst',
  /** Author id (src/content/authors.json) used when a post's frontmatter has no `author`. */
  defaultAuthor: 'quillyst',
  /** Homepage headline; `accent` renders in the italic display font. Also on the default social image. */
  headline: { text: 'Ideas, Guides & Stories', accent: 'Worth Your Time.' },
  locale: 'en-US',
  postsPerPage: 6,
  /**
   * Category hubs (homepage + /categories) only list sections with at least this many
   * published posts. Thinner archives stay reachable by URL but are noindex’d so AdSense
   * / Search reviewers don’t land on near-empty “under construction” category pages.
   */
  minListedCategoryPosts: 3,
  /** A tag gets its own /tags/… page (and links to it) once this many posts use it. */
  minTagPosts: 2,
} as const;

/**
 * Color theme. `default` applies to first-time visitors (it ignores the OS setting);
 * once someone uses the theme toggle, their choice is remembered and wins.
 * `browserColors` tint the mobile browser UI (theme-color) to match each theme.
 */
export const THEME = {
  default: 'light',
  browserColors: { light: '#f6f8f4', dark: '#121815' },
} as const satisfies {
  default: 'light' | 'dark';
  browserColors: Record<'light' | 'dark', string>;
};

/**
 * Crawler rules for /robots.txt. Add a group to block a specific bot, e.g.
 * `{ userAgent: 'GPTBot', disallow: ['/'] }`.
 */
/** Paths no crawler needs: the API (newsletter signups). */
const ROBOTS_DISALLOW = ['/api/'];

/**
 * Crawler rules for /robots.txt. A crawler that matches a named group follows only that
 * group and ignores `*`, so every group repeats ROBOTS_DISALLOW.
 *
 * Never disallow /_astro/: it holds the CSS, JavaScript, fonts and images Google needs to
 * render pages. Pages leave search with a `noindex` meta tag instead (see src/pages/robots.txt.ts).
 */
export const ROBOTS: {
  rules: {
    userAgent: string | string[];
    comment?: string;
    allow?: string[];
    disallow?: string[];
  }[];
} = {
  rules: [
    {
      userAgent: '*',
      allow: ['/'],
      disallow: ROBOTS_DISALLOW,
    },
    {
      comment: 'AI assistants and AI search: allowed, so they can read and cite our articles',
      userAgent: [
        'GPTBot',
        'OAI-SearchBot',
        'ChatGPT-User',
        'ClaudeBot',
        'Claude-SearchBot',
        'Claude-User',
        'PerplexityBot',
        'Perplexity-User',
        'Google-Extended',
        'Applebot-Extended',
      ],
      allow: ['/'],
      disallow: ROBOTS_DISALLOW,
    },
  ],
};

/** Dimensions of generated social cards (src/lib/og.ts). */
export const OG_IMAGE_SIZE = { width: 1200, height: 630 } as const;

/** Primary navigation. No "Home" item: the logo links home. */
export const NAV_ITEMS: NavItem[] = [
  { label: 'Blog', href: '/blog' },
  { label: 'Categories', href: '/categories' },
  { label: 'About', href: '/about' },
  { label: 'Hire me', href: '/hire' },
];

/**
 * Freelance promotion. The /hire page, the article call-to-action, the sidebar card and the
 * author card all read from here, so the Upwork link and pitch live in one place.
 */
export const HIRE = {
  /** Author (src/content/authors.json) who is available for hire. */
  authorId: 'zakariya',
  name: 'Muhammad Zakariya',
  role: 'Front-End Tech Lead',
  photo: '/authors/zakariya.webp',
  upworkUrl: 'https://www.upwork.com/freelancers/~01fb216550d992227e',
  /** Digits only, country code included (used for wa.me links). */
  whatsapp: '919825735313',
  pitch: 'Need a fast website like this one?',
  /** Short pitch and checklist for the dark "Work with me" card (HireCTA). */
  cta: {
    summary:
      'I turn Figma designs into fast React, Astro or WordPress sites, and connect them to your CRM and tools.',
    highlights: [
      'Pixel-accurate Figma to code',
      'Fast, SEO-friendly builds',
      'CRM and form integrations',
    ],
    /** One-line version for the compact sidebar card on /blog. */
    short: 'Figma to React, Astro or WordPress, connected to your tools.',
  },
  summary:
    'I build React, Astro and WordPress sites from your Figma designs, then connect them to your CRM and tools so leads and data flow automatically.',
  services: [
    {
      icon: 'layout',
      title: 'Figma to Website',
      description:
        'Pixel-accurate, fully responsive builds in clean code that is easy to maintain.',
    },
    {
      icon: 'zap',
      title: 'Astro Websites',
      description:
        'Very fast sites with strong Core Web Vitals, including WordPress-to-Astro migrations.',
    },
    {
      icon: 'code',
      title: 'React Front-Ends',
      description: 'Component-based interfaces and interactive web apps.',
    },
    {
      icon: 'globe',
      title: 'Custom WordPress',
      description:
        'Custom and child themes, plugin work in PHP and JS, plus Elementor, Kadence, Bricks and Avada builds.',
    },
    {
      icon: 'plug',
      title: 'Automation and Integrations',
      description:
        'GoHighLevel funnels and CRM, Zapier, APIs and webhooks so repetitive tasks run on their own.',
    },
    {
      icon: 'sparkles',
      title: 'Speed and SEO Fixes',
      description:
        'Faster load times, technical SEO, schema markup and conversion-focused landing pages.',
    },
  ],
  reasons: [
    'Your site matches your design in Chrome, Safari and Firefox, on desktop, tablet and phone.',
    'Speed and Core Web Vitals are planned from day one, not patched in later.',
    'One developer end to end: website, backend and automations built to work together.',
    'Clean code and editable sections, so your team can update content without a developer.',
    'Regular progress updates, honest timelines and no surprises.',
  ],
  process: [
    {
      title: 'Review',
      description: 'I go through your design, site or brief and ask the right questions.',
    },
    {
      title: 'Plan',
      description: 'You get a clear plan, timeline and a fixed quote or hourly estimate.',
    },
    {
      title: 'Build',
      description: 'I build in stages and share previews you can check along the way.',
    },
    {
      title: 'Launch',
      description: 'I test on real devices and browsers, then hand over with a walkthrough.',
    },
  ],
  stack: [
    'React',
    'Astro',
    'JavaScript',
    'Tailwind CSS',
    'SCSS',
    'WordPress',
    'PHP',
    'MySQL',
    'Figma',
    'GoHighLevel',
    'Zapier',
    'REST APIs',
  ],
} as const satisfies {
  services: readonly { icon: IconName; title: string; description: string }[];
  [key: string]: unknown;
};

/**
 * Legal pages (/privacy-policy, /terms, /disclaimer, /contact). Update `updated` whenever
 * a policy changes; the pages show it and pass it to the sitemap.
 */
export const LEGAL = {
  operator: HIRE.name,
  country: 'India',
  /** Public contact address. Forward it to your inbox with Cloudflare Email Routing. */
  email: 'contact@quillyst.com',
  updated: '2026-12-31',
  /** GA4 data retention, as set in GA4 → Admin → Data collection → Data retention. */
  analyticsRetention: '14 months',
} as const;

/**
 * Affiliate programmes. Amazon links in articles get this tag automatically at build time
 * (src/lib/affiliate.mjs), plus rel="sponsored" and a disclosure at the top of the article.
 */
export const AFFILIATE = {
  amazonTag: 'quillyst-21',
} as const;

export const SOCIAL_LINKS: SocialLink[] = [
  { label: 'Upwork', href: HIRE.upworkUrl, icon: 'briefcase' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/zakariya-bombaywala/', icon: 'linkedin' },
  { label: 'GitHub', href: 'https://github.com/zakariyabombaywala', icon: 'github' },
  { label: 'RSS feed', href: '/rss.xml', icon: 'rss' },
];

/** Blog archive (/blog) content that is curated by hand rather than computed. */
export const BLOG = {
  /** "Popular:" shortcuts under the search field; each opens search with that query. */
  popularSearches: ['AI agents', 'CSS layout', 'Core Web Vitals'],
  /**
   * "Popular this month" sidebar, in order. The site has no view counts at build time, so
   * update these slugs from GA4 (Reports > Pages and screens) at the start of each month.
   * December 2026: the live posts with the most Google impressions, within the site's topics.
   * Unknown or removed slugs are skipped.
   */
  popular: [
    'gemini-agent-tab-not-showing',
    'astro-islands-in-practice',
    'design-tokens-w3c-stable-format-guide',
    'modern-css-layout-cheatsheet',
    'view-transitions-without-a-framework',
  ],
} as const;

/** Footer columns (Figma "Footer"). Contact and Sitemap stay linked for readers and reviewers. */
export const FOOTER_LINKS: { title: string; links: NavItem[] }[] = [
  {
    title: 'Explore',
    links: [
      { label: 'Blog', href: '/blog' },
      { label: 'Categories', href: '/categories' },
      { label: 'About', href: '/about' },
      { label: 'RSS feed', href: '/rss.xml' },
    ],
  },
  {
    title: 'Work with me',
    links: [
      { label: 'Hire me', href: '/hire' },
      { label: 'Services', href: '/hire#services' },
      { label: 'Upwork profile', href: HIRE.upworkUrl },
      { label: 'Contact', href: '/contact' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy policy', href: '/privacy-policy' },
      { label: 'Terms', href: '/terms' },
      { label: 'Affiliate disclosure', href: '/disclaimer#affiliate-disclosure' },
      { label: 'Sitemap', href: '/sitemap' },
    ],
  },
];
