'use client';

import { useCallback, useMemo, useState } from 'react';
import FileToolShell, { type FileToolShellLabels } from '@/components/tools/FileToolShell';
import MultiFileToolShell, { type MultiFileLabels } from '@/components/tools/MultiFileToolShell';
import type { Locale } from '@/i18n/config';
import { button } from '@/lib/ui';

export type AudioToolId = 'trim-audio' | 'merge-audio' | 'normalize-audio' | 'audio-to-aac';

interface Props {
  toolId: AudioToolId;
  locale: Locale;
}

function fileLabels(locale: Locale): FileToolShellLabels {
  if (locale === 'pt-BR') {
    return {
      dropzone: 'Arraste um arquivo de áudio ou clique para selecionar',
      browse: 'Escolher arquivo',
      processing: 'Processando…',
      download: 'Baixar',
      newFile: 'Novo arquivo',
      cancel: 'Cancelar',
      quality: 'Qualidade',
    };
  }
  return {
    dropzone: 'Drag an audio file here or click to browse',
    browse: 'Choose file',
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
      dropzone: 'Arraste arquivos de áudio ou clique para selecionar',
      browse: 'Escolher arquivos',
      processing: 'Processando…',
      run: 'Unir',
      download: 'Baixar',
      reset: 'Limpar',
      cancel: 'Cancelar',
      fileList: 'Arquivos selecionados',
    };
  }
  return {
    dropzone: 'Drag audio files here or click to browse',
    browse: 'Choose files',
    processing: 'Processing…',
    run: 'Merge',
    download: 'Download',
    reset: 'Clear',
    cancel: 'Cancel',
    fileList: 'Selected files',
  };
}

type ConvertConfig =
  | { mode: 'convert'; accept: string; outExt: 'wav' | 'mp3' | 'ogg' | 'm4a'; fx?: 'normalize' | 'aac' }
  | { mode: 'trim' }
  | { mode: 'merge' };

function toolConfig(toolId: AudioToolId): ConvertConfig {
  switch (toolId) {
    case 'normalize-audio':
      return { mode: 'convert', accept: 'audio/*', outExt: 'mp3', fx: 'normalize' };
    case 'audio-to-aac':
      return { mode: 'convert', accept: 'audio/*', outExt: 'm4a', fx: 'aac' };
    case 'trim-audio':
      return { mode: 'trim' };
    case 'merge-audio':
      return { mode: 'merge' };
  }
}

function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

function AudioConvertStudio({
  locale,
  accept,
  outExt,
  fx,
}: {
  locale: Locale;
  accept: string;
  outExt: 'wav' | 'mp3' | 'ogg' | 'm4a';
  fx?: 'normalize' | 'aac';
}) {
  const L = useMemo(() => fileLabels(locale), [locale]);
  const [processing, setProcessing] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [output, setOutput] = useState<Blob | null>(null);
  const [outputName, setOutputName] = useState(`output.${outExt}`);
  const [error, setError] = useState<string | null>(null);

  const reset = useCallback(() => {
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
        const base = file.name.replace(/\.[^.]+$/, '') || 'audio';
        let blob: Blob;
        if (fx === 'normalize') {
          const { normalizeAudio } = await import('@/features/tools/audio/ffmpeg-client');
          blob = await normalizeAudio(file, (msg) => setStatus(msg));
        } else if (fx === 'aac') {
          const { convertToAac } = await import('@/features/tools/audio/ffmpeg-client');
          blob = await convertToAac(file, (msg) => setStatus(msg));
        } else {
          const { convertAudio } = await import('@/features/tools/audio/ffmpeg-client');
          blob = await convertAudio(file, outExt as 'wav' | 'mp3' | 'ogg', (msg) => setStatus(msg));
        }
        setOutput(blob);
        setOutputName(`${base}.${outExt}`);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Conversion failed');
      } finally {
        setProcessing(false);
      }
    },
    [outExt, fx],
  );

  return (
    <div>
      <FileToolShell
        labels={L}
        accept={accept}
        showQuality={false}
        processing={processing}
        onFileSelect={(file) => void run(file)}
        onDownload={() => output && downloadBlob(output, outputName)}
        onReset={reset}
        canDownload={Boolean(output)}
        error={error}
      />
      {status && processing && (
        <p className="mt-2 text-caption text-text-secondary" role="status">
          {status}
        </p>
      )}
      {output && (
        <p className="mt-2 text-caption text-text-secondary">
          {locale === 'pt-BR' ? 'Pronto:' : 'Done:'} {outputName}
        </p>
      )}
    </div>
  );
}

