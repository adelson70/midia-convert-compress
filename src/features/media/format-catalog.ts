import type { FormatId, FormatSpec, MediaKind } from './types';
import {
  allConvertPairs as allPairsFromMatrix,
  allowedTargetIds,
  intersectBulkTargets,
  targetsForSource,
  type TargetSpec,
} from './format-targets';

export type { TargetSpec };

export const FORMATS: readonly FormatSpec[] = [
  { id: 'png', kind: 'image', ext: 'png', mime: 'image/png', labelEn: 'PNG', labelPt: 'PNG', accept: 'image/png,.png' },
  { id: 'jpg', kind: 'image', ext: 'jpg', mime: 'image/jpeg', labelEn: 'JPG', labelPt: 'JPG', accept: 'image/jpeg,.jpg,.jpeg' },
  { id: 'webp', kind: 'image', ext: 'webp', mime: 'image/webp', labelEn: 'WebP', labelPt: 'WebP', accept: 'image/webp,.webp' },
  { id: 'gif', kind: 'image', ext: 'gif', mime: 'image/gif', labelEn: 'GIF', labelPt: 'GIF', accept: 'image/gif,.gif' },
  { id: 'bmp', kind: 'image', ext: 'bmp', mime: 'image/bmp', labelEn: 'BMP', labelPt: 'BMP', accept: 'image/bmp,.bmp' },
  { id: 'heic', kind: 'image', ext: 'heic', mime: 'image/heic', labelEn: 'HEIC', labelPt: 'HEIC', accept: 'image/heic,image/heif,.heic,.heif' },
  { id: 'avif', kind: 'image', ext: 'avif', mime: 'image/avif', labelEn: 'AVIF', labelPt: 'AVIF', accept: 'image/avif,.avif' },
  { id: 'tiff', kind: 'image', ext: 'tiff', mime: 'image/tiff', labelEn: 'TIFF', labelPt: 'TIFF', accept: 'image/tiff,.tif,.tiff' },
  { id: 'mp3', kind: 'audio', ext: 'mp3', mime: 'audio/mpeg', labelEn: 'MP3', labelPt: 'MP3', accept: 'audio/mpeg,.mp3' },
  { id: 'wav', kind: 'audio', ext: 'wav', mime: 'audio/wav', labelEn: 'WAV', labelPt: 'WAV', accept: 'audio/wav,.wav' },
  { id: 'ogg', kind: 'audio', ext: 'ogg', mime: 'audio/ogg', labelEn: 'OGG', labelPt: 'OGG', accept: 'audio/ogg,.ogg' },
  { id: 'flac', kind: 'audio', ext: 'flac', mime: 'audio/flac', labelEn: 'FLAC', labelPt: 'FLAC', accept: 'audio/flac,.flac' },
  { id: 'm4a', kind: 'audio', ext: 'm4a', mime: 'audio/mp4', labelEn: 'M4A', labelPt: 'M4A', accept: 'audio/mp4,.m4a' },
  { id: 'aac', kind: 'audio', ext: 'aac', mime: 'audio/aac', labelEn: 'AAC', labelPt: 'AAC', accept: 'audio/aac,.aac' },
  { id: 'opus', kind: 'audio', ext: 'opus', mime: 'audio/opus', labelEn: 'Opus', labelPt: 'Opus', accept: 'audio/opus,.opus' },
  { id: 'mp4', kind: 'video', ext: 'mp4', mime: 'video/mp4', labelEn: 'MP4', labelPt: 'MP4', accept: 'video/mp4,.mp4' },
  { id: 'webm', kind: 'video', ext: 'webm', mime: 'video/webm', labelEn: 'WEBM', labelPt: 'WEBM', accept: 'video/webm,.webm' },
  { id: 'mov', kind: 'video', ext: 'mov', mime: 'video/quicktime', labelEn: 'MOV', labelPt: 'MOV', accept: 'video/quicktime,.mov' },
  { id: 'mkv', kind: 'video', ext: 'mkv', mime: 'video/x-matroska', labelEn: 'MKV', labelPt: 'MKV', accept: 'video/x-matroska,.mkv' },
  { id: 'avi', kind: 'video', ext: 'avi', mime: 'video/x-msvideo', labelEn: 'AVI', labelPt: 'AVI', accept: 'video/x-msvideo,.avi' },
  { id: 'm4v', kind: 'video', ext: 'm4v', mime: 'video/x-m4v', labelEn: 'M4V', labelPt: 'M4V', accept: 'video/x-m4v,.m4v' },
];

const byId = new Map(FORMATS.map((f) => [f.id, f]));

export function getFormat(id: FormatId): FormatSpec | undefined {
  return byId.get(id);
}

export function formatsForKind(kind: MediaKind): FormatSpec[] {
  return FORMATS.filter((f) => f.kind === kind);
}

/** @deprecated Use allowedTargets(from) with detected kind, or targetsForSource */
export function outputFormatsForKind(kind: MediaKind): FormatId[] {
  if (kind === 'image') {
    return allowedTargetIds('png', 'image');
  }
  if (kind === 'audio') {
    return allowedTargetIds('mp3', 'audio');
  }
  return allowedTargetIds('mp4', 'video');
}

export function allowedTargets(from: FormatId): FormatId[] {
  const spec = getFormat(from);
  if (!spec) return [];
  return allowedTargetIds(from, spec.kind);
}

export function allConvertPairs(): { kind: MediaKind; from: FormatId; to: FormatId }[] {
  return allPairsFromMatrix().map(({ kind, from, to }) => ({ kind, from, to }));
}

export { targetsForSource, intersectBulkTargets, allowedTargetIds };

export const DROPZONE_ACCEPT = FORMATS.map((f) => f.accept).join(',');
