import type { FormatId, MediaKind } from './types';

export type ConvertEngine = 'canvas' | 'native' | 'ffmpeg';

export interface TargetSpec {
  readonly id: FormatId;
  readonly engine: ConvertEngine;
  /** Requires loading FFmpeg (~32MB) */
  readonly heavy?: boolean;
  /** Only available when browser canvas supports encoding */
  readonly browserOnly?: boolean;
}

const IMAGE_CANVAS: FormatId[] = ['jpg', 'png', 'webp', 'avif'];
const IMAGE_NATIVE: FormatId[] = ['bmp'];
const IMAGE_FFMPEG: FormatId[] = ['gif', 'tiff'];

const AUDIO_ALL: FormatId[] = ['mp3', 'wav', 'ogg', 'flac', 'm4a', 'aac', 'opus'];
const VIDEO_ALL: FormatId[] = ['mp4', 'webm', 'mov', 'mkv', 'avi', 'm4v', 'gif'];

function imageTargets(): TargetSpec[] {
  const out: TargetSpec[] = [];
  for (const id of IMAGE_CANVAS) {
    out.push({
      id,
      engine: 'canvas',
      browserOnly: id === 'avif',
    });
  }
  for (const id of IMAGE_NATIVE) {
    out.push({ id, engine: 'native' });
  }
  for (const id of IMAGE_FFMPEG) {
    out.push({ id, engine: 'ffmpeg', heavy: true });
  }
  return out;
}

function audioTargets(): TargetSpec[] {
  return AUDIO_ALL.map((id) => ({ id, engine: 'ffmpeg' as const, heavy: true }));
}

function videoTargets(): TargetSpec[] {
  return VIDEO_ALL.map((id) => ({
    id,
    engine: 'ffmpeg' as const,
    heavy: true,
  }));
}

function videoToAudioTargets(): TargetSpec[] {
  return AUDIO_ALL.map((id) => ({
    id,
    engine: 'ffmpeg' as const,
    heavy: true,
  }));
}

const IMAGE_SOURCE: FormatId[] = ['png', 'jpg', 'webp', 'gif', 'bmp', 'heic', 'avif', 'tiff'];

export function targetsForSource(from: FormatId, sourceKind: MediaKind): TargetSpec[] {
  if (sourceKind === 'image') {
    return imageTargets().filter((t) => t.id !== from);
  }
  if (sourceKind === 'audio') {
    return audioTargets().filter((t) => t.id !== from);
  }
  if (sourceKind === 'video') {
    return [...videoTargets(), ...videoToAudioTargets()].filter((t) => t.id !== from);
  }
  return [];
}

export function allowedTargetIds(from: FormatId, sourceKind: MediaKind): FormatId[] {
  return targetsForSource(from, sourceKind).map((t) => t.id);
}

export function targetSpec(from: FormatId, to: FormatId, sourceKind: MediaKind): TargetSpec | undefined {
  return targetsForSource(from, sourceKind).find((t) => t.id === to);
}

export function intersectBulkTargets(
  rows: { from: FormatId | null; kind: 'image' | 'audio' | 'video' | 'unknown' }[],
): FormatId[] {
  const valid = rows.filter((r): r is { from: FormatId; kind: 'image' | 'audio' | 'video' } =>
    Boolean(r.from && r.kind !== 'unknown'),
  );
  if (valid.length === 0) return [];
  let set = new Set(allowedTargetIds(valid[0]!.from, valid[0]!.kind));
  for (let i = 1; i < valid.length; i++) {
    const next = new Set(allowedTargetIds(valid[i]!.from, valid[i]!.kind));
    set = new Set([...set].filter((id) => next.has(id)));
  }
  return [...set];
}

export function allConvertPairs(): {
  kind: MediaKind;
  from: FormatId;
  to: FormatId;
  crossKind?: boolean;
}[] {
  const pairs: { kind: MediaKind; from: FormatId; to: FormatId; crossKind?: boolean }[] = [];

  for (const from of IMAGE_SOURCE) {
    for (const t of imageTargets()) {
      if (t.id === from) continue;
      pairs.push({ kind: 'image', from, to: t.id });
    }
  }

  for (const from of AUDIO_ALL) {
    for (const t of audioTargets()) {
      if (t.id === from) continue;
      pairs.push({ kind: 'audio', from, to: t.id });
    }
  }

  for (const from of VIDEO_ALL) {
    for (const t of videoTargets()) {
      if (t.id === from) continue;
      pairs.push({ kind: 'video', from, to: t.id });
    }
    for (const t of videoToAudioTargets()) {
      pairs.push({ kind: 'video', from, to: t.id, crossKind: true });
    }
  }

  return pairs;
}

let canvasAvif: boolean | null = null;

export function resetCanvasAvifProbeForTests(): void {
  canvasAvif = null;
}

export async function canvasSupportsAvif(): Promise<boolean> {
  if (canvasAvif !== null) return canvasAvif;
  if (typeof document === 'undefined') {
    canvasAvif = false;
    return false;
  }
  try {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((b) => resolve(b), 'image/avif', 0.5);
    });
    canvasAvif = blob !== null && blob.type === 'image/avif';
  } catch {
    canvasAvif = false;
  }
  return canvasAvif;
}

export function filterTargetsForRuntime(
  targets: TargetSpec[],
  avifOk: boolean,
): TargetSpec[] {
  return targets.filter((t) => {
    if (t.id === 'avif' && t.browserOnly && !avifOk) return false;
    return true;
  });
}
