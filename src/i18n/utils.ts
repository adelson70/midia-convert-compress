import {
  DEFAULT_LOCALE,
  LOCALES,
  LOCALE_PREFIX,
  LOCALE_TAG,
  type Locale,
} from './config';

export function localeFromPath(pathname: string): Locale {
  const segment = pathname.split('/').filter(Boolean)[0];
  const match = LOCALES.find(
    (locale) => LOCALE_PREFIX[locale] === `/${segment}` && LOCALE_PREFIX[locale] !== '',
  );
  return match ?? DEFAULT_LOCALE;
}

export function localizePath(path: string, locale: Locale): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  const prefix = LOCALE_PREFIX[locale];
  if (!prefix) return normalized;
  return normalized === '/' ? prefix : `${prefix}${normalized}`;
}

export interface AlternateLink {
  readonly hreflang: string;
  readonly href: string;
}

export function buildAlternates(
  paths: Partial<Record<Locale, string>>,
  site: URL | undefined,
): readonly AlternateLink[] {
  const links: AlternateLink[] = [];

  for (const locale of LOCALES) {
    const path = paths[locale];
    if (!path) continue;
    links.push({
      hreflang: LOCALE_TAG[locale],
      href: new URL(path, site).toString(),
    });
  }

  const fallback = paths[DEFAULT_LOCALE];
  if (fallback) {
    links.push({ hreflang: 'x-default', href: new URL(fallback, site).toString() });
  }

  return links;
}
