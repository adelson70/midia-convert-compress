export type ImageOutputFormat = 'image/jpeg' | 'image/webp' | 'image/png' | 'image/avif';

export interface ProcessImageOptions {
  readonly format: ImageOutputFormat;
  readonly quality: number;
  readonly background?: string;
}

export interface ProcessImageResult {
  readonly blob: Blob;
  readonly width: number;
  readonly height: number;
}

async function encodeBitmap(
  bitmap: ImageBitmap,
  options: ProcessImageOptions,
): Promise<ProcessImageResult> {
  const { width, height } = bitmap;

  if (typeof OffscreenCanvas !== 'undefined') {
    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas not supported');

    if (options.format === 'image/jpeg') {
      ctx.fillStyle = options.background ?? '#ffffff';
      ctx.fillRect(0, 0, width, height);
    }
    ctx.drawImage(bitmap, 0, 0);

    const blob = await canvas.convertToBlob({
      type: options.format,
      quality: options.quality,
    });
    return { blob, width, height };
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas not supported');

  if (options.format === 'image/jpeg') {
    ctx.fillStyle = options.background ?? '#ffffff';
    ctx.fillRect(0, 0, width, height);
  }
  ctx.drawImage(bitmap, 0, 0);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (result) resolve(result);
        else reject(new Error('Encoding failed'));
      },
      options.format,
      options.quality,
    );
  });

  return { blob, width, height };
}

export async function processImageFile(
  file: File,
  options: ProcessImageOptions,
): Promise<ProcessImageResult> {
  const bitmap = await createImageBitmap(file);
  try {
    return await encodeBitmap(bitmap, options);
  } finally {
    bitmap.close();
  }
}

export function extensionForFormat(format: ImageOutputFormat): string {
  if (format === 'image/jpeg') return 'jpg';
  if (format === 'image/webp') return 'webp';
  if (format === 'image/avif') return 'avif';
  return 'png';
}

export function defaultOutputName(inputName: string, format: ImageOutputFormat): string {
  const base = inputName.replace(/\.[^.]+$/, '') || 'image';
  return `${base}.${extensionForFormat(format)}`;
}
