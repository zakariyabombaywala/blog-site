import type { ImageMetadata } from 'astro';
import type { IconName } from '@/components/ui/icons';
import type { CoverIllustrationName } from '@/components/covers/names';
import type { FaqItem } from '@/lib/faq';

export interface NavItem {
  label: string;
  href: string;
}

export interface SocialLink extends NavItem {
  icon: IconName;
}

export interface Author {
  id: string;
  name: string;
  role: string;
  bio: string;
  /** Initials-based avatar is rendered when no image is provided. */
  avatar?: string;
  links: Partial<Record<'github' | 'linkedin' | 'upwork' | 'website', string>>;
}

export interface Category {
  /** URL slug, e.g. `web-development`. */
  id: string;
  name: string;
  description: string;
  /** Optional `<title>` text; falls back to `name` when omitted. */
  metaTitle?: string;
  /** Optional meta description; falls back to `description` when omitted. */
  metaDescription?: string;
  illustration: CoverIllustrationName;
  hue: number;
  /** When false, excluded from category hubs even if it has posts. */
  active: boolean;
  /** Paragraphs introducing the category on its page. */
  intro: string[];
}

export interface CategorySummary extends Category {
  count: number;
}

/**
 * A blog post as the UI consumes it. Built from a `blog` collection entry by
 * `toPost()` in src/lib/posts.ts, so components never depend on raw frontmatter.
 */
export interface Post {
  slug: string;
  /** Canonical path: /<category>/<slug>/. */
  url: string;
  title: string;
  excerpt: string;
  /** SEO `<title>` / Open Graph title. */
  metaTitle: string;
  /** SEO meta description. */
  metaDescription: string;
  publishedAt: Date;
  updatedAt?: Date;
  readingTime: number;
  wordCount: number;
  /** Q&A pairs from the article's "## FAQ" section (src/lib/faq.ts). */
  faq: FaqItem[];
  /** True when the article links to Amazon (or another affiliate programme). */
  hasAffiliateLinks: boolean;
  category: Category;
  tags: string[];
  author: Author;
  featured: boolean;
  draft: boolean;
  cover?: ImageMetadata;
  /** Descriptive alt for the article cover (required in frontmatter). */
  coverAlt: string;
  illustration?: CoverIllustrationName;
  /** Hue (0–360) for the generated gradient cover when there is no image. */
  coverHue: number;
}

export interface TagSummary {
  name: string;
  slug: string;
  count: number;
}

export interface Heading {
  depth: number;
  slug: string;
  text: string;
}
