import type { ImageOutputFormat } from '@/features/tools/image/process-image';
import { extensionForFormat } from '@/features/tools/image/process-image';
import { ensureRasterImageFile } from '@/features/tools/image/heic-decode';
import { processImage } from '@/features/tools/image/run-process';
import { detectFromFile } from './detect-media';

export interface OptimizeImageOptions {
  /** Encoder quality chosen by the user (1–100). */
  readonly qualityPercent: number;
}

function clampQuality(percent: number): number {
  return Math.min(0.98, Math.max(0.1, percent / 100));
}

export function formatsToTry(sourceExt: string | undefined): ImageOutputFormat[] {
  const ext = sourceExt?.toLowerCase();
  if (ext === 'jpg' || ext === 'jpeg') return ['image/webp', 'image/jpeg'];
  if (ext === 'webp') return ['image/webp'];
  if (ext === 'png' || ext === 'gif') return ['image/webp'];
  return ['image/webp', 'image/jpeg'];
}

async function encode(
  file: File,
  format: ImageOutputFormat,
  quality: number,
): Promise<Blob> {
  const result = await processImage(
    file,
    { format, quality, background: '#ffffff' },
    true,
  );
  return result.blob;
}

export async function optimizeImageFile(
  file: File,
  options: OptimizeImageOptions,
): Promise<{ blob: Blob; name: string; keptOriginal: boolean }> {
  const qualityPercent = options.qualityPercent;
  const raster = await ensureRasterImageFile(file, qualityPercent);
  const originalSize = raster.size;
  const q = clampQuality(qualityPercent);
  const detected = detectFromFile(file);
  const base = raster.name.replace(/\.[^.]+$/, '') || 'image';

  let winner: { blob: Blob; format: ImageOutputFormat } | null = null;

  for (const format of formatsToTry(detected?.ext)) {
    const blob = await encode(raster, format, q);
    if (blob.size >= originalSize) continue;
    if (!winner || blob.size < winner.blob.size) {
      winner = { blob, format };
    }
  }

  if (!winner) {
    const ext = detected?.ext ?? 'jpg';
    return {
      blob: raster,
      name: `${base}-optimized.${ext}`,
      keptOriginal: true,
    };
  }

  const ext = extensionForFormat(winner.format);
  return {
    blob: winner.blob,
    name: `${base}-optimized.${ext}`,
    keptOriginal: false,
  };
}
