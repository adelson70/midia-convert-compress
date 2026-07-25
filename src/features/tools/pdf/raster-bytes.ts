import { processImageFile } from '@/features/tools/image/process-image';

export type RasterKind = 'png' | 'jpeg';

/** Normalize any browser-decodable image to PNG or JPEG bytes for pdf-lib. */
export async function fileToRasterBytes(
  file: File,
): Promise<{ bytes: Uint8Array; kind: RasterKind }> {
  if (file.type === 'image/png') {
    return { bytes: new Uint8Array(await file.arrayBuffer()), kind: 'png' };
  }
  if (file.type === 'image/jpeg' || file.type === 'image/jpg') {
    return { bytes: new Uint8Array(await file.arrayBuffer()), kind: 'jpeg' };
  }

  const { blob } = await processImageFile(file, {
    format: 'image/jpeg',
    quality: 0.92,
    background: '#ffffff',
  });
  const buf = await blob.arrayBuffer();
  return { bytes: new Uint8Array(buf), kind: 'jpeg' };
}
