import type { APIRoute } from 'astro';
import { getPosts, postPath } from '@/features/blog/blog';
import { siteOrigin } from '@/features/seo/site';
import { SITE_NAME } from '@/i18n/config';

export const GET: APIRoute = async () => {
  const origin = siteOrigin();
  const [en, pt] = await Promise.all([getPosts('en'), getPosts('pt-BR')]);

  const items = [
    ...en.map((post) => ({
      title: post.data.title,
      link: `${origin}${postPath(post.id, 'en')}`,
      pubDate: post.data.publishedAt,
      description: post.data.description,
    })),
    ...pt.map((post) => ({
      title: post.data.title,
      link: `${origin}${postPath(post.id, 'pt-BR')}`,
      pubDate: post.data.publishedAt,
      description: post.data.description,
    })),
  ].sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${SITE_NAME} Blog</title>
    <link>${origin}/blog</link>
    <description>Guides on converting and compressing media in your browser.</description>
    ${items
      .map(
        (item) => `
    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${item.link}</link>
      <pubDate>${item.pubDate.toUTCString()}</pubDate>
      <description>${escapeXml(item.description)}</description>
    </item>`,
      )
      .join('')}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
};

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
