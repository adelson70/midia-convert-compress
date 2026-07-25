import { PUBLIC_ADSENSE_CLIENT } from 'astro:env/client';
import { resolveAds } from './config';

export const ads = resolveAds(PUBLIC_ADSENSE_CLIENT);
