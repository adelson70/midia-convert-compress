'use client';

import { useCallback, useMemo, useState } from 'react';
import MultiFileToolShell, { type MultiFileLabels } from '@/components/tools/MultiFileToolShell';
import type { Locale } from '@/i18n/config';

export type PdfToolId =
  | 'image-to-pdf'
  | 'merge-pdf'
  | 'split-pdf'
  | 'pdf-to-images'
  | 'rotate-pdf'
  | 'reorder-pdf'
  | 'compress-pdf';

interface Props {
  toolId: PdfToolId;
  locale: Locale;
}

function labels(locale: Locale): MultiFileLabels {
  if (locale === 'pt-BR') {
    return {
      dropzone: 'Arraste arquivos aqui ou clique para selecionar',
      browse: 'Escolher arquivos',
      processing: 'Processando…',
      run: 'Processar',
      download: 'Baixar resultado',
      reset: 'Limpar',
      cancel: 'Cancelar',
      fileList: 'Arquivos selecionados',
    };
  }
  return {
    dropzone: 'Drag files here or click to browse',
    browse: 'Choose files',
    processing: 'Processing…',
    run: 'Process',
    download: 'Download result',
    reset: 'Clear',
    cancel: 'Cancel',
    fileList: 'Selected files',
  };
}

function pdfBlob(bytes: Uint8Array): Blob {
  return new Blob([Uint8Array.from(bytes)], { type: 'application/pdf' });
}

function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

