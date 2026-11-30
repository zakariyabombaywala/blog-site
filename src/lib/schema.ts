/**
 * schema.org structured data (JSON-LD) for Google rich results.
 * BaseHead always emits the Organization + WebSite nodes; pages add their own
 * (BlogPosting, BreadcrumbList) through the `schema` prop.
 * Validate changes at https://search.google.com/test/rich-results.
 */
import { HIRE, SITE } from '@/config/site';
import type { Author, Post } from '@/types';

type Node = Record<string, unknown>;

const abs = (path: string, site: URL) => new URL(path, site).href;
const orgId = (site: URL) => abs('/#organization', site);

export function siteSchema(site: URL): Node[] {
  return [
    {
      '@type': 'Organization',
      '@id': orgId(site),
      name: SITE.name,
      url: abs('/', site),
      logo: {
        '@type': 'ImageObject',
        url: abs('/apple-touch-icon.png', site),
        width: 180,
        height: 180,
      },
    },
    {
      '@type': 'WebSite',
      '@id': abs('/#website', site),
      name: SITE.name,
      description: SITE.description,
      url: abs('/', site),
      inLanguage: SITE.locale,
      publisher: { '@id': orgId(site) },
    },
  ];
}

/** The site byline is the publisher itself; real people get a Person node. */
function authorSchema(author: Author, site: URL): Node {
  if (author.id === SITE.defaultAuthor) return { '@id': orgId(site) };
  return {
    '@type': 'Person',
    name: author.name,
    jobTitle: author.role,
    url: author.id === HIRE.authorId ? abs('/hire/', site) : abs('/about/', site),
    ...(author.avatar && { image: abs(author.avatar, site) }),
    sameAs: Object.values(author.links).filter(Boolean),
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[], site: URL): Node {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: abs(item.path, site),
    })),
  };
}

export function postSchema(post: Post, site: URL): Node[] {
  const url = abs(post.url, site);
  return [
    {
      '@type': 'BlogPosting',
      '@id': `${url}#article`,
      mainEntityOfPage: url,
      url,
      headline: post.metaTitle,
      description: post.metaDescription,
      image: abs(`/og/blog/${post.slug}.png`, site),
      datePublished: post.publishedAt.toISOString(),
      dateModified: (post.updatedAt ?? post.publishedAt).toISOString(),
      author: authorSchema(post.author, site),
      publisher: { '@id': orgId(site) },
      articleSection: post.category.name,
      keywords: post.tags.join(', '),
      inLanguage: SITE.locale,
    },
    breadcrumbSchema(
      [
        { name: 'Home', path: '/' },
        { name: post.category.name, path: `/${post.category.id}/` },
        { name: post.title, path: post.url },
      ],
      site,
    ),
  ];
}
