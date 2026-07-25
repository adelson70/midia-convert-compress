import { detectFromFile } from './detect-media';
import { optimizeImageFile } from './optimize-image';
import { zipBlobs } from '@/features/tools/archive/zip-ops';

export interface OptimizeResultItem {
  readonly name: string;
  readonly blob: Blob;
}

export interface OptimizeBatchOptions {
  readonly imageQuality: number;
  readonly videoCrf: number;
  readonly onProgress?: (message: string) => void;
}

export async function runOptimizeBatch(
  files: readonly File[],
  options: OptimizeBatchOptions,
): Promise<OptimizeResultItem[]> {
  const out: OptimizeResultItem[] = [];
  let imageIndex = 0;
  let videoIndex = 0;
  const hasVideo = files.some((f) => detectFromFile(f)?.kind === 'video');
  const videoApi = hasVideo
    ? await import('@/features/tools/audio/ffmpeg-client')
    : null;

  for (const file of files) {
    const detected = detectFromFile(file);
    if (!detected) continue;
    if (detected.kind === 'image') {
      imageIndex += 1;
      options.onProgress?.(`Image ${imageIndex}`);
      const { blob, name } = await optimizeImageFile(file, {
        qualityPercent: options.imageQuality,
      });
      out.push({ blob, name });
    } else if (detected.kind === 'video') {
      if (!videoApi) throw new Error('Video engine unavailable');
      videoIndex += 1;
      options.onProgress?.(`Video ${videoIndex}`);
      const blob = await videoApi.compressVideo(file, options.videoCrf, options.onProgress);
      const base = file.name.replace(/\.[^.]+$/, '') || 'video';
      out.push({ blob, name: `${base}-optimized.mp4` });
    }
  }
  return out;
}

export async function zipOptimizeResults(items: readonly OptimizeResultItem[]): Promise<Blob> {
  return zipBlobs(items.map((i) => ({ name: i.name, blob: i.blob })));
}