export default function PdfToolStudio({ toolId, locale }: Props) {
  const L = useMemo(() => labels(locale), [locale]);
  const [files, setFiles] = useState<File[]>([]);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);
  const [output, setOutput] = useState<{ blob: Blob; name: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [rotation, setRotation] = useState<90 | 180 | 270>(90);
  const [pageOrder, setPageOrder] = useState('');

  const accept = toolId === 'image-to-pdf' ? 'image/*' : 'application/pdf';
  const multiple =
    toolId === 'merge-pdf' || toolId === 'image-to-pdf';

  const reset = useCallback(() => {
    setFiles([]);
    setOutput(null);
    setError(null);
    setProgress(null);
    setPageOrder('');
  }, []);

  const run = useCallback(async () => {
    setProcessing(true);
    setError(null);
    setOutput(null);
    setProgress(null);
    try {
      if (toolId === 'image-to-pdf') {
        const { imagesToPdf } = await import('@/features/tools/pdf/pdf-ops');
        const bytes = await imagesToPdf(files);
        setOutput({ blob: pdfBlob(bytes), name: 'images.pdf' });
      } else if (toolId === 'merge-pdf') {
        const { mergePdfs } = await import('@/features/tools/pdf/pdf-ops');
        const bytes = await mergePdfs(files);
        setOutput({ blob: pdfBlob(bytes), name: 'merged.pdf' });
      } else if (toolId === 'split-pdf') {
        const { splitPdfToPages } = await import('@/features/tools/pdf/pdf-ops');
        const { zipBlobs } = await import('@/features/tools/archive/zip-ops');
        const file = files[0];
        if (!file) throw new Error('Select a PDF');
        const pages = await splitPdfToPages(file);
        const zip = await zipBlobs(
          pages.map((p) => ({
            name: p.name,
            blob: pdfBlob(p.bytes),
          })),
        );
        setOutput({ blob: zip, name: `${file.name.replace(/\.pdf$/i, '')}-pages.zip` });
      } else if (toolId === 'pdf-to-images') {
        const file = files[0];
        if (!file) throw new Error('Select a PDF');
        setProgress('…');
        const { pdfToImagesZip } = await import('@/features/tools/pdf/pdf-to-images');
        const zip = await pdfToImagesZip(file);
        setOutput({ blob: zip, name: `${file.name.replace(/\.pdf$/i, '')}-images.zip` });
      } else if (toolId === 'rotate-pdf') {
        const { rotatePdf } = await import('@/features/tools/pdf/pdf-ops');
        const file = files[0];
        if (!file) throw new Error('Select a PDF');
        const bytes = await rotatePdf(file, rotation);
        setOutput({
          blob: pdfBlob(bytes),
          name: file.name.replace(/\.pdf$/i, '') + '-rotated.pdf',
        });
      } else if (toolId === 'reorder-pdf') {
        const { reorderPdf } = await import('@/features/tools/pdf/pdf-ops');
        const file = files[0];
        if (!file) throw new Error('Select a PDF');
        const order = pageOrder
          .split(/[,\s]+/)
          .map((s) => s.trim())
          .filter(Boolean)
          .map((s) => Number(s));
        if (order.some((n) => Number.isNaN(n))) throw new Error('Invalid page order');
        const bytes = await reorderPdf(file, order);
        setOutput({
          blob: pdfBlob(bytes),
          name: file.name.replace(/\.pdf$/i, '') + '-reordered.pdf',
        });
      } else if (toolId === 'compress-pdf') {
        const { compressPdf } = await import('@/features/tools/pdf/pdf-ops');
        const file = files[0];
        if (!file) throw new Error('Select a PDF');
        const bytes = await compressPdf(file);
        setOutput({
          blob: pdfBlob(bytes),
          name: file.name.replace(/\.pdf$/i, '') + '-compressed.pdf',
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed');
    } finally {
      setProcessing(false);
      setProgress(null);
    }
  }, [files, toolId, rotation, pageOrder]);

  const runLabel =
    toolId === 'image-to-pdf'
      ? locale === 'pt-BR'
        ? 'Criar PDF'
        : 'Create PDF'
      : toolId === 'merge-pdf'
        ? locale === 'pt-BR'
          ? 'Unir PDFs'
          : 'Merge PDFs'
        : toolId === 'split-pdf'
          ? locale === 'pt-BR'
            ? 'Dividir PDF'
            : 'Split PDF'
          : toolId === 'rotate-pdf'
            ? locale === 'pt-BR'
              ? 'Rotacionar'
              : 'Rotate'
            : toolId === 'reorder-pdf'
              ? locale === 'pt-BR'
                ? 'Reordenar'
                : 'Reorder'
              : toolId === 'compress-pdf'
                ? locale === 'pt-BR'
                  ? 'Comprimir'
                  : 'Compress'
                : locale === 'pt-BR'
                  ? 'Converter para imagens'
                  : 'Convert to images';

  const extra = (
    <>
      {toolId === 'rotate-pdf' && (
        <div className="mt-4">
          <label htmlFor="pdf-rotation" className="text-body-sm font-medium">
            {locale === 'pt-BR' ? 'Rotação' : 'Rotation'}
          </label>
          <select
            id="pdf-rotation"
            name="rotation"
            className="mt-2 w-full rounded-md border border-border bg-bg px-3 py-2 text-body-sm"
            value={rotation}
            onChange={(e) => setRotation(Number(e.target.value) as 90 | 180 | 270)}
          >
            <option value={90}>90°</option>
            <option value={180}>180°</option>
            <option value={270}>270°</option>
          </select>
        </div>
      )}
      {toolId === 'reorder-pdf' && (
        <div className="mt-4">
          <label htmlFor="pdf-order" className="text-body-sm font-medium">
            {locale === 'pt-BR'
              ? 'Nova ordem (números das páginas, separados por vírgula)'
              : 'New order (page numbers, comma-separated)'}
          </label>
          <input
            id="pdf-order"
            name="pageOrder"
            type="text"
            placeholder="1, 3, 2"
            className="mt-2 w-full rounded-md border border-border bg-bg px-3 py-2 text-body-sm"
            value={pageOrder}
            onChange={(e) => setPageOrder(e.target.value)}
          />
        </div>
      )}
    </>
  );

  return (
    <MultiFileToolShell
      labels={{ ...L, run: runLabel }}
      accept={accept}
      multiple={multiple}
      files={files}
      onFilesChange={setFiles}
      processing={processing}
      progress={progress}
      onRun={() => void run()}
      onDownload={() => output && downloadBlob(output.blob, output.name)}
      onReset={reset}
      canDownload={Boolean(output)}
      error={error}
      extra={extra}
    />
  );
}
