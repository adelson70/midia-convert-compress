'use client';

import { useCallback, useMemo, useState } from 'react';
import FileToolShell, { type FileToolShellLabels } from '@/components/tools/FileToolShell';
import MultiFileToolShell, { type MultiFileLabels } from '@/components/tools/MultiFileToolShell';
import type { Locale } from '@/i18n/config';
import { button } from '@/lib/ui';

export type VideoToolId = 'compress-video' | 'trim-video' | 'video-thumbnail' | 'merge-video';

interface Props {
  toolId: VideoToolId;
  locale: Locale;
}

function labels(locale: Locale): FileToolShellLabels {
  if (locale === 'pt-BR') {
    return {
      dropzone: 'Arraste um vídeo ou clique para selecionar',
      browse: 'Escolher vídeo',
      processing: 'Processando…',
      download: 'Baixar',
      newFile: 'Novo arquivo',
      cancel: 'Cancelar',
      quality: 'Qualidade',
    };
  }
  return {
    dropzone: 'Drag a video file here or click to browse',
    browse: 'Choose video',
    processing: 'Processing…',
    download: 'Download',
    newFile: 'New file',
    cancel: 'Cancel',
    quality: 'Quality',
  };
}

function multiLabels(locale: Locale): MultiFileLabels {
  if (locale === 'pt-BR') {
    return {
      dropzone: 'Arraste vídeos ou clique para selecionar',
      browse: 'Escolher vídeos',
      processing: 'Processando…',
      run: 'Unir',
      download: 'Baixar',
      reset: 'Limpar',
      cancel: 'Cancelar',
      fileList: 'Vídeos selecionados',
    };
  }
  return {
    dropzone: 'Drag videos here or click to browse',
    browse: 'Choose videos',
    processing: 'Processing…',
    run: 'Merge',
    download: 'Download',
    reset: 'Clear',
    cancel: 'Cancel',
    fileList: 'Selected videos',
  };
}

function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

const VIDEO_ACCEPT = 'video/mp4,video/webm,.mp4,.webm';

function VideoMergeStudio({ locale }: { locale: Locale }) {
  const L = useMemo(() => multiLabels(locale), [locale]);
  const [files, setFiles] = useState<File[]>([]);
  const [processing, setProcessing] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [output, setOutput] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reset = useCallback(() => {
    setFiles([]);
    setOutput(null);
    setError(null);
    setStatus(null);
  }, []);

  const run = useCallback(async () => {
    setProcessing(true);
    setError(null);
    setOutput(null);
    try {
      const { mergeVideoFiles } = await import('@/features/tools/audio/ffmpeg-client');
      const blob = await mergeVideoFiles(files, (msg) => setStatus(msg));
      setOutput(blob);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Merge failed');
    } finally {
      setProcessing(false);
    }
  }, [files]);

  return (
    <MultiFileToolShell
      labels={L}
      accept={VIDEO_ACCEPT}
      files={files}
      onFilesChange={setFiles}
      processing={processing}
      progress={status}
      onRun={() => void run()}
      onDownload={() => output && downloadBlob(output, 'merged.mp4')}
      onReset={reset}
      canDownload={Boolean(output)}
      error={error}
    />
  );
}

