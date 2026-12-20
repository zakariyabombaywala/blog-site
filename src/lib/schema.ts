/**
 * schema.org structured data (JSON-LD) for search engines and AI answer engines.
 *
 * Every page: Organization (the publication), WebSite and Person (the developer who builds
 * it and writes the technical articles), linked by @id so nodes reference each other
 * instead of repeating themselves.
 *
 * Per page type, passed through the `schema` prop of the layouts:
 * - Articles: BlogPosting + BreadcrumbList, and FAQPage when the article has a FAQ section
 * - Blog, category, topic and categories pages: CollectionPage with an ItemList + BreadcrumbList
 * - /hire: ProfilePage about the Person; /about: AboutPage about the Organization
 *
 * Validate changes at https://search.google.com/test/rich-results and https://validator.schema.org.
 */
import { HIRE, OG_IMAGE_SIZE, SITE, SOCIAL_LINKS } from '@/config/site';
import type { Author, Post } from '@/types';

type Node = Record<string, unknown>;

const abs = (path: string, site: URL) => new URL(path, site).href;
const orgId = (site: URL) => abs('/#organization', site);
const websiteId = (site: URL) => abs('/#website', site);
const personId = (site: URL) => abs('/hire#person', site);

/** Profiles that identify the person elsewhere on the web. */
const personProfiles = () => [
  ...new Set([
    HIRE.upworkUrl,
    ...SOCIAL_LINKS.map((l) => l.href).filter((h) => h.startsWith('http')),
  ]),
];

// ---------------------------------------------------------------------------
// Site-wide nodes
// ---------------------------------------------------------------------------
export function siteSchema(site: URL): Node[] {
  return [
    {
      '@type': 'Organization',
      '@id': orgId(site),
      name: SITE.name,
      url: abs('/', site),
      description: SITE.description,
      logo: {
        '@type': 'ImageObject',
        url: abs('/apple-touch-icon.png', site),
        width: 180,
        height: 180,
      },
      founder: { '@id': personId(site) },
    },
    {
      '@type': 'WebSite',
      '@id': websiteId(site),
      name: SITE.name,
      description: SITE.description,
      url: abs('/', site),
      inLanguage: SITE.locale,
      publisher: { '@id': orgId(site) },
    },
    {
      '@type': 'Person',
      '@id': personId(site),
      name: HIRE.name,
      jobTitle: HIRE.role,
      description: HIRE.summary,
      url: abs('/hire', site),
      image: abs(HIRE.photo, site),
      sameAs: personProfiles(),
      knowsAbout: [...HIRE.stack],
      worksFor: { '@id': orgId(site) },
    },
  ];
}

/** The site byline is the publisher itself; the hireable author is the site-wide Person. */
function authorRef(author: Author, site: URL): Node {
  if (author.id === SITE.defaultAuthor) return { '@id': orgId(site) };
  if (author.id === HIRE.authorId) return { '@id': personId(site) };
  return {
    '@type': 'Person',
    name: author.name,
    jobTitle: author.role,
    url: abs('/about', site),
    ...(author.avatar && { image: abs(author.avatar, site) }),
    sameAs: Object.values(author.links).filter(Boolean),
  };
}

// ---------------------------------------------------------------------------
// Building blocks
// ---------------------------------------------------------------------------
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

interface CollectionOptions {
  name: string;
  description?: string;
  path: string;
  items: { name: string; path: string }[];
  breadcrumb?: { name: string; path: string }[];
}

/** A listing page (blog, category, topic): the page plus an ordered list of what it links to. */
export function collectionPageSchema(options: CollectionOptions, site: URL): Node[] {
  const url = abs(options.path, site);
  const nodes: Node[] = [
    {
      '@type': 'CollectionPage',
      '@id': `${url}#webpage`,
      url,
      name: options.name,
      ...(options.description && { description: options.description }),
      isPartOf: { '@id': websiteId(site) },
      inLanguage: SITE.locale,
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: options.items.length,
        itemListElement: options.items.map((item, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          url: abs(item.path, site),
          name: item.name,
        })),
      },
    },
  ];
  if (options.breadcrumb) nodes.push(breadcrumbSchema(options.breadcrumb, site));
  return nodes;
}

// ---------------------------------------------------------------------------
// Page types
// ---------------------------------------------------------------------------
export function postSchema(post: Post, site: URL): Node[] {
  const url = abs(post.url, site);
  const nodes: Node[] = [
    {
      '@type': 'BlogPosting',
      '@id': `${url}#article`,
      mainEntityOfPage: url,
      url,
      headline: post.metaTitle,
      description: post.metaDescription,
      image: {
        '@type': 'ImageObject',
        url: abs(`/og/blog/${post.slug}.png`, site),
        width: OG_IMAGE_SIZE.width,
        height: OG_IMAGE_SIZE.height,
      },
      datePublished: post.publishedAt.toISOString(),
      dateModified: (post.updatedAt ?? post.publishedAt).toISOString(),
      author: authorRef(post.author, site),
      publisher: { '@id': orgId(site) },
      isPartOf: { '@id': websiteId(site) },
      articleSection: post.category.name,
      keywords: post.tags.join(', '),
      wordCount: post.wordCount,
      timeRequired: `PT${post.readingTime}M`,
      inLanguage: SITE.locale,
    },
    breadcrumbSchema(
      [
        { name: 'Home', path: '/' },
        { name: post.category.name, path: `/${post.category.id}` },
        { name: post.title, path: post.url },
      ],
      site,
    ),
  ];

  // Mirrors the visible "## FAQ" section word for word (src/lib/faq.ts).
  if (post.faq.length > 0) {
    nodes.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: post.faq.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer },
      })),
    });
  }
  return nodes;
}

/** /hire: a profile page whose main subject is the Person, including the services offered. */
export function profilePageSchema(
  path: string,
  name: string,
  site: URL,
  /** Services shown on the page; defaults to HIRE.services. */
  services: readonly { title: string; description: string }[] = HIRE.services,
): Node[] {
  const url = abs(path, site);
  return [
    {
      '@type': 'ProfilePage',
      '@id': `${url}#webpage`,
      url,
      name,
      isPartOf: { '@id': websiteId(site) },
      mainEntity: { '@id': personId(site) },
      inLanguage: SITE.locale,
    },
    {
      '@type': 'OfferCatalog',
      '@id': `${url}#services`,
      name: `Services by ${HIRE.name}`,
      itemListElement: services.map((service) => ({
        '@type': 'Offer',
        offeredBy: { '@id': personId(site) },
        itemOffered: {
          '@type': 'Service',
          name: service.title,
          description: service.description,
          provider: { '@id': personId(site) },
        },
      })),
    },
    breadcrumbSchema(
      [
        { name: 'Home', path: '/' },
        { name, path },
      ],
      site,
    ),
  ];
}

/** /about: describes the publication. */
export function aboutPageSchema(path: string, name: string, site: URL): Node[] {
  const url = abs(path, site);
  return [
    {
      '@type': 'AboutPage',
      '@id': `${url}#webpage`,
      url,
      name,
      isPartOf: { '@id': websiteId(site) },
      about: { '@id': orgId(site) },
      inLanguage: SITE.locale,
    },
    breadcrumbSchema(
      [
        { name: 'Home', path: '/' },
        { name, path },
      ],
      site,
    ),
  ];
}

/** FAQPage for a page's visible question-and-answer section. */
export function faqPageSchema(
  items: { question: string; answer: string }[],
  path: string,
  site: URL,
): Node {
  return {
    '@type': 'FAQPage',
    '@id': `${abs(path, site)}#faq`,
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };
}
