import { zipBlobs } from '@/features/tools/archive/zip-ops';

import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

export async function pdfToPngPages(
  file: File,
  onProgress?: (current: number, total: number) => void,
): Promise<{ name: string; blob: Blob }[]> {
  const pdfjs = await import('pdfjs-dist');
  pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker;

  const data = new Uint8Array(await file.arrayBuffer());
  const doc = await pdfjs.getDocument({ data }).promise;
  const total = doc.numPages;
  const base = file.name.replace(/\.pdf$/i, '') || 'page';
  const outputs: { name: string; blob: Blob }[] = [];

  for (let i = 1; i <= total; i++) {
    onProgress?.(i, total);
    const page = await doc.getPage(i);
    const viewport = page.getViewport({ scale: 2 });
    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas not supported');

    await page.render({ canvasContext: ctx, viewport, canvas }).promise;
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Render failed'))), 'image/png');
    });
    outputs.push({ name: `${base}-page-${i}.png`, blob });
  }

  return outputs;
}

export async function pdfToImagesZip(file: File): Promise<Blob> {
  const pages = await pdfToPngPages(file);
  return zipBlobs(pages);
}