function VideoTrimStudio({ locale }: { locale: Locale }) {
  const L = useMemo(() => labels(locale), [locale]);
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [startSec, setStartSec] = useState('0');
  const [endSec, setEndSec] = useState('30');
  const [processing, setProcessing] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [output, setOutput] = useState<Blob | null>(null);
  const [outputName, setOutputName] = useState('trimmed.mp4');
  const [error, setError] = useState<string | null>(null);

  const reset = useCallback(() => {
    setSourceFile(null);
    setOutput(null);
    setError(null);
    setStatus(null);
  }, []);

  const run = useCallback(async () => {
    if (!sourceFile) return;
    const start = Number.parseFloat(startSec);
    const end = Number.parseFloat(endSec);
    if (!Number.isFinite(start) || !Number.isFinite(end)) {
      setError(locale === 'pt-BR' ? 'Horários inválidos' : 'Invalid times');
      return;
    }
    setProcessing(true);
    setError(null);
    setOutput(null);
    try {
      const ext = sourceFile.name.split('.').pop() ?? 'mp4';
      const { trimMedia } = await import('@/features/tools/audio/ffmpeg-client');
      const blob = await trimMedia(sourceFile, start, end, ext, (msg) => setStatus(msg));
      setOutput(blob);
      const base = sourceFile.name.replace(/\.[^.]+$/, '') || 'video';
      setOutputName(`${base}-trim.${ext}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Trim failed');
    } finally {
      setProcessing(false);
    }
  }, [sourceFile, startSec, endSec, locale]);

  return (
    <div className="space-y-4">
      <FileToolShell
        labels={L}
        accept={VIDEO_ACCEPT}
        showQuality={false}
        processing={processing}
        onFileSelect={(file) => {
          setSourceFile(file);
          setOutput(null);
          setError(null);
        }}
        onDownload={() => output && downloadBlob(output, outputName)}
        onReset={reset}
        canDownload={Boolean(output)}
        error={error}
      />
      {sourceFile && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="flex flex-1 flex-col gap-1 text-body-sm">
            <span>{locale === 'pt-BR' ? 'Início (s)' : 'Start (sec)'}</span>
            <input
              type="number"
              min={0}
              step="0.1"
              value={startSec}
              onChange={(e) => setStartSec(e.target.value)}
              className="rounded-lg border border-border bg-surface px-3 py-2"
            />
          </label>
          <label className="flex flex-1 flex-col gap-1 text-body-sm">
            <span>{locale === 'pt-BR' ? 'Fim (s)' : 'End (sec)'}</span>
            <input
              type="number"
              min={0}
              step="0.1"
              value={endSec}
              onChange={(e) => setEndSec(e.target.value)}
              className="rounded-lg border border-border bg-surface px-3 py-2"
            />
          </label>
          <button
            type="button"
            disabled={processing}
            onClick={() => void run()}
            className={button('primary')}
          >
            {locale === 'pt-BR' ? 'Cortar' : 'Trim'}
          </button>
        </div>
      )}
      {status && processing && (
        <p className="text-caption text-text-secondary" role="status">
          {status}
        </p>
      )}
    </div>
  );
}

function VideoThumbnailStudio({ locale }: { locale: Locale }) {
  const L = useMemo(() => labels(locale), [locale]);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [timeSec, setTimeSec] = useState('1');
  const [format, setFormat] = useState<'png' | 'jpg'>('png');
  const [processing, setProcessing] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [output, setOutput] = useState<Blob | null>(null);
  const [outputName, setOutputName] = useState('frame.png');
  const [error, setError] = useState<string | null>(null);

  const reset = useCallback(() => {
    setPendingFile(null);
    setOutput(null);
    setError(null);
    setStatus(null);
  }, []);

  const run = useCallback(async () => {
    if (!pendingFile) return;
    const t = Number.parseFloat(timeSec);
    if (!Number.isFinite(t) || t < 0) {
      setError(locale === 'pt-BR' ? 'Tempo inválido' : 'Invalid time');
      return;
    }
    setProcessing(true);
    setError(null);
    setOutput(null);
    try {
      const { videoThumbnail } = await import('@/features/tools/audio/ffmpeg-client');
      const blob = await videoThumbnail(pendingFile, t, format, (msg) => setStatus(msg));
      setOutput(blob);
      const base = pendingFile.name.replace(/\.[^.]+$/, '') || 'video';
      setOutputName(`${base}-frame.${format}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Extract failed');
    } finally {
      setProcessing(false);
    }
  }, [pendingFile, timeSec, format, locale]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <label className="flex flex-1 flex-col gap-1 text-body-sm">
          <span>{locale === 'pt-BR' ? 'Instante (s)' : 'Timestamp (sec)'}</span>
          <input
            type="number"
            min={0}
            step="0.1"
            value={timeSec}
            disabled={processing}
            onChange={(e) => setTimeSec(e.target.value)}
            className="rounded-lg border border-border bg-surface px-3 py-2"
          />
        </label>
        <label className="flex flex-1 flex-col gap-1 text-body-sm">
          <span>{locale === 'pt-BR' ? 'Formato' : 'Format'}</span>
          <select
            value={format}
            disabled={processing}
            onChange={(e) => setFormat(e.target.value as 'png' | 'jpg')}
            className="rounded-lg border border-border bg-surface px-3 py-2"
          >
            <option value="png">PNG</option>
            <option value="jpg">JPG</option>
          </select>
        </label>
      </div>
      <FileToolShell
        labels={L}
        accept={VIDEO_ACCEPT}
        showQuality={false}
        processing={processing}
        onFileSelect={(file) => {
          setPendingFile(file);
          setOutput(null);
          setError(null);
        }}
        onDownload={() => output && downloadBlob(output, outputName)}
        onReset={reset}
        canDownload={Boolean(output)}
        error={error}
      />
      {pendingFile && !processing && !output && (
        <button
          type="button"
          onClick={() => void run()}
          className={button('primary')}
        >
          {locale === 'pt-BR' ? 'Extrair frame' : 'Extract frame'}
        </button>
      )}
      {status && processing && (
        <p className="text-caption text-text-secondary" role="status">
          {status}
        </p>
      )}
    </div>
  );
}

function VideoConvertStudio({ locale }: { locale: Locale }) {
  const L = useMemo(() => labels(locale), [locale]);
  const [processing, setProcessing] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [output, setOutput] = useState<Blob | null>(null);
  const [outputName, setOutputName] = useState('output.webm');
  const [error, setError] = useState<string | null>(null);
  const [crf, setCrf] = useState(28);
  const [pendingFile, setPendingFile] = useState<File | null>(null);

  const needsConfirm = true;

  const reset = useCallback(() => {
    setPendingFile(null);
    setOutput(null);
    setError(null);
    setStatus(null);
  }, []);

  const run = useCallback(
    async (file: File) => {
      setProcessing(true);
      setError(null);
      setOutput(null);
      setStatus(null);
      try {
        const base = file.name.replace(/\.[^.]+$/, '') || 'video';
        const { compressVideo } = await import('@/features/tools/audio/ffmpeg-client');
        const blob = await compressVideo(file, crf, (msg) => setStatus(msg));
        setOutput(blob);
        setOutputName(`${base}-compressed.mp4`);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Processing failed');
      } finally {
        setProcessing(false);
      }
    },
    [crf],
  );

  const onFileSelect = useCallback(
    (file: File) => {
      setPendingFile(file);
      setOutput(null);
      setError(null);
      if (!needsConfirm) void run(file);
    },
    [needsConfirm, run],
  );

  const accept = VIDEO_ACCEPT;

  const runLabel = locale === 'pt-BR' ? 'Comprimir' : 'Compress';

  return (
    <div className="space-y-4">
      <label className="flex max-w-md flex-col gap-1 text-body-sm">
          <span>
            {locale === 'pt-BR'
              ? `CRF H.264 (${crf}) — menor = melhor qualidade`
              : `H.264 CRF (${crf}) — lower = better quality`}
          </span>
          <input
            type="range"
            min={18}
            max={35}
            value={crf}
            disabled={processing}
            onChange={(e) => setCrf(Number(e.target.value))}
            className="w-full"
        />
      </label>
      <FileToolShell
        labels={L}
        accept={accept}
        showQuality={false}
        processing={processing}
        onFileSelect={onFileSelect}
        onDownload={() => output && downloadBlob(output, outputName)}
        onReset={reset}
        canDownload={Boolean(output)}
        error={error}
      />
      {needsConfirm && pendingFile && !processing && !output && (
        <button
          type="button"
          onClick={() => void run(pendingFile)}
          className={button('primary')}
        >
          {runLabel}
        </button>
      )}
      {status && processing && (
        <p className="text-caption text-text-secondary" role="status">
          {status}
        </p>
      )}
      {output && (
        <p className="text-caption text-text-secondary">
          {locale === 'pt-BR' ? 'Pronto:' : 'Done:'} {outputName}
        </p>
      )}
    </div>
  );
}

export default function VideoToolStudio({ toolId, locale }: Props) {
  if (toolId === 'merge-video') return <VideoMergeStudio locale={locale} />;
  if (toolId === 'trim-video') return <VideoTrimStudio locale={locale} />;
  if (toolId === 'video-thumbnail') return <VideoThumbnailStudio locale={locale} />;
  return <VideoConvertStudio locale={locale} />;
}
