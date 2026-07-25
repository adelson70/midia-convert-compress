import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { TOOL_LOCALES } from '@/features/tools/locales';
import { LOCALES, SITE_NAME } from '@/i18n/config';
import { useTranslations } from '@/i18n/ui';

function pageTitle(label: string): string {
  return `${label} | ${SITE_NAME}`;
}

function parseFrontmatter(field: string, source: string): string | undefined {
  const match = new RegExp(`^${field}:\\s*['"]?(.+?)['"]?\\s*$`, 'm').exec(source);
  return match?.[1]?.trim();
}

function blogPostsMeta(locale: 'en' | 'pt'): { title: string; description: string }[] {
  const dir = join(process.cwd(), 'src/content/blog', locale);
  return readdirSync(dir)
    .filter((name) => name.endsWith('.md'))
    .map((name) => {
      const raw = readFileSync(join(dir, name), 'utf8');
      const title = parseFrontmatter('title', raw);
      const description = parseFrontmatter('description', raw);
      if (!title || !description) throw new Error(`Missing meta in ${name}`);
      return { title, description };
    });
}

function collectTitles(): string[] {
  const titles: string[] = [];
  for (const locale of LOCALES) {
    const t = useTranslations(locale);
    titles.push(pageTitle(t('home.title')));
    titles.push(pageTitle(t('tools.title')));
    titles.push(pageTitle(locale === 'en' ? 'Blog' : `Blog do ${SITE_NAME}`));

    for (const meta of Object.values(TOOL_LOCALES[locale])) {
      titles.push(pageTitle(meta.seo.title));
    }

    const blogLocale = locale === 'en' ? 'en' : 'pt';
    for (const post of blogPostsMeta(blogLocale)) {
      titles.push(pageTitle(post.title));
    }
  }
  return titles;
}

function collectDescriptions(): string[] {
  const descriptions: string[] = [];
  for (const locale of LOCALES) {
    const t = useTranslations(locale);
    descriptions.push(t('home.subtitle'));
    descriptions.push(t('tools.lead'));

    for (const meta of Object.values(TOOL_LOCALES[locale])) {
      descriptions.push(meta.seo.description);
    }

    const blogLocale = locale === 'en' ? 'en' : 'pt';
    for (const post of blogPostsMeta(blogLocale)) {
      descriptions.push(post.description);
    }
  }
  return descriptions;
}

function findDuplicates(values: string[]): string[] {
  const seen = new Map<string, number>();
  for (const value of values) {
    seen.set(value, (seen.get(value) ?? 0) + 1);
  }
  return [...seen.entries()].filter(([, count]) => count > 1).map(([value]) => value);
}

describe('indexable page meta uniqueness', () => {
  it('has unique document titles', () => {
    expect(findDuplicates(collectTitles())).toEqual([]);
  });

  it('has unique meta descriptions', () => {
    expect(findDuplicates(collectDescriptions())).toEqual([]);
  });
});
