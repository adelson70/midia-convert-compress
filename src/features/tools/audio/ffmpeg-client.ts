import type { FFmpeg } from '@ffmpeg/ffmpeg';
import { PUBLIC_FFMPEG_CORE_BASE } from 'astro:env/client';

const CORE = '0.12.10';

let instance: FFmpeg | null = null;
let loading: Promise<FFmpeg> | null = null;

type FetchFileFn = (data: File | Blob | string) => Promise<Uint8Array>;
type ToBlobURLFn = (url: string, mimeType: string) => Promise<string>;

let fetchFile: FetchFileFn;
let toBlobURL: ToBlobURLFn;

async function loadFfmpegDeps(): Promise<new () => FFmpeg> {
  const [ffmpegMod, utilMod] = await Promise.all([
    import('@ffmpeg/ffmpeg'),
    import('@ffmpeg/util'),
  ]);
  fetchFile = utilMod.fetchFile;
  toBlobURL = utilMod.toBlobURL;
  return ffmpegMod.FFmpeg;
}

async function resolveCoreUrls(
  onStatus?: (message: string) => void,
): Promise<{ coreURL: string; wasmURL: string }> {
  const configuredBase = PUBLIC_FFMPEG_CORE_BASE?.replace(/\/$/, '');
  if (configuredBase) {
    onStatus?.('Loading media engine…');
    return {
      coreURL: await toBlobURL(`${configuredBase}/ffmpeg-core.js`, 'text/javascript'),
      wasmURL: await toBlobURL(`${configuredBase}/ffmpeg-core.wasm`, 'application/wasm'),
    };
  }

  const localBase = `/ffmpeg/${CORE}/`;
  if (typeof window !== 'undefined') {
    try {
      const probe = await fetch(`${localBase}ffmpeg-core.wasm`, { method: 'HEAD' });
      if (probe.ok) {
        const origin = window.location.origin;
        return {
          coreURL: await toBlobURL(`${origin}${localBase}ffmpeg-core.js`, 'text/javascript'),
          wasmURL: await toBlobURL(`${origin}${localBase}ffmpeg-core.wasm`, 'application/wasm'),
        };
      }
    } catch {
      /* use CDN */
    }
  }
  onStatus?.('Loading media engine from CDN…');
  const cdn = `https://cdn.jsdelivr.net/npm/@ffmpeg/core@${CORE}/dist/esm`;
  return {
    coreURL: await toBlobURL(`${cdn}/ffmpeg-core.js`, 'text/javascript'),
    wasmURL: await toBlobURL(`${cdn}/ffmpeg-core.wasm`, 'application/wasm'),
  };
}

export async function getFfmpeg(onStatus?: (message: string) => void): Promise<FFmpeg> {
  if (instance) return instance;
  if (!loading) {
    loading = (async () => {
      const FFmpeg = await loadFfmpegDeps();
      const ffmpeg = new FFmpeg();
      ffmpeg.on('log', ({ message }) => onStatus?.(message));
      onStatus?.('Loading media engine…');
      const urls = await resolveCoreUrls(onStatus);
      await ffmpeg.load(urls);
      instance = ffmpeg;
      return ffmpeg;
    })();
  }
  return loading;
}

function blobFromFile(data: Uint8Array | string, mime: string): Blob {
  if (typeof data === 'string') return new Blob([data], { type: mime });
  return new Blob([Uint8Array.from(data)], { type: mime });
}

function inputName(file: File): string {
  const ext = file.name.split('.').pop() ?? 'bin';
  return `input.${ext}`;
}

const MIME: Record<string, string> = {
  wav: 'audio/wav',
  mp3: 'audio/mpeg',
  ogg: 'audio/ogg',
  flac: 'audio/flac',
  m4a: 'audio/mp4',
  aac: 'audio/aac',
  opus: 'audio/opus',
  webm: 'video/webm',
  mp4: 'video/mp4',
  mov: 'video/quicktime',
  mkv: 'video/x-matroska',
  avi: 'video/x-msvideo',
  m4v: 'video/x-m4v',
  gif: 'image/gif',
  tiff: 'image/tiff',
  png: 'image/png',
  jpg: 'image/jpeg',
};

