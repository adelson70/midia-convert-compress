import type { APIRoute } from 'astro';
import { ads } from '@/features/ads/env';
import { adsTxtLine } from '@/features/ads/config';

export const GET: APIRoute = () => {
  const body = ads.enabled ? `${adsTxtLine(ads.client)}\n` : '';
  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
