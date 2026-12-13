import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { getPosts, getProfile } from '../lib/collections';

export const GET: APIRoute = async ({ site }) => {
  const [posts, profile] = await Promise.all([getPosts(), getProfile()]);
  return rss({
    title: `${profile.data.name} · Blog`,
    description: 'Articles on full-stack QA, SDET work and AI in testing.',
    site: site!,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      link: `/blog/${post.id}/`,
      categories: post.data.topics.map((t) => t.id),
    })),
  });
};
