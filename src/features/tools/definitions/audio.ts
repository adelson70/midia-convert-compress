import { defineTool } from '../definition';

export const mp3ToWavTool = defineTool({
  id: 'mp3-to-wav',
  label: 'MP3 to WAV',
  icon: 'audio-lines',
  category: 'audio',
  seo: {
    title: 'Convert MP3 to WAV',
    description:
      'Convert MP3 to WAV in your browser with FFmpeg.wasm. Private, free, no upload — ideal for editing workflows.',
    keyword: 'convert mp3 to wav',
  },
  related: ['wav-to-mp3', 'trim-audio'],
  heavyClient: true,
  usesWorker: false,
});

export const wavToMp3Tool = defineTool({
  id: 'wav-to-mp3',
  label: 'WAV to MP3',
  icon: 'audio-lines',
  category: 'audio',
  seo: {
    title: 'Convert WAV to MP3',
    description:
      'Convert WAV to MP3 locally in the browser. Smaller files without sending audio to a server.',
    keyword: 'convert wav to mp3',
  },
  related: ['mp3-to-wav', 'merge-audio'],
  heavyClient: true,
  usesWorker: false,
});

export const mp3ToOggTool = defineTool({
  id: 'mp3-to-ogg',
  label: 'MP3 to OGG',
  icon: 'audio-lines',
  category: 'audio',
  seo: {
    title: 'Convert MP3 to OGG',
    description: 'Encode MP3 to OGG Vorbis in the browser with FFmpeg.wasm. No upload, free and private.',
    keyword: 'convert mp3 to ogg',
  },
  related: ['ogg-to-mp3', 'mp3-to-wav'],
  heavyClient: true,
  usesWorker: false,
});

export const oggToMp3Tool = defineTool({
  id: 'ogg-to-mp3',
  label: 'OGG to MP3',
  icon: 'audio-lines',
  category: 'audio',
  seo: {
    title: 'Convert OGG to MP3',
    description: 'Convert OGG Vorbis to MP3 locally. Smaller compatible files without cloud upload.',
    keyword: 'convert ogg to mp3',
  },
  related: ['mp3-to-ogg', 'wav-to-mp3'],
  heavyClient: true,
  usesWorker: false,
});

export const flacToMp3Tool = defineTool({
  id: 'flac-to-mp3',
  label: 'FLAC to MP3',
  icon: 'audio-lines',
  category: 'audio',
  seo: {
    title: 'Convert FLAC to MP3',
    description: 'Transcode FLAC lossless audio to MP3 in your browser. Files never leave your device.',
    keyword: 'convert flac to mp3',
  },
  related: ['wav-to-mp3', 'mp3-to-ogg'],
  heavyClient: true,
  usesWorker: false,
});

export const trimAudioTool = defineTool({
  id: 'trim-audio',
  label: 'Trim audio',
  icon: 'audio-lines',
  category: 'audio',
  seo: {
    title: 'Trim audio online',
    description:
      'Cut audio by start and end time in seconds using FFmpeg in the browser. MP3, WAV, OGG and more.',
    keyword: 'trim audio online',
  },
  related: ['merge-audio', 'convert-audio-mp3-to-wav'],
  heavyClient: true,
  usesWorker: false,
});

export const mergeAudioTool = defineTool({
  id: 'merge-audio',
  label: 'Merge audio',
  icon: 'audio-lines',
  category: 'audio',
  seo: {
    title: 'Merge audio files',
    description:
      'Join multiple audio tracks into one MP3 or WAV file locally. No upload, powered by FFmpeg.wasm.',
    keyword: 'merge audio files',
  },
  related: ['trim-audio', 'convert-audio-wav-to-mp3'],
  heavyClient: true,
  usesWorker: false,
});

export const normalizeAudioTool = defineTool({
  id: 'normalize-audio',
  label: 'Normalize audio',
  icon: 'audio-lines',
  category: 'audio',
  seo: {
    title: 'Normalize audio loudness',
    description:
      'Balance volume with FFmpeg loudnorm in the browser. Output MP3 — ideal for podcasts and voice clips.',
    keyword: 'normalize audio loudness',
  },
  related: ['merge-audio', 'convert-audio-wav-to-mp3'],
  heavyClient: true,
  usesWorker: false,
});

export const audioToAacTool = defineTool({
  id: 'audio-to-aac',
  label: 'Audio to AAC',
  icon: 'audio-lines',
  category: 'audio',
  seo: {
    title: 'Convert audio to AAC',
    description:
      'Encode MP3, WAV, or other audio to AAC (.m4a) locally with FFmpeg.wasm. No cloud upload.',
    keyword: 'convert audio to aac',
  },
  related: ['convert-audio-wav-to-mp3', 'convert-audio-mp3-to-ogg'],
  heavyClient: true,
  usesWorker: false,
});
