/**
 * Query layer over the `blog`, `authors` and `categories` content collections.
 * Pages and components import from here — never call getCollection() directly —
 * so filtering (drafts), sorting and shaping live in one place.
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import { SITE } from '@/config/site';
import type { Author, Category, CategorySummary, Post, TagSummary } from '@/types';
import { getReadingTime, getWordCount, slugify } from './utils';
import { extractFaq } from './faq';
import { AFFILIATE_LINK_RE } from './affiliate.mjs';

export type PostEntry = CollectionEntry<'blog'>;

/** Drafts show up in `pnpm dev` so they can be previewed, never in production builds. */
const isVisible = ({ data }: PostEntry) => import.meta.env.DEV || !data.draft;

const byNewest = (a: PostEntry, b: PostEntry) =>
  b.data.pubDate.getTime() - a.data.pubDate.getTime();

export async function getAuthors(): Promise<Author[]> {
  const entries = await getCollection('authors');
  return entries.map(({ id, data }) => ({ id, ...data }));
}

export async function getCategories(): Promise<Category[]> {
  const entries = await getCollection('categories');
  return entries.map(({ id, data }) => ({ id, ...data }));
}

/** Canonical article path: /<category>/<slug>. */
export const getPostUrl = (categoryId: string, slug: string) => `/${categoryId}/${slug}`;

/** Raw entries (newest first) — needed where the body must be rendered. */
export async function getPostEntries(): Promise<PostEntry[]> {
  const entries = await getCollection('blog', isVisible);
  return entries.sort(byNewest);
}

/** Shapes a collection entry into the UI-facing `Post` model. */
interface Lookups {
  authors: Map<string, Author>;
  categories: Map<string, Category>;
}

export function toPost(entry: PostEntry, { authors, categories }: Lookups): Post {
  const { data } = entry;
  // Posts without an `author` are published under the site's own byline.
  const authorId = data.author?.id ?? SITE.defaultAuthor;
  const author = authors.get(authorId);
  if (!author) {
    throw new Error(`Post "${entry.id}" references unknown author "${authorId}".`);
  }
  const category = categories.get(data.category.id);
  if (!category) {
    throw new Error(`Post "${entry.id}" references unknown category "${data.category.id}".`);
  }

  return {
    slug: entry.id,
    url: getPostUrl(category.id, entry.id),
    title: data.title,
    excerpt: data.description,
    metaTitle: data.metaTitle,
    metaDescription: data.metaDescription,
    publishedAt: data.pubDate,
    updatedAt: data.updatedDate,
    readingTime: getReadingTime(entry.body ?? ''),
    wordCount: getWordCount(entry.body ?? ''),
    faq: extractFaq(entry.body ?? ''),
    hasAffiliateLinks: AFFILIATE_LINK_RE.test(entry.body ?? ''),
    category,
    tags: data.tags,
    author,
    featured: data.featured,
    draft: data.draft,
    cover: data.cover,
    coverAlt: data.coverAlt,
    illustration: data.illustration ?? (data.cover ? undefined : category.illustration),
    coverHue: data.coverHue ?? category.hue,
  };
}

async function getLookups(): Promise<Lookups> {
  const [authors, categories] = await Promise.all([getAuthors(), getCategories()]);
  return {
    authors: new Map(authors.map((author) => [author.id, author])),
    categories: new Map(categories.map((category) => [category.id, category])),
  };
}

/** All visible posts, newest first. */
export async function getAllPosts(): Promise<Post[]> {
  const [entries, lookups] = await Promise.all([getPostEntries(), getLookups()]);
  return entries.map((entry) => toPost(entry, lookups));
}

/** Entry + shaped post pairs, for routes that render the article body. */
export async function getPostsWithEntries(): Promise<{ entry: PostEntry; post: Post }[]> {
  const [entries, lookups] = await Promise.all([getPostEntries(), getLookups()]);
  return entries.map((entry) => ({ entry, post: toPost(entry, lookups) }));
}

export async function getFeaturedPost(): Promise<Post | undefined> {
  const posts = await getAllPosts();
  return posts.find((post) => post.featured) ?? posts[0];
}

/** Posts sharing the category and the most tags with `post`, newest first on ties. */
export async function getRelatedPosts(post: Post, limit = 3): Promise<Post[]> {
  const posts = await getAllPosts();
  return posts
    .filter((p) => p.slug !== post.slug)
    .map((p) => ({
      post: p,
      score:
        (p.category.id === post.category.id ? 2 : 0) +
        p.tags.filter((t) => post.tags.includes(t)).length,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ post: p }) => p);
}

/** Tags with their own page. Tags used by a single post would only repeat that post. */
export async function getAllTags(): Promise<TagSummary[]> {
  const posts = await getAllPosts();
  const counts = new Map<string, number>();
  for (const post of posts) {
    for (const tag of post.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return [...counts.entries()]
    .filter(([, count]) => count >= SITE.minTagPosts)
    .map(([name, count]) => ({ name, slug: slugify(name), count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export async function getPostsByTag(tagSlug: string): Promise<Post[]> {
  const posts = await getAllPosts();
  return posts.filter((post) => post.tags.some((tag) => slugify(tag) === tagSlug));
}

/** Categories that have at least one visible post, biggest first (for archive routes). */
export async function getActiveCategories(): Promise<CategorySummary[]> {
  const [categories, posts] = await Promise.all([getCategories(), getAllPosts()]);
  return categories
    .map((category) => ({
      ...category,
      count: posts.filter((post) => post.category.id === category.id).length,
    }))
    .filter((category) => category.count > 0)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

/**
 * Categories shown on the homepage and /categories. Hides thin archives so navigation
 * never points reviewers at single-post “under construction” hubs.
 */
export async function getListedCategories(): Promise<CategorySummary[]> {
  const categories = await getActiveCategories();
  return categories.filter(
    (category) => category.active && category.count >= SITE.minListedCategoryPosts,
  );
}

export async function getPostsByCategory(categoryId: string): Promise<Post[]> {
  const posts = await getAllPosts();
  return posts.filter((post) => post.category.id === categoryId);
}
