import { CANONICAL_SITE_ORIGIN } from './canonical-site.mjs';

export { CANONICAL_SITE_ORIGIN };

export function siteOrigin(): string {
  const fromEnv =
    typeof import.meta !== 'undefined' &&
    import.meta.env &&
    typeof import.meta.env.SITE === 'string' &&
    import.meta.env.SITE.length > 0
      ? import.meta.env.SITE
      : CANONICAL_SITE_ORIGIN;
  return fromEnv.replace(/\/$/, '');
}

export function siteHost(): string {
  return new URL(siteOrigin()).host;
}

export function absoluteUrl(path: string): string {
  return new URL(path, `${siteOrigin()}/`).toString();
}
