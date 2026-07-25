import { describe, expect, it } from 'vitest';
import { reorderPdf } from './pdf-ops';
import { PDFDocument } from 'pdf-lib';

async function tinyPdf(pageCount: number): Promise<File> {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pageCount; i++) doc.addPage();
  const bytes = await doc.save();
  return new File([Uint8Array.from(bytes)], 'test.pdf', { type: 'application/pdf' });
}

describe('reorderPdf', () => {
  it('reorders pages', async () => {
    const file = await tinyPdf(3);
    const out = await reorderPdf(file, [3, 1, 2]);
    const loaded = await PDFDocument.load(out);
    expect(loaded.getPageCount()).toBe(3);
  });

  it('rejects invalid order length', async () => {
    const file = await tinyPdf(2);
    await expect(reorderPdf(file, [1])).rejects.toThrow(/all 2 pages/);
  });
});
