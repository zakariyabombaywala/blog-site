/**
 * Automatic route discovery: the single source of truth for /sitemap, /sitemaps.xml,
 * /llms.txt and robots.txt.
 *
 * Every page file in src/pages is found with import.meta.glob, so adding a page is all it
 * takes for it to appear everywhere, in dev and in builds. Nothing to register by hand.
 *
 * - Static pages (e.g. about.astro) can `export const meta: PageMeta = {...}`.
 * - Dynamic pages (e.g. [slug].astro) can `export const sitemapMeta: SitemapMetaFn<Props>`,
 *   which runs once per path returned by their getStaticPaths().
 * - Without either export, the title is derived from the URL.
 * - Skipped automatically: 404/500, files or folders starting with `_`, and `index: false`.
 * - Endpoints (e.g. rss.xml.ts) that export `meta` are listed as machine-readable files.
 */
import { SITE } from '@/config/site';
import { getAllPosts } from './posts';

/** How an entry is grouped in the HTML sitemap and llms.txt. */
export type RouteSection = 'pages' | 'categories' | 'posts' | 'topics';

export interface PageMeta {
  title: string;
  description?: string;
  section?: RouteSection;
  /** Set `false` to keep a page out of every listing: /sitemap, sitemaps.xml and llms.txt. */
  index?: boolean;
  /**
   * Set `false` to leave a page out of sitemaps.xml only (it stays in /sitemap and
   * llms.txt). Use it for thin listing pages such as topic archives.
   */
  sitemap?: boolean;
  /** A date, or `'content'` to use the newest post date (pages that list posts). */
  lastModified?: Date | 'content';
  /** Publication date, used to sort and group articles. */
  date?: Date;
  /** Optional count shown next to the entry (e.g. articles in a topic). */
  count?: number;
  /** Sort order within the section (lower first). Defaults to 100. */
  order?: number;
}

export interface SiteRoute extends Omit<PageMeta, 'lastModified'> {
  /** Site-relative path with a trailing slash, e.g. `/web-development/my-post/`. */
  path: string;
  section: RouteSection;
  lastModified?: Date;
}

export interface MachineFile {
  title: string;
  path: string;
  description?: string;
}

type Params = Record<string, string | number | undefined>;
export type SitemapMetaFn<Props = Record<string, unknown>> = (entry: {
  params: Params;
  props: Props;
}) => PageMeta | Promise<PageMeta>;

interface PageModule {
  meta?: PageMeta;
  sitemapMeta?: SitemapMetaFn<never>;
  getStaticPaths?: (options: unknown) => unknown;
}

const pageModules = import.meta.glob<PageModule>('/src/pages/**/*.{astro,md,mdx}');
const endpointModules = import.meta.glob<{ meta?: Omit<MachineFile, 'path'> }>(
  '/src/pages/**/*.{ts,js}',
);

const EXCLUDED_PAGES = new Set(['404', '500']);