export async function convertAudio(
  file: File,
  outputExt: 'wav' | 'mp3' | 'ogg',
  onStatus?: (message: string) => void,
): Promise<Blob> {
  const ffmpeg = await getFfmpeg(onStatus);
  const inName = inputName(file);
  const outName = `output.${outputExt}`;
  await ffmpeg.writeFile(inName, await fetchFile(file));

  if (outputExt === 'wav') {
    await ffmpeg.exec(['-i', inName, '-acodec', 'pcm_s16le', outName]);
  } else if (outputExt === 'mp3') {
    await ffmpeg.exec(['-i', inName, '-codec:a', 'libmp3lame', '-qscale:a', '2', outName]);
  } else {
    await ffmpeg.exec(['-i', inName, '-codec:a', 'libvorbis', '-qscale:a', '4', outName]);
  }

  const data = await ffmpeg.readFile(outName);
  return blobFromFile(data as Uint8Array, MIME[outputExt]!);
}

export async function trimMedia(
  file: File,
  startSec: number,
  endSec: number,
  outputExt: string,
  onStatus?: (message: string) => void,
): Promise<Blob> {
  if (endSec <= startSec) throw new Error('End time must be after start time');
  const ffmpeg = await getFfmpeg(onStatus);
  const inName = inputName(file);
  const outName = `output.${outputExt}`;
  await ffmpeg.writeFile(inName, await fetchFile(file));
  await ffmpeg.exec([
    '-i',
    inName,
    '-ss',
    String(startSec),
    '-to',
    String(endSec),
    '-c',
    'copy',
    outName,
  ]);
  const data = await ffmpeg.readFile(outName);
  const mime = MIME[outputExt] ?? 'application/octet-stream';
  return blobFromFile(data as Uint8Array, mime);
}

export async function mergeAudioFiles(
  files: readonly File[],
  outputExt: 'mp3' | 'wav',
  onStatus?: (message: string) => void,
): Promise<Blob> {
  if (files.length < 2) throw new Error('Select at least two audio files');
  const ffmpeg = await getFfmpeg(onStatus);
  const listLines: string[] = [];
  for (let i = 0; i < files.length; i++) {
    const name = `part${i}.${files[i]!.name.split('.').pop() ?? 'bin'}`;
    await ffmpeg.writeFile(name, await fetchFile(files[i]!));
    listLines.push(`file '${name}'`);
  }
  await ffmpeg.writeFile('list.txt', listLines.join('\n'));
  const outName = `merged.${outputExt}`;
  if (outputExt === 'wav') {
    await ffmpeg.exec([
      '-f',
      'concat',
      '-safe',
      '0',
      '-i',
      'list.txt',
      '-acodec',
      'pcm_s16le',
      outName,
    ]);
  } else {
    await ffmpeg.exec([
      '-f',
      'concat',
      '-safe',
      '0',
      '-i',
      'list.txt',
      '-codec:a',
      'libmp3lame',
      '-qscale:a',
      '2',
      outName,
    ]);
  }
  const data = await ffmpeg.readFile(outName);
  return blobFromFile(data as Uint8Array, MIME[outputExt]!);
}

export async function convertMp4ToWebm(
  file: File,
  onStatus?: (message: string) => void,
): Promise<Blob> {
  const ffmpeg = await getFfmpeg(onStatus);
  const inName = inputName(file);
  const outName = 'output.webm';
  await ffmpeg.writeFile(inName, await fetchFile(file));
  await ffmpeg.exec([
    '-i',
    inName,
    '-c:v',
    'libvpx',
    '-crf',
    '10',
    '-b:v',
    '1M',
    '-c:a',
    'libvorbis',
    outName,
  ]);
  const data = await ffmpeg.readFile(outName);
  return blobFromFile(data as Uint8Array, MIME.webm!);
}

export async function compressVideo(
  file: File,
  crf: number,
  onStatus?: (message: string) => void,
): Promise<Blob> {
  const ffmpeg = await getFfmpeg(onStatus);
  const inName = inputName(file);
  const outName = 'output.mp4';
  await ffmpeg.writeFile(inName, await fetchFile(file));
  await ffmpeg.exec([
    '-i',
    inName,
    '-c:v',
    'libx264',
    '-crf',
    String(crf),
    '-preset',
    'fast',
    '-c:a',
    'aac',
    outName,
  ]);
  const data = await ffmpeg.readFile(outName);
  return blobFromFile(data as Uint8Array, MIME.mp4!);
}

export async function videoToGif(
  file: File,
  fps: number,
  onStatus?: (message: string) => void,
): Promise<Blob> {
  const ffmpeg = await getFfmpeg(onStatus);
  const inName = inputName(file);
  const outName = 'output.gif';
  await ffmpeg.writeFile(inName, await fetchFile(file));
  await ffmpeg.exec([
    '-i',
    inName,
    '-vf',
    `fps=${fps},scale=480:-1:flags=lanczos`,
    '-loop',
    '0',
    outName,
  ]);
  const data = await ffmpeg.readFile(outName);
  return blobFromFile(data as Uint8Array, MIME.gif!);
}

