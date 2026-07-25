'use client';

import { useCallback, useMemo, useState } from 'react';
import MultiFileToolShell, { type MultiFileLabels } from '@/components/tools/MultiFileToolShell';
import type { Locale } from '@/i18n/config';

export type ArchiveToolId = 'create-zip' | 'extract-zip';

interface Props {
  toolId: ArchiveToolId;
  locale: Locale;
}

function labels(locale: Locale): MultiFileLabels {
  if (locale === 'pt-BR') {
    return {
      dropzone: 'Arraste arquivos aqui',
      browse: 'Escolher arquivos',
      processing: 'Processando…',
      run: 'Processar',
      download: 'Baixar',
      reset: 'Limpar',
      cancel: 'Cancelar',
      fileList: 'Arquivos',
    };
  }
  return {
    dropzone: 'Drag files here',
    browse: 'Choose files',
    processing: 'Processing…',
    run: 'Process',
    download: 'Download',
    reset: 'Clear',
    cancel: 'Cancel',
    fileList: 'Files',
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

export default function ArchiveToolStudio({ toolId, locale }: Props) {
  const L = useMemo(() => labels(locale), [locale]);
  const [files, setFiles] = useState<File[]>([]);
  const [processing, setProcessing] = useState(false);
  const [output, setOutput] = useState<{ blob: Blob; name: string } | null>(null);
  const [extracted, setExtracted] = useState<{ name: string; blob: Blob }[]>([]);
  const [error, setError] = useState<string | null>(null);

  const reset = useCallback(() => {
    setFiles([]);
    setOutput(null);
    setExtracted([]);
    setError(null);
  }, []);

  const run = useCallback(async () => {
    setProcessing(true);
    setError(null);
    setOutput(null);
    setExtracted([]);
    try {
      if (toolId === 'create-zip') {
        const { createZipFromFiles } = await import('@/features/tools/archive/zip-ops');
        const blob = await createZipFromFiles(files);
        setOutput({ blob, name: 'archive.zip' });
      } else {
        const { extractZip } = await import('@/features/tools/archive/zip-ops');
        const file = files[0];
        if (!file) throw new Error('Select a ZIP file');
        const items = await extractZip(file);
        setExtracted(items);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed');
    } finally {
      setProcessing(false);
    }
  }, [files, toolId]);

  const runLabel =
    toolId === 'create-zip'
      ? locale === 'pt-BR'
        ? 'Criar ZIP'
        : 'Create ZIP'
      : locale === 'pt-BR'
        ? 'Extrair ZIP'
        : 'Extract ZIP';

  const extra =
    extracted.length > 0 ? (
      <ul className="mt-4 flex flex-col gap-2 text-body-sm">
        {extracted.map((item) => (
          <li key={item.name} className="flex items-center justify-between gap-2">
            <span className="truncate text-text-secondary">{item.name}</span>
            <button
              type="button"
              className="shrink-0 text-accent hover:underline"
              onClick={() => downloadBlob(item.blob, item.name.split('/').pop() ?? item.name)}
            >
              {locale === 'pt-BR' ? 'Baixar' : 'Download'}
            </button>
          </li>
        ))}
      </ul>
    ) : null;

  return (
    <MultiFileToolShell
      labels={{ ...L, run: runLabel }}
      accept={toolId === 'extract-zip' ? '.zip,application/zip' : '*'}
      multiple={toolId === 'create-zip'}
      files={files}
      onFilesChange={setFiles}
      processing={processing}
      onRun={() => void run()}
      onDownload={() => output && downloadBlob(output.blob, output.name)}
      onReset={reset}
      canDownload={Boolean(output)}
      error={error}
      extra={extra}
    />
  );
}
