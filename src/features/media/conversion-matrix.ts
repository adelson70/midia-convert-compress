import type { ToolDefinition } from '@/features/tools/definition';
import { getFormat } from './format-catalog';
import { allConvertPairs } from './format-targets';
import { convertSeo } from './seo-templates';
import { convertToolId, type FormatId } from './types';

const CATEGORY_ICON: Record<string, string> = {
  image: 'image',
  audio: 'audio-lines',
  video: 'film',
};

/** Old tool id -> canonical convert tool id */
export const LEGACY_TOOL_ID_MAP: Record<string, string> = {
  'png-to-jpg': convertToolId('image', 'png', 'jpg'),
  'jpg-to-webp': convertToolId('image', 'jpg', 'webp'),
  'heic-to-jpg': convertToolId('image', 'heic', 'jpg'),
  'mp3-to-wav': convertToolId('audio', 'mp3', 'wav'),
  'wav-to-mp3': convertToolId('audio', 'wav', 'mp3'),
  'mp3-to-ogg': convertToolId('audio', 'mp3', 'ogg'),
  'ogg-to-mp3': convertToolId('audio', 'ogg', 'mp3'),
  'flac-to-mp3': convertToolId('audio', 'flac', 'mp3'),
  'mp4-to-webm': convertToolId('video', 'mp4', 'webm'),
  'video-to-gif': convertToolId('video', 'mp4', 'gif'),
};

function relatedFor(kind: string, from: FormatId, to: FormatId): string[] {
  const pairs = allConvertPairs().filter((p) => p.kind === kind && p.from === from && p.to !== to);
  const ids = pairs.slice(0, 2).map((p) => convertToolId(p.kind, p.from, p.to));
  if (kind === 'image' && !ids.includes('compress-image')) {
    return [...ids, 'compress-image'].slice(0, 3);
  }
  return ids;
}

export function expandConvertTools(): ToolDefinition[] {
  return allConvertPairs().map(({ kind, from, to, crossKind }) => {
    const id = convertToolId(kind, from, to);
    const fromSpec = getFormat(from)!;
    return defineConvertTool(id, kind, from, to, fromSpec.labelEn, Boolean(crossKind));
  });
}

function defineConvertTool(
  id: string,
  kind: 'image' | 'audio' | 'video',
  from: FormatId,
  to: FormatId,
  fromLabel: string,
  crossKind: boolean,
): ToolDefinition {
  const category = kind === 'image' ? 'image' : kind === 'audio' ? 'audio' : 'video';
  const seoEn = convertSeo(kind, from, to, 'en', crossKind);
  const toLabel = getFormat(to)?.labelEn ?? to;
  const label = crossKind ? `${fromLabel} to ${toLabel} (audio)` : `${fromLabel} to ${toLabel}`;
  return {
    id,
    label,
    icon: CATEGORY_ICON[kind] ?? 'image',
    category,
    seo: seoEn,
    related: relatedFor(kind, from, to),
    heavyClient: kind !== 'image' || crossKind,
    usesWorker: kind === 'image' && !crossKind,
  };
}

export function resolveToolId(id: string): string {
  return LEGACY_TOOL_ID_MAP[id] ?? id;
}

export function isConvertToolId(id: string): boolean {
  return id.startsWith('convert-') && id.includes('-to-');
}
