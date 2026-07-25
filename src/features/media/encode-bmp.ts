/**
 * Encode RGBA ImageData as 24-bit BMP (BI_RGB).
 */
export function encodeBmpFromRgba(
  data: Uint8ClampedArray,
  width: number,
  height: number,
): Blob {
  const rowBytes = Math.ceil((width * 3) / 4) * 4;
  const pixelDataSize = rowBytes * height;
  const fileSize = 54 + pixelDataSize;
  const buffer = new ArrayBuffer(fileSize);
  const view = new DataView(buffer);
  let offset = 0;

  const writeU16 = (v: number) => {
    view.setUint16(offset, v, true);
    offset += 2;
  };
  const writeU32 = (v: number) => {
    view.setUint32(offset, v, true);
    offset += 4;
  };

  writeU16(0x4d42);
  writeU32(fileSize);
  writeU16(0);
  writeU16(0);
  writeU32(54);
  writeU32(40);
  writeU32(width);
  writeU32(height);
  writeU16(1);
  writeU16(24);
  writeU32(0);
  writeU32(pixelDataSize);
  writeU32(2835);
  writeU32(2835);
  writeU32(0);
  writeU32(0);

  const bytes = new Uint8Array(buffer);
  let p = 54;
  const pad = rowBytes - width * 3;
  for (let y = height - 1; y >= 0; y--) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      bytes[p++] = data[i]!;
      bytes[p++] = data[i + 1]!;
      bytes[p++] = data[i + 2]!;
    }
    for (let k = 0; k < pad; k++) bytes[p++] = 0;
  }

  return new Blob([buffer], { type: 'image/bmp' });
}

export async function fileToBmpBlob(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas not supported');
    ctx.drawImage(bitmap, 0, 0);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    return encodeBmpFromRgba(imageData.data, canvas.width, canvas.height);
  } finally {
    bitmap.close();
  }
}
