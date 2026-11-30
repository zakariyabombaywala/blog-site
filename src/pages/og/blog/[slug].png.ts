/** Per-post social card, served at /og/blog/<slug>.png and prerendered at build time. */
import type { APIRoute, GetStaticPaths, InferGetStaticPropsType } from 'astro';
import { getAllPosts } from '@/lib/posts';
import { renderPostOgImage } from '@/lib/og';
import { formatDate } from '@/lib/utils';

export const getStaticPaths = (async () => {
  const posts = await getAllPosts();
  return posts.map((post) => ({ params: { slug: post.slug }, props: { post } }));
}) satisfies GetStaticPaths;

type Props = InferGetStaticPropsType<typeof getStaticPaths>;

export const GET: APIRoute<Props> = async ({ props, site }) => {
  const { post } = props;
  const png = await renderPostOgImage(
    {
      title: post.title,
      tags: [post.category.name, ...post.tags],
      authorName: post.author.name,
      date: formatDate(post.publishedAt),
      readingTime: post.readingTime,
      hue: post.coverHue,
    },
    site,
  );

  return new Response(png, {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
};
