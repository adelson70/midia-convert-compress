import type { ImageOutputFormat } from '@/features/tools/image/process-image';
import { extensionForFormat } from '@/features/tools/image/process-image';
import { ensureRasterImageFile } from '@/features/tools/image/heic-decode';
import { processImage } from '@/features/tools/image/run-process';
import { getFormat } from './format-catalog';
import { detectFromFile } from './detect-media';
import { fileToBmpBlob } from './encode-bmp';
import { canvasSupportsAvif } from './format-targets';
import type { FormatId } from './types';

export function imageOutputMime(target: FormatId): ImageOutputFormat | null {
  if (target === 'webp') return 'image/webp';
  if (target === 'png') return 'image/png';
  if (target === 'jpg') return 'image/jpeg';
  if (target === 'avif') return 'image/avif';
  return null;
}

export async function convertImageFile(
  file: File,
  target: FormatId,
  qualityPercent: number,
): Promise<{ blob: Blob; name: string }> {
  const q = qualityPercent / 100;
  const base = file.name.replace(/\.[^.]+$/, '') || 'file';
  const spec = getFormat(target);

  if (target === 'bmp') {
    const raster = await ensureRasterImageFile(file, qualityPercent);
    const blob = await fileToBmpBlob(raster);
    return { blob, name: `${base}.bmp` };
  }

  if (target === 'gif' || target === 'tiff') {
    const { transcodeMedia } = await import('@/features/tools/audio/ffmpeg-client');
    const raster = await ensureRasterImageFile(file, qualityPercent);
    const blob = await transcodeMedia(raster, target, 'image');
    return { blob, name: `${base}.${target}` };
  }

  if (target === 'avif') {
    const ok = await canvasSupportsAvif();
    if (!ok) {
      throw new Error('AVIF encoding is not supported in this browser');
    }
  }

  const mime = imageOutputMime(target);
  if (!mime) {
    throw new Error(`Unsupported image target: ${target}`);
  }

  const raster = await ensureRasterImageFile(file, qualityPercent);
  const result = await processImage(
    raster,
    { format: mime, quality: q, background: '#ffffff' },
    true,
  );
  const name = `${base}.${spec?.ext ?? extensionForFormat(mime)}`;
  return { blob: result.blob, name };
}

export async function convertMediaFile(
  file: File,
  target: FormatId,
  qualityPercent = 85,
  onStatus?: (msg: string) => void,
): Promise<{ blob: Blob; name: string }> {
  const targetSpec = getFormat(target);
  if (!targetSpec) throw new Error('Unknown format');
  const detected = detectFromFile(file);
  if (!detected) throw new Error('Unsupported file type');

  if (detected.kind === 'image') {
    if (targetSpec.kind !== 'image') {
      throw new Error('Cannot convert image to this format');
    }
    return convertImageFile(file, target, qualityPercent);
  }

  if (detected.kind === 'audio') {
    if (targetSpec.kind !== 'audio') {
      throw new Error('Cannot convert audio to this format');
    }
    const { transcodeMedia } = await import('@/features/tools/audio/ffmpeg-client');
    const outExt = targetSpec.ext;
    const blob = await transcodeMedia(file, outExt, 'audio', onStatus);
    const base = file.name.replace(/\.[^.]+$/, '') || 'file';
    return { blob, name: `${base}.${outExt}` };
  }

  if (detected.kind === 'video') {
    const { transcodeMedia } = await import('@/features/tools/audio/ffmpeg-client');
    const outExt = targetSpec.ext;
    const kind = targetSpec.kind === 'audio' ? 'video-audio' : 'video';
    const blob = await transcodeMedia(file, outExt, kind, onStatus);
    const base = file.name.replace(/\.[^.]+$/, '') || 'file';
    return { blob, name: `${base}.${outExt}` };
  }

  throw new Error('Unsupported file type');
}
