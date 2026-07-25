import { defineTool } from '../definition';

export const pngToJpgTool = defineTool({
  id: 'png-to-jpg',
  label: 'PNG to JPG',
  icon: 'image',
  category: 'image',
  seo: {
    title: 'Convert PNG to JPG',
    description:
      'Convert PNG images to JPG in your browser. Free, fast, and private — files never leave your device.',
    keyword: 'convert png to jpg',
  },
  related: ['jpg-to-webp', 'compress-image', 'image-to-pdf'],
  usesWorker: true,
});

export const jpgToWebpTool = defineTool({
  id: 'jpg-to-webp',
  label: 'JPG to WebP',
  icon: 'image',
  category: 'image',
  seo: {
    title: 'Convert JPG to WebP',
    description:
      'Convert JPG/JPEG images to WebP locally. Smaller files with no upload and no watermark.',
    keyword: 'convert jpg to webp',
  },
  related: ['png-to-jpg', 'compress-image'],
  usesWorker: true,
});

export const compressImageTool = defineTool({
  id: 'compress-image',
  label: 'Compress image',
  icon: 'minimize-2',
  category: 'image',
  seo: {
    title: 'Compress image online',
    description:
      'Reduce image file size in your browser. Adjust quality and download — 100% client-side, no upload.',
    keyword: 'compress image online',
  },
  related: ['convert-image-png-to-jpg', 'convert-image-jpg-to-webp'],
  usesWorker: true,
});

export const heicToJpgTool = defineTool({
  id: 'heic-to-jpg',
  label: 'HEIC to JPG',
  icon: 'image',
  category: 'image',
  seo: {
    title: 'Convert HEIC to JPG',
    description:
      'Open iPhone HEIC/HEIF photos and save as JPG in your browser. Private conversion with heic2any — no upload.',
    keyword: 'convert heic to jpg',
  },
  related: ['batch-convert-images', 'compress-image'],
  usesWorker: false,
  heavyClient: true,
});

export const batchConvertImagesTool = defineTool({
  id: 'batch-convert-images',
  label: 'Batch convert images',
  icon: 'image',
  category: 'image',
  seo: {
    title: 'Batch convert images',
    description:
      'Convert many images to JPG, WebP, or PNG at once and download a ZIP. HEIC supported — all processing stays local.',
    keyword: 'batch convert images',
  },
  related: ['convert-image-heic-to-jpg', 'convert-image-png-to-jpg'],
  usesWorker: true,
});
