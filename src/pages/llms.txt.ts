/**
 * /llms.txt — a Markdown index of the site for large language models (https://llmstxt.org).
 * Built from the same automatic route discovery as the sitemaps, so new pages, posts and
 * topics are listed without any manual step.
 */
import type { APIRoute } from 'astro';
import { HIRE, SITE } from '@/config/site';
import { getAuthors } from '@/lib/posts';
import { getMachineFiles, getRoutesBySection, requireSite, type SiteRoute } from '@/lib/routes';

export const meta = {
  title: 'llms.txt',
  description: 'A Markdown summary of the site for AI assistants and LLM tools.',
};

/** Keep link text from breaking Markdown link syntax. */
const escapeLinkText = (text: string) => text.replace(/([[\]])/g, '\\$1');

export const GET: APIRoute = async ({ site }) => {
  const base = requireSite(site);
  const url = (path: string) => new URL(path, base).href;

  const [{ pages, categories, posts, topics }, machineFiles, authors] = await Promise.all([
    getRoutesBySection(),
    getMachineFiles(),
    getAuthors(),
  ]);

  const link = (route: Pick<SiteRoute, 'title' | 'path' | 'description'>) =>
    `- [${escapeLinkText(route.title)}](${url(route.path)})${route.description ? `: ${route.description}` : ''}`;

  const authorList = authors.map((a) => `${a.name} (${a.role})`).join(', ');
  const otherFiles = machineFiles.filter((file) => file.path !== '/llms.txt');

  const sections = [
    `# ${SITE.name}`,
    `> ${SITE.description}`,
    [
      // Read from the site, so this line stays accurate as categories are added.
      categories.length
        ? `${SITE.name} publishes articles in ${categories.map((c) => c.title).join(', ')}. Article URLs follow /<category>/<article>/.`
        : `${SITE.name} publishes articles for curious readers.`,
      authorList && `Articles are written by ${authorList}.`,
      `${SITE.name} is designed and built by ${HIRE.name} (${HIRE.role}), who is available for freelance React, Astro and WordPress work: ${url('/hire/')} or ${HIRE.upworkUrl}.`,
      `The complete text of every article is available as Markdown at ${url('/llms-full.txt')}.`,
    ]
      .filter(Boolean)
      .join(' '),
    pages.length && ['## Pages', ...pages.map(link)].join('\n'),
    categories.length && ['## Categories', ...categories.map(link)].join('\n'),
    posts.length && ['## Articles', ...posts.map(link)].join('\n'),
    // "Optional" is the llms.txt convention for links that can be skipped for brevity.
    [
      '## Optional',
      ...topics.map((topic) =>
        link({
          ...topic,
          title: `Topic: ${topic.title}`,
          description: topic.count ? `${topic.count} article${topic.count === 1 ? '' : 's'}` : '',
        }),
      ),
      ...otherFiles.map(link),
    ].join('\n'),
  ];

  return new Response(sections.filter(Boolean).join('\n\n') + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
