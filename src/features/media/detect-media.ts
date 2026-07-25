import { getFormat, formatsForKind } from './format-catalog';
import type { FormatId, MediaKind } from './types';

const EXT_ALIASES: Record<string, FormatId> = {
  jpeg: 'jpg',
  heif: 'heic',
  tif: 'tiff',
  opus: 'opus',
};

export interface DetectedMedia {
  readonly kind: MediaKind;
  readonly formatId: FormatId;
  readonly ext: string;
}

export function normalizeExt(raw: string): string {
  return raw.toLowerCase().replace(/^\./, '');
}

export function detectFromFilename(name: string): DetectedMedia | null {
  const match = /\.([^.]+)$/.exec(name);
  if (!match) return null;
  const ext = normalizeExt(match[1]!);
  const id = (EXT_ALIASES[ext] ?? ext) as FormatId;
  const spec = getFormat(id);
  if (!spec) return null;
  return { kind: spec.kind, formatId: spec.id, ext: spec.ext };
}

export function detectFromFile(file: File): DetectedMedia | null {
  const fromName = detectFromFilename(file.name);
  if (fromName) return fromName;
  for (const kind of ['image', 'audio', 'video'] as const) {
    for (const f of formatsForKind(kind)) {
      if (file.type && file.type.split(';')[0] === f.mime.split(';')[0]) {
        return { kind: f.kind, formatId: f.id, ext: f.ext };
      }
    }
  }
  return null;
}

export function defaultTargetFor(source: FormatId): FormatId | null {
  const spec = getFormat(source);
  if (!spec) return null;
  if (spec.kind === 'image') {
    if (source === 'heic' || source === 'avif' || source === 'tiff' || source === 'bmp') return 'jpg';
    if (source === 'png') return 'jpg';
    return 'webp';
  }
  if (spec.kind === 'audio') {
    if (source === 'wav' || source === 'flac') return 'mp3';
    if (source === 'aac') return 'm4a';
    if (source === 'opus') return 'ogg';
    return 'mp3';
  }
  if (source === 'gif') return 'mp4';
  if (source === 'webm') return 'mp4';
  return 'webm';
}
