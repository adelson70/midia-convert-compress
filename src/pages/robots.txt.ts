import type { APIRoute } from 'astro';
import { siteOrigin } from '@/features/seo/site';

export const GET: APIRoute = () => {
  const origin = siteOrigin();
  const body = `User-agent: *
Allow: /

Sitemap: ${origin}/sitemap.xml
Sitemap: ${origin}/sitemap-index.xml

# Summary for AI crawlers: ${origin}/llms.txt
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
