/**
 * /llms-full.txt — the full Markdown of every published article in one file, so LLM tools
 * can read the content without crawling each page. New posts are included automatically.
 */
import type { APIRoute } from 'astro';
import { SITE } from '@/config/site';
import { getPostsWithEntries } from '@/lib/posts';
import { requireSite } from '@/lib/routes';

export const meta = {
  title: 'llms-full.txt',
  description: 'The full text of every article as Markdown, for AI assistants and LLM tools.',
};

const isoDate = (date: Date) => date.toISOString().slice(0, 10);

/** Swap local images (their source paths mean nothing here) for their alt text, and normalize blank lines. */
const cleanBody = (body: string) =>
  body
    .replace(/!\[([^\]]*)\]\(\.\.\/\.\.\/assets\/[^)]+\)/g, '[Image: $1]')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

export const GET: APIRoute = async ({ site }) => {
  const base = requireSite(site);
  const posts = (await getPostsWithEntries()).filter(({ post }) => !post.draft);

  const articles = posts.map(({ entry, post }) =>
    [
      `# ${post.title}`,
      [
        `URL: ${new URL(post.url, base).href}`,
        `Category: ${post.category.name}`,
        `Author: ${post.author.name}`,
        `Published: ${isoDate(post.publishedAt)}`,
        post.updatedAt && `Updated: ${isoDate(post.updatedAt)}`,
        `Tags: ${post.tags.join(', ')}`,
      ]
        .filter(Boolean)
        .join('\n'),
      `> ${post.excerpt}`,
      cleanBody(entry.body ?? ''),
    ].join('\n\n'),
  );

  const header = [
    `# ${SITE.name} — full text`,
    `> ${SITE.description}`,
    `${posts.length} articles. Index: ${new URL('/llms.txt', base).href}`,
  ].join('\n\n');

  return new Response([header, ...articles].join('\n\n---\n\n') + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
