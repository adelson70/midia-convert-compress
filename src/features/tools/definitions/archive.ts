import { defineTool } from '../definition';

export const createZipTool = defineTool({
  id: 'create-zip',
  label: 'Create ZIP',
  icon: 'archive',
  category: 'archive',
  seo: {
    title: 'Create ZIP online',
    description:
      'Pack files into a ZIP archive in your browser. Drag multiple files, download instantly — no upload to servers.',
    keyword: 'create zip online',
  },
  related: ['extract-zip', 'compress-image'],
  heavyClient: true,
});

export const extractZipTool = defineTool({
  id: 'extract-zip',
  label: 'Extract ZIP',
  icon: 'folder-open',
  category: 'archive',
  seo: {
    title: 'Extract ZIP online',
    description:
      'Unzip .zip files locally and download the contents. Private, free, works offline after the page loads.',
    keyword: 'extract zip online',
  },
  related: ['create-zip'],
  heavyClient: true,
});
