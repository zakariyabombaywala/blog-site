/**
 * Content collections. Frontmatter is validated against these schemas at build time,
 * so a typo in a post fails the build instead of shipping a broken page.
 */
import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  // Each file in src/content/blog becomes an entry; its id (file name) is the URL slug.
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/blog' }),
  schema: ({ image }) =>
    z.object({
      title: z.string().max(120),
      description: z.string().max(240),
      pubDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      /** Author id from authors.json; omit it to publish as SITE.defaultAuthor (the site itself). */
      author: reference('authors').optional(),
      tags: z.array(z.string()).min(1),
      featured: z.boolean().default(false),
      /** Drafts render in `pnpm dev` but are excluded from production builds. */
      draft: z.boolean().default(false),
      /** Optional cover image, path relative to the post file. */
      cover: image().optional(),
      coverAlt: z.string().optional(),
      /** Hue (0–360) for the generated gradient cover when no image is set. */
      coverHue: z.number().int().min(0).max(360).default(260),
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

export const collections = { blog, authors };
