'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import FileToolShell, { type FileToolShellLabels } from '@/components/tools/FileToolShell';
import { getFormat } from '@/features/media/format-catalog';
import { canvasSupportsAvif } from '@/features/media/format-targets';
import { convertMediaFile } from '@/features/media/run-convert';
import type { FormatId } from '@/features/media/types';
import type { Locale } from '@/i18n/config';
import { useTranslations } from '@/i18n/ui';

interface Props {
  fromFormat: FormatId;
  toFormat: FormatId;
  locale: Locale;
}

function labels(locale: Locale): FileToolShellLabels {
  if (locale === 'pt-BR') {
    return {
      dropzone: 'Arraste um arquivo ou clique para selecionar',
      browse: 'Escolher arquivo',
      processing: 'Processando…',
      download: 'Baixar',
      newFile: 'Novo arquivo',
      cancel: 'Cancelar',
      quality: 'Qualidade',
    };
  }
  return {
    dropzone: 'Drag a file here or click to browse',
    browse: 'Choose file',
    processing: 'Processing…',
    download: 'Download',
    newFile: 'New file',
    cancel: 'Cancel',
    quality: 'Quality',
  };
}

export default function ConvertToolStudio({ fromFormat, toFormat, locale }: Props) {
  const L = useMemo(() => labels(locale), [locale]);
  const t = useTranslations(locale);
  const fromSpec = getFormat(fromFormat);
  const [quality, setQuality] = useState(85);
  const [processing, setProcessing] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [output, setOutput] = useState<{ blob: Blob; name: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [avifOk, setAvifOk] = useState(true);

  useEffect(() => {
    if (toFormat !== 'avif') {
      setAvifOk(true);
      return;
    }
    void canvasSupportsAvif().then(setAvifOk);
  }, [toFormat]);

  const avifBlocked = toFormat === 'avif' && !avifOk;

  const showQuality = fromSpec?.kind === 'image';
  const accept = fromSpec?.accept ?? '*/*';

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
        const result = await convertMediaFile(file, toFormat, quality, (m) => setStatus(m));
        setOutput(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Conversion failed');
      } finally {
        setProcessing(false);
      }
    },
    [toFormat, quality],
  );

  return (
    <div>
      {avifBlocked && (
        <p className="mb-4 rounded-lg border border-warning/40 bg-surface-container px-4 py-3 text-body-sm text-text-secondary" role="status">
          {t('studio.avifUnsupported')}
        </p>
      )}
      <FileToolShell
        labels={L}
        accept={accept}
        quality={quality}
        onQualityChange={setQuality}
        showQuality={showQuality}
        processing={processing}
        disabled={avifBlocked}
        outputSettingsLabel={t('studio.outputSettings')}
        onFileSelect={(file) => void run(file)}
        onDownload={() => {
          if (!output) return;
          const url = URL.createObjectURL(output.blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = output.name;
          a.click();
          URL.revokeObjectURL(url);
        }}
        onReset={reset}
        canDownload={Boolean(output)}
        error={error}
      />
      {status && processing && (
        <p className="mt-2 text-caption text-text-secondary" role="status">
          {status}
        </p>
      )}
      <p className="mt-4 text-caption text-text-secondary">{t('studio.noSizeCap')}</p>
    </div>
  );
}
