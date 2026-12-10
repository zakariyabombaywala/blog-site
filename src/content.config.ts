/**
 * Content collections. Frontmatter is validated against these schemas at build time,
 * so a typo in a post fails the build instead of shipping a broken page.
 */
import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { COVER_ILLUSTRATIONS } from './components/covers/names';

const blog = defineCollection({
  // Each file in src/content/blog becomes an entry; its id (file name) is the URL slug.
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/blog' }),
  schema: ({ image }) =>
    z.object({
      /** On-page H1 and card title. */
      title: z.string().max(120),
      /** On-page summary and card excerpt. */
      description: z.string().max(240),
      /** `<title>` / Open Graph title — must differ from `title`. */
      metaTitle: z.string().max(120),
      /** Meta description — must differ from `description`. */
      metaDescription: z.string().max(240),
      /** Main search query this post targets (set by quillyst-rank-plan; checked by check:articles). */
      primaryKeyword: z.string().max(80).optional(),
      pubDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      /** Author id from authors.json; omit it to publish as SITE.defaultAuthor (the site itself). */
      author: reference('authors').optional(),
      /** One category per post; it is also the first URL segment: /<category>/<slug>/. */
      category: reference('categories'),
      tags: z.array(z.string()).min(1),
      featured: z.boolean().default(false),
      /** Drafts render in `pnpm dev` but are excluded from production builds. */
      draft: z.boolean().default(false),
      /** Animated topic illustration (src/components/covers) used when there is no `cover` image. */
      illustration: z.enum(COVER_ILLUSTRATIONS).optional(),
      /** Optional cover image, path relative to the post file. */
      cover: image().optional(),
      /**
       * Descriptive alt text for the article cover (photo, illustration, or category fallback).
       * Required so Google and assistive tech can understand the image in context.
       */
      coverAlt: z.string().min(1).max(240),
      /** Hue (0–360) that tints the illustration or generated gradient cover. */
      coverHue: z.number().int().min(0).max(360).optional(),
    }),
});

const authors = defineCollection({
  loader: file('./src/content/authors.json'),
  schema: z.object({
    name: z.string(),
    role: z.string(),
    bio: z.string(),
    avatar: z.string().optional(),
    /** Profiles shown on the author card. */
    links: z
      .object({
        github: z.url().optional(),
        linkedin: z.url().optional(),
        upwork: z.url().optional(),
        website: z.url().optional(),
      })
      .default({}),
  }),
});

/**
 * Site sections. The id is the URL slug (/web-development/...), so keep it short, lowercase
 * and different from every top-level page (blog, tags, about, ...). Only categories with
 * published posts get a page.
 */
const categories = defineCollection({
  loader: file('./src/content/categories.json'),
  schema: z.object({
    name: z.string(),
    /** On-page category summary. */
    description: z.string(),
    /** Optional `<title>` text; falls back to `name` when omitted. */
    metaTitle: z.string().max(120).optional(),
    /** Optional meta description; falls back to `description` when omitted. */
    metaDescription: z.string().max(240).optional(),
    /** Cover for posts in this category that set no `illustration` or `cover`. */
    illustration: z.enum(COVER_ILLUSTRATIONS),
    /** Default cover tint (0–360) for posts in this category that set no `coverHue`. */
    hue: z.number().int().min(0).max(360),
    /** Include this category in the publishing routine's rotation (scripts/next-category.mjs). */
    active: z.boolean().default(true),
    /** Written introduction shown on the category page (one string per paragraph). */
    intro: z.array(z.string()).default([]),
  }),
});

export const collections = { blog, authors, categories };