function AudioTrimStudio({ locale }: { locale: Locale }) {
  const L = useMemo(() => fileLabels(locale), [locale]);
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [startSec, setStartSec] = useState('0');
  const [endSec, setEndSec] = useState('30');
  const [processing, setProcessing] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [output, setOutput] = useState<Blob | null>(null);
  const [outputName, setOutputName] = useState('trimmed.mp3');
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
      const ext = sourceFile.name.split('.').pop() ?? 'mp3';
      const { trimMedia } = await import('@/features/tools/audio/ffmpeg-client');
      const blob = await trimMedia(sourceFile, start, end, ext, (msg) => setStatus(msg));
      setOutput(blob);
      const base = sourceFile.name.replace(/\.[^.]+$/, '') || 'audio';
      setOutputName(`${base}-trim.${ext}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Trim failed');
    } finally {
      setProcessing(false);
    }
  }, [sourceFile, startSec, endSec, locale]);

  const trimExtra = (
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
        disabled={!sourceFile || processing}
        onClick={() => void run()}
        className={button('primary')}
      >
        {locale === 'pt-BR' ? 'Cortar' : 'Trim'}
      </button>
    </div>
  );

  return (
    <div className="space-y-4">
      <FileToolShell
        labels={L}
        accept="audio/*"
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
      {sourceFile && trimExtra}
      {status && processing && (
        <p className="text-caption text-text-secondary" role="status">
          {status}
        </p>
      )}
    </div>
  );
}

function AudioMergeStudio({ locale }: { locale: Locale }) {
  const L = useMemo(() => multiLabels(locale), [locale]);
  const [files, setFiles] = useState<File[]>([]);
  const [format, setFormat] = useState<'mp3' | 'wav'>('mp3');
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
      const { mergeAudioFiles } = await import('@/features/tools/audio/ffmpeg-client');
      const blob = await mergeAudioFiles(files, format, (msg) => setStatus(msg));
      setOutput(blob);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Merge failed');
    } finally {
      setProcessing(false);
    }
  }, [files, format]);

  const extra = (
    <label className="flex flex-col gap-1 text-body-sm">
      <span>{locale === 'pt-BR' ? 'Formato de saída' : 'Output format'}</span>
      <select
        value={format}
        onChange={(e) => setFormat(e.target.value as 'mp3' | 'wav')}
        className="rounded-lg border border-border bg-surface px-3 py-2"
      >
        <option value="mp3">MP3</option>
        <option value="wav">WAV</option>
      </select>
    </label>
  );

  return (
    <MultiFileToolShell
      labels={L}
      accept="audio/*"
      files={files}
      onFilesChange={setFiles}
      processing={processing}
      progress={status}
      onRun={() => void run()}
      onDownload={() => output && downloadBlob(output, `merged.${format}`)}
      onReset={reset}
      canDownload={Boolean(output)}
      error={error}
      extra={extra}
    />
  );
}

export default function AudioToolStudio({ toolId, locale }: Props) {
  const config = toolConfig(toolId);
  if (config.mode === 'merge') return <AudioMergeStudio locale={locale} />;
  if (config.mode === 'trim') return <AudioTrimStudio locale={locale} />;
  if (config.mode === 'convert') {
    return (
      <AudioConvertStudio
        locale={locale}
        accept={config.accept}
        outExt={config.outExt}
        fx={config.fx}
      />
    );
  }
  return null;
}
