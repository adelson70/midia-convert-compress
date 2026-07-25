import { defineTool } from '../definition';

export const imageToPdfTool = defineTool({
  id: 'image-to-pdf',
  label: 'Image to PDF',
  icon: 'file-text',
  category: 'pdf',
  seo: {
    title: 'Image to PDF',
    description:
      'Turn JPG, PNG or WebP images into a PDF in your browser. Free, private, no upload — one or many images per file.',
    keyword: 'image to pdf',
  },
  related: ['merge-pdf', 'convert-image-png-to-jpg', 'compress-image'],
  heavyClient: true,
});

export const mergePdfTool = defineTool({
  id: 'merge-pdf',
  label: 'Merge PDF',
  icon: 'files',
  category: 'pdf',
  seo: {
    title: 'Merge PDF online',
    description:
      'Combine multiple PDF files into one document locally. No account, no watermark, files stay on your device.',
    keyword: 'merge pdf online',
  },
  related: ['split-pdf', 'image-to-pdf', 'pdf-to-images'],
  heavyClient: true,
});

export const splitPdfTool = defineTool({
  id: 'split-pdf',
  label: 'Split PDF',
  icon: 'scissors',
  category: 'pdf',
  seo: {
    title: 'Split PDF online',
    description:
      'Extract every page into its own PDF or download a single page — processed entirely in your browser.',
    keyword: 'split pdf online',
  },
  related: ['merge-pdf', 'pdf-to-images'],
  heavyClient: true,
});

export const pdfToImagesTool = defineTool({
  id: 'pdf-to-images',
  label: 'PDF to images',
  icon: 'images',
  category: 'pdf',
  seo: {
    title: 'PDF to images',
    description:
      'Convert PDF pages to PNG images locally. Preview and download a ZIP of all pages — nothing uploaded.',
    keyword: 'pdf to images',
  },
  related: ['image-to-pdf', 'merge-pdf'],
  heavyClient: true,
});

export const rotatePdfTool = defineTool({
  id: 'rotate-pdf',
  label: 'Rotate PDF',
  icon: 'rotate-cw',
  category: 'pdf',
  seo: {
    title: 'Rotate PDF online',
    description:
      'Rotate all pages in a PDF by 90°, 180° or 270° in your browser. Free and private — no upload.',
    keyword: 'rotate pdf online',
  },
  related: ['reorder-pdf', 'merge-pdf'],
  heavyClient: true,
});

export const reorderPdfTool = defineTool({
  id: 'reorder-pdf',
  label: 'Reorder PDF pages',
  icon: 'list-ordered',
  category: 'pdf',
  seo: {
    title: 'Reorder PDF pages',
    description:
      'Change page order in a PDF locally. Enter the new sequence and download — files never leave your device.',
    keyword: 'reorder pdf pages',
  },
  related: ['rotate-pdf', 'split-pdf'],
  heavyClient: true,
});

export const compressPdfTool = defineTool({
  id: 'compress-pdf',
  label: 'Compress PDF',
  icon: 'file-minus',
  category: 'pdf',
  seo: {
    title: 'Compress PDF online',
    description:
      'Optimize PDF structure in the browser for a smaller file when possible. Client-side only, no cloud upload.',
    keyword: 'compress pdf online',
  },
  related: ['merge-pdf', 'split-pdf'],
  heavyClient: true,
});
