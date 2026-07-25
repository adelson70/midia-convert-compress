'use client';

import { useCallback, useMemo, useState } from 'react';
import MultiFileToolShell, { type MultiFileLabels } from '@/components/tools/MultiFileToolShell';
import {
  defaultOutputName,
  type ImageOutputFormat,
  extensionForFormat,
} from '@/features/tools/image/process-image';
import { ensureRasterImageFile } from '@/features/tools/image/heic-decode';
import { processImage } from '@/features/tools/image/run-process';
import type { Locale } from '@/i18n/config';

interface Props {
  locale: Locale;
}

function labels(locale: Locale): MultiFileLabels {
  if (locale === 'pt-BR') {
    return {
      dropzone: 'Arraste imagens aqui ou clique para selecionar',
      browse: 'Escolher imagens',
      processing: 'Processando…',
      run: 'Converter tudo',
      download: 'Baixar ZIP',
      reset: 'Limpar',
      cancel: 'Cancelar',
      fileList: 'Imagens selecionadas',
    };
  }
  return {
    dropzone: 'Drag images here or click to browse',
    browse: 'Choose images',
    processing: 'Processing…',
    run: 'Convert all',
    download: 'Download ZIP',
    reset: 'Clear',
    cancel: 'Cancel',
    fileList: 'Selected images',
  };
}

type BatchFormat = ImageOutputFormat;

function formatLabel(value: BatchFormat): string {
  if (value === 'image/jpeg') return 'JPG';
  if (value === 'image/webp') return 'WebP';
  return 'PNG';
}

export default function BatchImageToolStudio({ locale }: Props) {
  const L = useMemo(() => labels(locale), [locale]);
  const [files, setFiles] = useState<File[]>([]);
  const [format, setFormat] = useState<BatchFormat>('image/jpeg');
  const [quality, setQuality] = useState(85);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);
  const [output, setOutput] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reset = useCallback(() => {
    setFiles([]);
    setOutput(null);
    setError(null);
    setProgress(null);
  }, []);

  const run = useCallback(async () => {
    if (!files.length) return;
    setProcessing(true);
    setError(null);
    setOutput(null);
    try {
      const items: { name: string; blob: Blob }[] = [];
      const q = quality / 100;
      for (let i = 0; i < files.length; i++) {
        setProgress(
          locale === 'pt-BR'
            ? `Imagem ${i + 1} de ${files.length}`
            : `Image ${i + 1} of ${files.length}`,
        );
        const raster = await ensureRasterImageFile(files[i]!, quality);
        const result = await processImage(
          raster,
          { format, quality: q, background: '#ffffff' },
          true,
        );
        items.push({
          name: defaultOutputName(raster.name, format),
          blob: result.blob,
        });
      }
      const { zipBlobs } = await import('@/features/tools/archive/zip-ops');
      const zip = await zipBlobs(items);
      setOutput(zip);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Batch conversion failed');
    } finally {
      setProcessing(false);
      setProgress(null);
    }
  }, [files, format, quality, locale]);

  const extra = (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
      <label className="flex flex-1 flex-col gap-1 text-body-sm">
        <span>{locale === 'pt-BR' ? 'Formato de saída' : 'Output format'}</span>
        <select
          value={format}
          disabled={processing}
          onChange={(e) => setFormat(e.target.value as BatchFormat)}
          className="rounded-lg border border-border bg-surface px-3 py-2"
        >
          <option value="image/jpeg">{formatLabel('image/jpeg')}</option>
          <option value="image/webp">{formatLabel('image/webp')}</option>
          <option value="image/png">{formatLabel('image/png')}</option>
        </select>
      </label>
      <label className="flex flex-[2] flex-col gap-1 text-body-sm">
        <span>
          {locale === 'pt-BR' ? 'Qualidade' : 'Quality'}: {quality}
        </span>
        <input
          type="range"
          min={40}
          max={100}
          value={quality}
          disabled={processing}
          onChange={(e) => setQuality(Number(e.target.value))}
          className="w-full"
        />
      </label>
      <p className="text-caption text-text-secondary sm:max-w-xs">
        {locale === 'pt-BR'
          ? `HEIC/HEIF são decodificados antes da conversão para ${extensionForFormat(format).toUpperCase()}.`
          : `HEIC/HEIF files are decoded before converting to ${extensionForFormat(format).toUpperCase()}.`}
      </p>
    </div>
  );

  return (
    <MultiFileToolShell
      labels={L}
      accept="image/*,.heic,.heif"
      files={files}
      onFilesChange={setFiles}
      processing={processing}
      progress={progress}
      onRun={() => void run()}
      onDownload={() => output && downloadZip(output)}
      onReset={reset}
      canDownload={Boolean(output)}
      error={error}
      extra={extra}
    />
  );
}

function downloadZip(blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'converted-images.zip';
  a.click();
  URL.revokeObjectURL(url);
}
