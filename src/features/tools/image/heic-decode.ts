const HEIC_RE = /\.(heic|heif)$/i;

export function isHeicFile(file: File): boolean {
  if (HEIC_RE.test(file.name)) return true;
  const t = file.type.toLowerCase();
  return t === 'image/heic' || t === 'image/heif';
}

export async function heicToJpegBlob(file: File, qualityPercent: number): Promise<Blob> {
  const heic2any = (await import('heic2any')).default;
  const quality = Math.min(1, Math.max(0.1, qualityPercent / 100));
  const result = await heic2any({
    blob: file,
    toType: 'image/jpeg',
    quality,
  });
  const blob = Array.isArray(result) ? result[0] : result;
  if (!blob) throw new Error('HEIC conversion failed');
  return blob;
}

/** Decode HEIC to JPEG File when needed; otherwise return the original file. */
export async function ensureRasterImageFile(file: File, qualityPercent = 90): Promise<File> {
  if (!isHeicFile(file)) return file;
  const blob = await heicToJpegBlob(file, qualityPercent);
  const base = file.name.replace(HEIC_RE, '') || 'image';
  return new File([blob], `${base}.jpg`, { type: 'image/jpeg' });
}
