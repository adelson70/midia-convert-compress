export type MediaKind = 'image' | 'audio' | 'video';

export type ImageFormatId = 'png' | 'jpg' | 'webp' | 'gif' | 'bmp' | 'heic' | 'avif' | 'tiff';
export type AudioFormatId = 'mp3' | 'wav' | 'ogg' | 'flac' | 'm4a' | 'aac' | 'opus';
export type VideoFormatId = 'mp4' | 'webm' | 'mov' | 'mkv' | 'avi' | 'm4v' | 'gif';

export type FormatId = ImageFormatId | AudioFormatId | VideoFormatId;

export interface FormatSpec {
  readonly id: FormatId;
  readonly kind: MediaKind;
  readonly ext: string;
  readonly mime: string;
  readonly labelEn: string;
  readonly labelPt: string;
  readonly accept: string;
}

export interface ConvertPair {
  readonly kind: MediaKind;
  readonly from: FormatId;
  readonly to: FormatId;
}

export function convertToolId(kind: MediaKind, from: FormatId, to: FormatId): string {
  return `convert-${kind}-${from}-to-${to}`;
}

export function parseConvertToolId(id: string): ConvertPair | null {
  const m = /^convert-(image|audio|video)-([a-z0-9]+)-to-([a-z0-9]+)$/.exec(id);
  if (!m) return null;
  return {
    kind: m[1] as MediaKind,
    from: m[2] as FormatId,
    to: m[3] as FormatId,
  };
}
