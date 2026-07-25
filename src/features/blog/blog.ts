import { getCollection, type CollectionEntry } from 'astro:content';
import type { Locale } from '@/i18n/config';

export type Post = CollectionEntry<'blogEn'> | CollectionEntry<'blogPt'>;

const COLLECTION: Record<Locale, 'blogEn' | 'blogPt'> = {
  en: 'blogEn',
  'pt-BR': 'blogPt',
};

export const BLOG_BASE: Record<Locale, string> = {
  en: '/blog',
  'pt-BR': '/pt/blog',
};

export function postPath(slug: string, locale: Locale): string {
  return `${BLOG_BASE[locale]}/${slug}`;
}

export async function getPosts(locale: Locale): Promise<Post[]> {
  const posts = await getCollection(COLLECTION[locale], ({ data }) => !data.draft);
  return posts.sort(
    (a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime(),
  );
}

export async function getTranslations(
  translationKey: string,
): Promise<Partial<Record<Locale, string>>> {
  const [en, pt] = await Promise.all([getPosts('en'), getPosts('pt-BR')]);
  const paths: Partial<Record<Locale, string>> = {};
  const enMatch = en.find((post) => post.data.translationKey === translationKey);
  const ptMatch = pt.find((post) => post.data.translationKey === translationKey);
  if (enMatch) paths.en = postPath(enMatch.id, 'en');
  if (ptMatch) paths['pt-BR'] = postPath(ptMatch.id, 'pt-BR');
  return paths;
}
