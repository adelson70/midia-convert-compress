import { defineTool } from '../definition';

export const mp4ToWebmTool = defineTool({
  id: 'mp4-to-webm',
  label: 'MP4 to WEBM',
  icon: 'film',
  category: 'video',
  seo: {
    title: 'Convert MP4 to WEBM',
    description:
      'Convert MP4 to WEBM (VP8 + Vorbis) in the browser with FFmpeg.wasm. Private, no server upload.',
    keyword: 'convert mp4 to webm',
  },
  related: ['compress-video', 'trim-video'],
  heavyClient: true,
  usesWorker: false,
});

export const compressVideoTool = defineTool({
  id: 'compress-video',
  label: 'Compress video',
  icon: 'film',
  category: 'video',
  seo: {
    title: 'Compress MP4 video',
    description:
      'Reduce MP4 file size with H.264 CRF encoding in your browser. Adjust quality and download locally.',
    keyword: 'compress mp4 online',
  },
  related: ['convert-video-mp4-to-webm', 'merge-video'],
  heavyClient: true,
  usesWorker: false,
});

export const videoToGifTool = defineTool({
  id: 'video-to-gif',
  label: 'Video to GIF',
  icon: 'film',
  category: 'video',
  seo: {
    title: 'Convert video to GIF',
    description:
      'Turn MP4 or WEBM clips into animated GIFs in the browser. Set frame rate and download — no upload.',
    keyword: 'video to gif',
  },
  related: ['video-thumbnail', 'compress-image'],
  heavyClient: true,
  usesWorker: false,
});

export const trimVideoTool = defineTool({
  id: 'trim-video',
  label: 'Trim video',
  icon: 'film',
  category: 'video',
  seo: {
    title: 'Trim video online',
    description:
      'Cut MP4 or WEBM by start and end time in seconds with FFmpeg in the browser. Fast stream copy when possible.',
    keyword: 'trim video online',
  },
  related: ['compress-video', 'video-thumbnail'],
  heavyClient: true,
  usesWorker: false,
});

export const videoThumbnailTool = defineTool({
  id: 'video-thumbnail',
  label: 'Video thumbnail',
  icon: 'film',
  category: 'video',
  seo: {
    title: 'Video frame to image',
    description:
      'Extract a single PNG or JPG frame from a video at any timestamp. Local processing with FFmpeg.wasm.',
    keyword: 'video thumbnail extractor',
  },
  related: ['video-thumbnail', 'convert-video-mp4-to-gif'],
  heavyClient: true,
  usesWorker: false,
});

export const mergeVideoTool = defineTool({
  id: 'merge-video',
  label: 'Merge video',
  icon: 'film',
  category: 'video',
  seo: {
    title: 'Merge video files',
    description:
      'Join multiple MP4 or WEBM clips into one MP4 in order — entirely in the browser, no upload.',
    keyword: 'merge mp4 online',
  },
  related: ['trim-video', 'compress-video'],
  heavyClient: true,
  usesWorker: false,
});