export async function videoThumbnail(
  file: File,
  timeSec: number,
  format: 'png' | 'jpg',
  onStatus?: (message: string) => void,
): Promise<Blob> {
  if (timeSec < 0) throw new Error('Time must be zero or positive');
  const ffmpeg = await getFfmpeg(onStatus);
  const inName = inputName(file);
  const outName = `frame.${format}`;
  await ffmpeg.writeFile(inName, await fetchFile(file));
  const args =
    format === 'png'
      ? ['-ss', String(timeSec), '-i', inName, '-frames:v', '1', outName]
      : ['-ss', String(timeSec), '-i', inName, '-frames:v', '1', '-q:v', '2', outName];
  await ffmpeg.exec(args);
  const data = await ffmpeg.readFile(outName);
  return blobFromFile(data as Uint8Array, MIME[format]!);
}

export async function mergeVideoFiles(
  files: readonly File[],
  onStatus?: (message: string) => void,
): Promise<Blob> {
  if (files.length < 2) throw new Error('Select at least two video files');
  const ffmpeg = await getFfmpeg(onStatus);
  const listLines: string[] = [];
  for (let i = 0; i < files.length; i++) {
    const name = `clip${i}.${files[i]!.name.split('.').pop() ?? 'mp4'}`;
    await ffmpeg.writeFile(name, await fetchFile(files[i]!));
    listLines.push(`file '${name}'`);
  }
  await ffmpeg.writeFile('list.txt', listLines.join('\n'));
  const outName = 'merged.mp4';
  await ffmpeg.exec([
    '-f',
    'concat',
    '-safe',
    '0',
    '-i',
    'list.txt',
    '-c:v',
    'libx264',
    '-preset',
    'fast',
    '-c:a',
    'aac',
    outName,
  ]);
  const data = await ffmpeg.readFile(outName);
  return blobFromFile(data as Uint8Array, MIME.mp4!);
}

export async function normalizeAudio(
  file: File,
  onStatus?: (message: string) => void,
): Promise<Blob> {
  const ffmpeg = await getFfmpeg(onStatus);
  const inName = inputName(file);
  const outName = 'output.mp3';
  await ffmpeg.writeFile(inName, await fetchFile(file));
  await ffmpeg.exec([
    '-i',
    inName,
    '-af',
    'loudnorm=I=-16:TP=-1.5:LRA=11',
    '-codec:a',
    'libmp3lame',
    '-qscale:a',
    '2',
    outName,
  ]);
  const data = await ffmpeg.readFile(outName);
  return blobFromFile(data as Uint8Array, MIME.mp3!);
}

export async function convertToAac(
  file: File,
  onStatus?: (message: string) => void,
): Promise<Blob> {
  const ffmpeg = await getFfmpeg(onStatus);
  const inName = inputName(file);
  const outName = 'output.m4a';
  await ffmpeg.writeFile(inName, await fetchFile(file));
  await ffmpeg.exec(['-i', inName, '-c:a', 'aac', '-b:a', '192k', outName]);
  const data = await ffmpeg.readFile(outName);
  return blobFromFile(data as Uint8Array, MIME.m4a!);
}

export async function transcodeMedia(
  file: File,
  outputExt: string,
  kind: 'audio' | 'video' | 'image' | 'video-audio',
  onStatus?: (message: string) => void,
): Promise<Blob> {
  const ffmpeg = await getFfmpeg(onStatus);
  const inName = inputName(file);
  const outName = `output.${outputExt}`;
  await ffmpeg.writeFile(inName, await fetchFile(file));

  if (kind === 'video-audio') {
    await execAudioExtract(ffmpeg, inName, outName, outputExt);
  } else if (kind === 'image') {
    if (outputExt === 'gif') {
      await ffmpeg.exec(['-loop', '1', '-i', inName, '-t', '2', '-vf', 'fps=8', outName]);
    } else if (outputExt === 'tiff') {
      await ffmpeg.exec(['-i', inName, '-frames:v', '1', outName]);
    } else {
      await ffmpeg.exec(['-i', inName, outName]);
    }
  } else if (kind === 'audio') {
    await execAudioEncode(ffmpeg, inName, outName, outputExt);
  } else if (kind === 'video') {
    await execVideoEncode(ffmpeg, inName, outName, outputExt);
  } else {
    await ffmpeg.exec(['-i', inName, outName]);
  }

  const data = await ffmpeg.readFile(outName);
  const mime = MIME[outputExt] ?? 'application/octet-stream';
  return blobFromFile(data as Uint8Array, mime);
}

