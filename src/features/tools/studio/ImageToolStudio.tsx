'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import FileToolShell, { type FileToolShellLabels } from '@/components/tools/FileToolShell';
import { optimizeImageFile } from '@/features/media/optimize-image';
import type { Locale } from '@/i18n/config';

export type ImageToolId = 'compress-image';

interface Props {
  toolId: ImageToolId;
  locale: Locale;
}

function labelsFor(locale: Locale): FileToolShellLabels {
  if (locale === 'pt-BR') {
    return {
      dropzone: 'Arraste uma imagem aqui ou clique para selecionar',
      browse: 'Escolher arquivo',
      processing: 'Processando…',
      download: 'Baixar',
      newFile: 'Novo arquivo',
      cancel: 'Cancelar',
      quality: 'Qualidade',
    };
  }
  return {
    dropzone: 'Drag an image here or click to browse',
    browse: 'Choose file',
    processing: 'Processing…',
    download: 'Download',
    newFile: 'New file',
    cancel: 'Cancel',
    quality: 'Quality',
  };
}

function configFor(_toolId: ImageToolId): { accept: string; defaultQuality: number } {
  return { accept: 'image/*', defaultQuality: 85 };
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function ImageToolStudio({ toolId, locale }: Props) {
  const labels = useMemo(() => labelsFor(locale), [locale]);
  const { accept, defaultQuality } = configFor(toolId);

  const [quality, setQuality] = useState(defaultQuality);
  const [processing, setProcessing] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [outputName, setOutputName] = useState('output.jpg');
  const [outputSize, setOutputSize] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const input = document.querySelector<HTMLInputElement>('input[name="quality"]');
    if (input?.value) {
      const parsed = Number(input.value);
      if (!Number.isNaN(parsed)) setQuality(parsed);
    }
  }, []);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setProcessing(false);
    setPreviewUrl((url) => {
      if (url) URL.revokeObjectURL(url);
      return null;
    });
    setOutputBlob(null);
    setOutputSize(null);
    setError(null);
    setSourceFile(null);
    setQuality(defaultQuality);
  }, [defaultQuality]);

  const run = useCallback(
    async (file: File, q: number) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setProcessing(true);
      setError(null);
      setOutputBlob(null);
      setOutputSize(null);

      try {
        const result = await optimizeImageFile(file, { qualityPercent: q });
        setOutputBlob(result.blob);
        setOutputName(result.name);
        setOutputSize(formatBytes(result.blob.size));
        setPreviewUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return URL.createObjectURL(result.blob);
        });
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Failed');
      } finally {
        setProcessing(false);
      }
    },
    [],
  );

  const onFileSelect = useCallback((file: File) => {
    setSourceFile(file);
  }, []);

  useEffect(() => {
    if (!sourceFile) return;
    void run(sourceFile, quality);
  }, [sourceFile, quality, run]);

  const onDownload = useCallback(() => {
    if (!outputBlob) return;
    const url = URL.createObjectURL(outputBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = outputName;
    a.click();
    URL.revokeObjectURL(url);
  }, [outputBlob, outputName]);

  return (
    <FileToolShell
      labels={labels}
      accept={accept}
      quality={quality}
      onQualityChange={setQuality}
      showQuality
      processing={processing}
      previewUrl={previewUrl}
      outputSize={outputSize}
      onFileSelect={onFileSelect}
      onCancel={() => abortRef.current?.abort()}
      onDownload={onDownload}
      onReset={reset}
      canDownload={Boolean(outputBlob)}
      error={error}
    />
  );
}
