import { PDFDocument, degrees } from 'pdf-lib';
import { fileToRasterBytes } from './raster-bytes';

export async function imagesToPdf(files: readonly File[]): Promise<Uint8Array> {
  if (files.length === 0) throw new Error('No images selected');

  const pdf = await PDFDocument.create();

  for (const file of files) {
    const { bytes, kind } = await fileToRasterBytes(file);
    const image =
      kind === 'png' ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes);
    const { width, height } = image.scale(1);
    const page = pdf.addPage([width, height]);
    page.drawImage(image, { x: 0, y: 0, width, height });
  }

  return pdf.save();
}

export async function mergePdfs(files: readonly File[]): Promise<Uint8Array> {
  if (files.length === 0) throw new Error('No PDFs selected');

  const merged = await PDFDocument.create();

  for (const file of files) {
    const bytes = await file.arrayBuffer();
    const doc = await PDFDocument.load(bytes);
    const copied = await merged.copyPages(doc, doc.getPageIndices());
    for (const page of copied) merged.addPage(page);
  }

  return merged.save();
}

/** One PDF per page in the source document. */
export async function splitPdfToPages(file: File): Promise<{ name: string; bytes: Uint8Array }[]> {
  const source = await PDFDocument.load(await file.arrayBuffer());
  const baseName = file.name.replace(/\.pdf$/i, '') || 'document';
  const outputs: { name: string; bytes: Uint8Array }[] = [];
  const total = source.getPageCount();

  for (let i = 0; i < total; i++) {
    const doc = await PDFDocument.create();
    const [page] = await doc.copyPages(source, [i]);
    doc.addPage(page);
    outputs.push({
      name: `${baseName}-page-${i + 1}.pdf`,
      bytes: await doc.save(),
    });
  }

  return outputs;
}

export async function rotatePdf(
  file: File,
  angle: 90 | 180 | 270,
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(await file.arrayBuffer());
  for (const page of doc.getPages()) {
    page.setRotation(degrees(angle));
  }
  return doc.save({ useObjectStreams: true });
}

/** `order` is 1-based page numbers, e.g. [3, 1, 2]. */
export async function reorderPdf(file: File, order: readonly number[]): Promise<Uint8Array> {
  const source = await PDFDocument.load(await file.arrayBuffer());
  const total = source.getPageCount();
  const indices = order.map((oneBased) => {
    if (!Number.isInteger(oneBased) || oneBased < 1 || oneBased > total) {
      throw new Error(`Invalid page number: ${oneBased}`);
    }
    return oneBased - 1;
  });
  if (indices.length !== total) {
    throw new Error(`Provide all ${total} pages in the order (comma-separated).`);
  }
  const out = await PDFDocument.create();
  const copied = await out.copyPages(source, indices);
  for (const page of copied) out.addPage(page);
  return out.save({ useObjectStreams: true });
}

/** Re-saves with object streams; best-effort size reduction without rasterizing. */
export async function compressPdf(file: File): Promise<Uint8Array> {
  const doc = await PDFDocument.load(await file.arrayBuffer());
  return doc.save({ useObjectStreams: true });
}
