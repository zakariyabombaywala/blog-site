import type { ImageMetadata } from 'astro';
import type { IconName } from '@/components/ui/icons';
import type { CoverIllustrationName } from '@/components/covers/names';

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

/**
 * A blog post as the UI consumes it. Built from a `blog` collection entry by
 * `toPost()` in src/lib/posts.ts, so components never depend on raw frontmatter.
 */
export interface Post {
  slug: string;
  title: string;
  excerpt: string;
  publishedAt: Date;
  updatedAt?: Date;
  readingTime: number;
  tags: string[];
  author: Author;
  featured: boolean;
  draft: boolean;
  cover?: ImageMetadata;
  coverAlt?: string;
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