async function execAudioEncode(
  ffmpeg: FFmpeg,
  inName: string,
  outName: string,
  outputExt: string,
): Promise<void> {
  if (outputExt === 'wav') {
    await ffmpeg.exec(['-i', inName, '-acodec', 'pcm_s16le', outName]);
  } else if (outputExt === 'mp3') {
    await ffmpeg.exec(['-i', inName, '-codec:a', 'libmp3lame', '-qscale:a', '2', outName]);
  } else if (outputExt === 'ogg') {
    await ffmpeg.exec(['-i', inName, '-codec:a', 'libvorbis', '-qscale:a', '4', outName]);
  } else if (outputExt === 'flac') {
    await ffmpeg.exec(['-i', inName, '-codec:a', 'flac', outName]);
  } else if (outputExt === 'm4a') {
    await ffmpeg.exec(['-i', inName, '-c:a', 'aac', '-b:a', '192k', outName]);
  } else if (outputExt === 'aac') {
    await ffmpeg.exec(['-i', inName, '-c:a', 'aac', '-b:a', '192k', '-f', 'adts', outName]);
  } else if (outputExt === 'opus') {
    await ffmpeg.exec(['-i', inName, '-c:a', 'libopus', '-b:a', '128k', outName]);
  } else {
    await ffmpeg.exec(['-i', inName, outName]);
  }
}

async function execAudioExtract(
  ffmpeg: FFmpeg,
  inName: string,
  outName: string,
  outputExt: string,
): Promise<void> {
  const base = ['-i', inName, '-vn'];
  if (outputExt === 'wav') {
    await ffmpeg.exec([...base, '-acodec', 'pcm_s16le', outName]);
  } else if (outputExt === 'mp3') {
    await ffmpeg.exec([...base, '-codec:a', 'libmp3lame', '-qscale:a', '2', outName]);
  } else if (outputExt === 'ogg') {
    await ffmpeg.exec([...base, '-codec:a', 'libvorbis', '-qscale:a', '4', outName]);
  } else if (outputExt === 'flac') {
    await ffmpeg.exec([...base, '-codec:a', 'flac', outName]);
  } else if (outputExt === 'm4a') {
    await ffmpeg.exec([...base, '-c:a', 'aac', '-b:a', '192k', outName]);
  } else if (outputExt === 'aac') {
    await ffmpeg.exec([...base, '-c:a', 'aac', '-b:a', '192k', '-f', 'adts', outName]);
  } else if (outputExt === 'opus') {
    await ffmpeg.exec([...base, '-c:a', 'libopus', '-b:a', '128k', outName]);
  } else {
    await ffmpeg.exec([...base, outName]);
  }
}

async function execVideoEncode(
  ffmpeg: FFmpeg,
  inName: string,
  outName: string,
  outputExt: string,
): Promise<void> {
  if (outputExt === 'gif') {
    await ffmpeg.exec([
      '-i',
      inName,
      '-vf',
      'fps=10,scale=480:-1:flags=lanczos',
      '-loop',
      '0',
      outName,
    ]);
  } else if (outputExt === 'webm') {
    await ffmpeg.exec([
      '-i',
      inName,
      '-c:v',
      'libvpx',
      '-crf',
      '10',
      '-b:v',
      '1M',
      '-c:a',
      'libvorbis',
      outName,
    ]);
  } else if (outputExt === 'mkv') {
    await ffmpeg.exec([
      '-i',
      inName,
      '-c:v',
      'libx264',
      '-preset',
      'fast',
      '-c:a',
      'aac',
      '-f',
      'matroska',
      outName,
    ]);
  } else if (outputExt === 'mov') {
    await ffmpeg.exec([
      '-i',
      inName,
      '-c:v',
      'libx264',
      '-preset',
      'fast',
      '-c:a',
      'aac',
      '-f',
      'mov',
      outName,
    ]);
  } else if (outputExt === 'avi') {
    await ffmpeg.exec([
      '-i',
      inName,
      '-c:v',
      'libx264',
      '-preset',
      'fast',
      '-c:a',
      'libmp3lame',
      '-qscale:a',
      '2',
      '-f',
      'avi',
      outName,
    ]);
  } else if (outputExt === 'm4v') {
    await ffmpeg.exec([
      '-i',
      inName,
      '-c:v',
      'libx264',
      '-preset',
      'fast',
      '-c:a',
      'aac',
      '-f',
      'ipod',
      outName,
    ]);
  } else {
    await ffmpeg.exec([
      '-i',
      inName,
      '-c:v',
      'libx264',
      '-preset',
      'fast',
      '-c:a',
      'aac',
      outName,
    ]);
  }
}
