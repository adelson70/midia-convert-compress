import type { Locale } from '@/i18n/config';
import type { ToolDefinition } from '@/features/tools/definition';
import { allConvertPairs } from './format-catalog';
import { convertLabel, convertSeo, convertSlugEn, convertSlugPt } from './seo-templates';
import { convertToolId } from './types';

export interface GeneratedToolLocaleMeta {
  readonly slug: string;
  readonly label: string;
  readonly seo: ToolDefinition['seo'];
}
export function buildConvertLocales(): Record<Locale, Record<string, GeneratedToolLocaleMeta>> {
  const en: Record<string, GeneratedToolLocaleMeta> = {};
  const pt: Record<string, GeneratedToolLocaleMeta> = {};
  for (const { kind, from, to } of allConvertPairs()) {
    const id = convertToolId(kind, from, to);
    en[id] = {
      slug: convertSlugEn(from, to),
      label: convertLabel(from, to, 'en'),
      seo: convertSeo(kind, from, to, 'en'),
    };
    pt[id] = {
      slug: convertSlugPt(from, to),
      label: convertLabel(from, to, 'pt-BR'),
      seo: convertSeo(kind, from, to, 'pt-BR'),
    };
  }

  return { en, 'pt-BR': pt };
}

/** Extra slug paths pointing at canonical convert tool ids (bookmarks). */
export const LEGACY_SLUG_ALIASES: Record<string, { en: string; pt: string; toolId: string }> = {
  'compress-image': {
    en: 'compress-image',
    pt: 'comprimir-imagem',
    toolId: 'compress-image',
  },
  'video-to-gif': {
    en: 'video-to-gif',
    pt: 'video-para-gif',
    toolId: convertToolId('video', 'mp4', 'gif'),
  },
  'convert-mp3-to-wav': {
    en: 'convert-mp3-to-wav',
    pt: 'converter-mp3-para-wav',
    toolId: convertToolId('audio', 'mp3', 'wav'),
  },
  'convert-wav-to-mp3': {
    en: 'convert-wav-to-mp3',
    pt: 'converter-wav-para-mp3',
    toolId: convertToolId('audio', 'wav', 'mp3'),
  },
  'convert-png-to-jpg': {
    en: 'convert-png-to-jpg',
    pt: 'converter-png-para-jpg',
    toolId: convertToolId('image', 'png', 'jpg'),
  },
  'convert-jpg-to-webp': {
    en: 'convert-jpg-to-webp',
    pt: 'converter-jpg-para-webp',
    toolId: convertToolId('image', 'jpg', 'webp'),
  },
  'convert-heic-to-jpg': {
    en: 'convert-heic-to-jpg',
    pt: 'converter-heic-para-jpg',
    toolId: convertToolId('image', 'heic', 'jpg'),
  },
  'convert-mp4-to-webm': {
    en: 'convert-mp4-to-webm',
    pt: 'converter-mp4-para-webm',
    toolId: convertToolId('video', 'mp4', 'webm'),
  },
};