// ---------------------------------------------------------------------------
// Path helpers
// ---------------------------------------------------------------------------
const toSegments = (file: string) =>
  file
    .replace(/^\/src\/pages\//, '')
    .replace(/\.(astro|mdx?|ts|js)$/, '')
    .split('/')
    .filter((segment, i, all) => !(segment === 'index' && i === all.length - 1));

const isDynamic = (segments: string[]) => segments.some((s) => s.includes('['));
const isPrivate = (segments: string[]) => segments.some((s) => s.startsWith('_'));

/** Fill a route pattern with params: ['blog','[slug]'] + {slug:'x'} → '/blog/x/'. */
function toPath(segments: string[], params: Params = {}): string {
  const parts = segments.flatMap((segment) => {
    const rest = segment.match(/^\[\.\.\.(\w+)\]$/);
    if (rest) {
      const value = params[rest[1]!];
      return value === undefined || value === '' ? [] : String(value).split('/');
    }
    return [segment.replace(/\[(\w+)\]/g, (_, key: string) => String(params[key] ?? ''))];
  });
  const joined = parts.filter(Boolean).join('/');
  return joined ? `/${joined}/` : '/';
}

const titleFromSegments = (segments: string[]) => {
  const last = segments.at(-1);
  if (!last) return 'Home';
  return last.replace(/[-_]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
};

/**
 * Minimal stand-in for Astro's `paginate()` so getStaticPaths() can be called outside
 * routing. It mirrors the params/props shape Astro produces.
 */
function createPaginate(paramName: string | undefined) {
  return (
    data: unknown[],
    options: { pageSize?: number; params?: Params; props?: Record<string, unknown> } = {},
  ) => {
    const pageSize = options.pageSize ?? 10;
    const lastPage = Math.max(1, Math.ceil(data.length / pageSize));
    return Array.from({ length: lastPage }, (_, i) => {
      const currentPage = i + 1;
      return {
        params: {
          ...options.params,
          ...(paramName
            ? { [paramName]: currentPage === 1 ? undefined : String(currentPage) }
            : {}),
        },
        props: {
          ...options.props,
          page: {
            data: data.slice(i * pageSize, currentPage * pageSize),
            start: i * pageSize,
            end: Math.min(currentPage * pageSize, data.length) - 1,
            size: pageSize,
            total: data.length,
            currentPage,
            lastPage,
            url: {},
          },
        },
      };
    });
  };
}

// ---------------------------------------------------------------------------
// Discovery
// ---------------------------------------------------------------------------
async function discoverRoutes(): Promise<SiteRoute[]> {
  const posts = await getAllPosts();
  const newestPost = posts.reduce<Date | undefined>((latest, post) => {
    const date = post.updatedAt ?? post.publishedAt;
    return !latest || date > latest ? date : latest;
  }, undefined);

  const resolve = (meta: PageMeta, path: string): SiteRoute => ({
    ...meta,
    path,
    section: meta.section ?? 'pages',
    lastModified: meta.lastModified === 'content' ? newestPost : meta.lastModified,
  });

  const groups = await Promise.all(
    Object.entries(pageModules).map(async ([file, load]): Promise<SiteRoute[]> => {
      const segments = toSegments(file);
      if (isPrivate(segments) || EXCLUDED_PAGES.has(segments.join('/'))) return [];

      const mod = await load();

      if (!isDynamic(segments)) {
        const meta = mod.meta ?? { title: titleFromSegments(segments) };
        return [resolve(meta, toPath(segments))];
      }

      if (!mod.getStaticPaths) return []; // on-demand (SSR) route: no known paths
      const paramName = segments
        .filter((s) => s.includes('['))
        .at(-1)
        ?.replace(/^\[(\.\.\.)?|\]$/g, '');
      const entries = (await mod.getStaticPaths({
        paginate: createPaginate(paramName),
        routePattern: '/' + segments.join('/'),
      })) as { params: Params; props?: Record<string, unknown> }[];

      return Promise.all(
        entries.map(async ({ params, props = {} }) => {
          const path = toPath(segments, params);
          const meta = mod.sitemapMeta
            ? await (mod.sitemapMeta as SitemapMetaFn)({ params, props })
            : { title: titleFromSegments(path.split('/').filter(Boolean)) };
          return resolve(meta, path);
        }),
      );
    }),
  );

  const sectionOrder: RouteSection[] = ['pages', 'categories', 'posts', 'topics'];
  return groups
    .flat()
    .filter((route) => route.index !== false)
    .sort(
      (a, b) =>
        sectionOrder.indexOf(a.section) - sectionOrder.indexOf(b.section) ||
        (a.order ?? 100) - (b.order ?? 100) ||
        (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0) ||
        a.title.localeCompare(b.title),
    );
}

// New pages must show up immediately in dev, so only memoize in production builds.
let cached: Promise<SiteRoute[]> | undefined;

/** Every indexable page on the site, sorted by section then order/date/title. */
export function getSiteRoutes(): Promise<SiteRoute[]> {
  if (import.meta.env.DEV) return discoverRoutes();
  return (cached ??= discoverRoutes());
}

/** The subset of routes that belongs in sitemaps.xml (skips `sitemap: false`). */
export async function getXmlSitemapRoutes(): Promise<SiteRoute[]> {
  const routes = await getSiteRoutes();
  return routes.filter((route) => route.sitemap !== false);
}

/** Routes grouped by section, for the HTML sitemap and llms.txt. */
export async function getRoutesBySection(): Promise<Record<RouteSection, SiteRoute[]>> {
  const routes = await getSiteRoutes();
  const bySection: Record<RouteSection, SiteRoute[]> = {
    pages: [],
    categories: [],
    posts: [],
    topics: [],
  };
  for (const route of routes) bySection[route.section].push(route);
  return bySection;
}

/** Static endpoints that export `meta` (feeds, sitemaps, llms.txt, robots.txt). */
export async function getMachineFiles(): Promise<MachineFile[]> {
  const files = await Promise.all(
    Object.entries(endpointModules).map(async ([file, load]) => {
      const segments = toSegments(file);
      if (isDynamic(segments) || isPrivate(segments)) return undefined;
      const { meta } = await load();
      return meta ? { ...meta, path: `/${segments.join('/')}` } : undefined;
    }),
  );
  return files.filter((f): f is MachineFile => !!f).sort((a, b) => a.path.localeCompare(b.path));
}

/** Throws a clear error instead of emitting relative URLs when `site` is missing. */
export function requireSite(site: URL | undefined): URL {
  if (!site)
    throw new Error(`Set \`site\` in astro.config.mjs (${SITE.name} needs absolute URLs).`);
  return site;
}

/**
 * First URL segments taken by static pages and folders (about, blog, tags, rss.xml, ...).
 * Category slugs share the top level of the URL space, so they must avoid these.
 */
export const RESERVED_TOP_LEVEL = new Set(
  [...Object.keys(pageModules), ...Object.keys(endpointModules)]
    .map((file) => toSegments(file)[0])
    .filter((segment): segment is string => !!segment && !segment.includes('[')),
);
