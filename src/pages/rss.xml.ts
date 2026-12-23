/**
 * RSS 2.0 feed of all published posts, served at /rss.xml.
 * Drafts are excluded in production because getAllPosts() filters them.
 */
import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { SITE } from '@/config/site';
import { getAllPosts } from '@/lib/posts';

export const meta = {
  title: 'RSS feed',
  description: 'Subscribe to new articles in any feed reader.',
};

export const GET: APIRoute = async ({ site }) => {
  if (!site) throw new Error('Set `site` in astro.config.mjs to generate the RSS feed.');
  const posts = await getAllPosts();

  return rss({
    title: SITE.name,
    description: SITE.description,
    site,
    // Match the site's canonical URLs (trailingSlash: 'never'). @astrojs/rss appends "/" by
    // default, which sent Google to /post/ duplicates that then 301 to /post.
    trailingSlash: false,
    // RSS <author> must be an email address, so names go in Dublin Core <dc:creator>.
    xmlns: { dc: 'http://purl.org/dc/elements/1.1/' },
    items: posts.map((post) => ({
      title: post.title,
      description: post.excerpt,
      pubDate: post.publishedAt,
      link: post.url,
      categories: [post.category.name, ...post.tags],
      customData: `<dc:creator><![CDATA[${post.author.name}]]></dc:creator>`,
    })),
    customData: `<language>${SITE.locale.toLowerCase()}</language>`,
  });
};
