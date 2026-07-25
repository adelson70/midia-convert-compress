'use client';

import { useCallback, useId, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileArchive,
  FileAudio,
  FileImage,
  FileVideo,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { cn } from '@/lib/cn';
import { button, dropzone, panel } from '@/lib/ui';
import FormatTargetSelect from '@/features/home/FormatTargetSelect';
import { DROPZONE_ACCEPT, getFormat, intersectBulkTargets } from '@/features/media/format-catalog';
import { defaultTargetFor, detectFromFile } from '@/features/media/detect-media';
import { convertMediaFile } from '@/features/media/run-convert';
import { runOptimizeBatch, zipOptimizeResults } from '@/features/media/run-optimize';
import type { FormatId } from '@/features/media/types';
import type { Locale } from '@/i18n/config';
import { CATEGORY_LABEL } from '@/i18n/config';
import { zipBlobs } from '@/features/tools/archive/zip-ops';
import { selectField } from '@/lib/ui';

type Mode = 'idle' | 'pick-action' | 'optimize' | 'convert' | 'done';

interface Row {
  id: string;
  file: File;
  kind: 'image' | 'audio' | 'video' | 'unknown';
  from: FormatId | null;
  target: FormatId | null;
  status: 'pending' | 'ok' | 'error';
  error?: string;
  output?: { blob: Blob; name: string };
}

interface Props {
  locale: Locale;
}

function t(locale: Locale, en: string, pt: string): string {
  return locale === 'pt-BR' ? pt : en;
}

function triggerDownload(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function savingsPercent(before: number, after: number): string | null {
  if (before <= 0 || after >= before) return null;
  const pct = Math.round((1 - after / before) * 100);
  return `−${pct}%`;
}

function fileKindIcon(kind: Row['kind']) {
  if (kind === 'video') return FileVideo;
  if (kind === 'audio') return FileAudio;
  return FileImage;
}

function rowKey(file: File): string {
  return `${file.name}:${file.size}:${file.lastModified}`;
}

export default function HomeMediaWorkbench({ locale }: Props) {
  const inputId = useId();
  const addInputId = useId();
  const [rows, setRows] = useState<Row[]>([]);
  const [mode, setMode] = useState<Mode>('idle');
  const [dragOver, setDragOver] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);
  const [progressPct, setProgressPct] = useState(0);
  const [imageQuality, setImageQuality] = useState(85);
  const [videoCrf, setVideoCrf] = useState(28);
  const [zipOut, setZipOut] = useState<Blob | null>(null);
  const [zipFileName, setZipFileName] = useState('midiatools-output.zip');
  const [batchError, setBatchError] = useState<string | null>(null);
  const cancelRef = useRef(false);

  const counts = useMemo(() => {
    let images = 0;
    let videos = 0;
    let audio = 0;
    for (const r of rows) {
      if (r.kind === 'image') images += 1;
      if (r.kind === 'video') videos += 1;
      if (r.kind === 'audio') audio += 1;
    }
    return { images, videos, audio };
  }, [rows]);

  const totalBytes = useMemo(
    () => rows.reduce((sum, r) => sum + r.file.size, 0),
    [rows],
  );

  const addFiles = useCallback((list: FileList | null) => {
    if (!list?.length) return;
    const incoming: Row[] = [];
    const seen = new Set<string>();
    for (const file of list) {
      const key = rowKey(file);
      if (seen.has(key)) continue;
      seen.add(key);
      const d = detectFromFile(file);
      const from = d?.formatId ?? null;
      const kind = d?.kind ?? 'unknown';
      const target = from ? defaultTargetFor(from) : null;
      incoming.push({
        id: key,
        file,
        kind,
        from,
        target,
        status: 'pending',
      });
    }
    setRows((prev) => {
      const existing = new Set(prev.map((r) => r.id));
      const merged = [...prev];
      for (const row of incoming) {
        if (!existing.has(row.id)) merged.push(row);
      }
      return merged;
    });
    setMode((m) => (m === 'idle' || m === 'done' ? 'pick-action' : m));
    setZipOut(null);
    setZipFileName('midiatools-output.zip');
    setBatchError(null);
  }, []);

  const removeRow = useCallback((id: string) => {
    setRows((prev) => {
      const next = prev.filter((r) => r.id !== id);
      if (next.length === 0) setMode('idle');
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    setRows([]);
    setMode('idle');
    setProcessing(false);
    setProgress(null);
    setProgressPct(0);
    setZipOut(null);
    setZipFileName('midiatools-output.zip');
    setBatchError(null);
    cancelRef.current = false;
  }, []);

  const setTarget = useCallback((id: string, target: FormatId) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, target } : r)));
  }, []);

  const bulkTarget = useCallback((target: FormatId) => {
    setRows((prev) =>
      prev.map((r) => (r.from && r.kind !== 'unknown' ? { ...r, target } : r)),
    );
  }, []);

  const bulkOptions = useMemo(() => {
    const valid = rows.filter(
      (r): r is Row & { from: FormatId; kind: 'image' | 'audio' | 'video' } =>
        Boolean(r.from) && r.kind !== 'unknown',
    );
    return intersectBulkTargets(valid.map((r) => ({ from: r.from, kind: r.kind })));
  }, [rows]);

  const runOptimize = useCallback(async () => {
    setProcessing(true);
    setProgress(null);
    setProgressPct(0);
    setZipOut(null);
    setZipFileName('midiatools-output.zip');
    setBatchError(null);
    cancelRef.current = false;
    try {
      const files = rows.filter((r) => r.kind === 'image' || r.kind === 'video').map((r) => r.file);
      const results = await runOptimizeBatch(files, {
        imageQuality,
        videoCrf,
        onProgress: setProgress,
      });
      let resultIndex = 0;
      setRows((prev) =>
        prev.map((r) => {
          if (r.kind !== 'image' && r.kind !== 'video') return r;
          const output = results[resultIndex];
          resultIndex += 1;
          return output ? { ...r, status: 'ok' as const, output } : r;
        }),
      );
      if (results.length === 1) {
        setZipOut(null);
        triggerDownload(results[0].blob, results[0].name);
      } else if (results.length > 1) {
        const zip = await zipOptimizeResults(results);
        setZipOut(zip);
        setZipFileName('midiatools-optimized.zip');
        triggerDownload(zip, 'midiatools-optimized.zip');
      }
      setMode('done');
      setProgressPct(100);
    } catch (err) {
      setBatchError(err instanceof Error ? err.message : t(locale, 'Processing failed', 'Falha no processamento'));
      setMode('optimize');
    } finally {
      setProcessing(false);
    }
  }, [rows, imageQuality, videoCrf, locale]);

  const runConvert = useCallback(async () => {
    setProcessing(true);
    setProgress(null);
    setProgressPct(0);
    setZipOut(null);
    setZipFileName('midiatools-output.zip');
    setBatchError(null);
    cancelRef.current = false;
    const outputs: { name: string; blob: Blob }[] = [];
    let i = 0;
    const total = rows.length;
    let hadError = false;
    for (const row of rows) {
      if (cancelRef.current) break;
      i += 1;
      setProgressPct(Math.round(((i - 1) / total) * 100));
      setProgress(t(locale, `File ${i} of ${total}`, `Arquivo ${i} de ${total}`));
      if (!row.from || !row.target) {
        hadError = true;
        setRows((prev) =>
          prev.map((r) =>
            r.id === row.id ? { ...r, status: 'error', error: 'Unknown format' } : r,
          ),
        );
        continue;
      }
      try {
        const out = await convertMediaFile(row.file, row.target, imageQuality, setProgress);
        if (cancelRef.current) break;
        outputs.push(out);
        setRows((prev) =>
          prev.map((r) => (r.id === row.id ? { ...r, status: 'ok', output: out, error: undefined } : r)),
        );
      } catch (err) {
        hadError = true;
        setRows((prev) =>
          prev.map((r) =>
            r.id === row.id
              ? { ...r, status: 'error', error: err instanceof Error ? err.message : 'Failed' }
              : r,
          ),
        );
      }
    }
    setProgressPct(100);
    if (cancelRef.current) {
      setProcessing(false);
      setProgress(t(locale, 'Cancelled', 'Cancelado'));
      return;
    }
    if (outputs.length === 1) {
      setZipOut(null);
      triggerDownload(outputs[0].blob, outputs[0].name);
    } else if (outputs.length > 1) {
      const zip = await zipBlobs(outputs);
      setZipOut(zip);
      setZipFileName('midiatools-output.zip');
      triggerDownload(zip, 'midiatools-output.zip');
    } else if (hadError) {
      setBatchError(t(locale, 'No files converted successfully', 'Nenhum arquivo convertido com sucesso'));
    }
    setMode('done');
    setProcessing(false);
  }, [rows, imageQuality, locale]);

  const cancelProcessing = useCallback(() => {
    cancelRef.current = true;
  }, []);

  const canOptimize = counts.images + counts.videos > 0;

  const completedOutputs = useMemo(
    () => rows.filter((r): r is Row & { output: { blob: Blob; name: string } } => Boolean(r.output)),
    [rows],
  );

  const showDropzone = rows.length === 0;

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      addFiles(e.dataTransfer.files);
    },
    [addFiles],
  );

  const statusChip = (row: Row) => {
    if (row.status === 'ok') {
      return (
        <span className="inline-flex items-center rounded border border-outline-variant bg-surface-container px-2.5 py-1 font-mono-label text-success">
          {t(locale, 'Done', 'Pronto')}
        </span>
      );
    }
    if (row.status === 'error') {
      return (
        <span
          className="inline-flex max-w-[12rem] items-center rounded border border-error/30 bg-error/10 px-2.5 py-1 font-mono-label text-error"
          title={row.error}
        >
          {t(locale, 'Error', 'Erro')}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center rounded border border-outline-variant bg-surface-container px-2.5 py-1 font-mono-label text-text-secondary">
        {t(locale, 'Queued', 'Na fila')}
      </span>
    );
  };

  return (
    <section className="mt-10">
      {showDropzone ? (
        <>
          <div
            className={dropzone(dragOver)}
            onDragOver={handleDrag}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-surface-container-high transition-transform group-hover:scale-110">
              <Upload className="h-8 w-8 text-text-secondary" aria-hidden />
            </div>
            <p className="max-w-md text-body text-text-secondary">
              {t(
                locale,
                'Drag images, audio, or video here — no size limit from MidiaTools.',
                'Arraste imagens, áudio ou vídeo — sem limite de tamanho imposto pelo MidiaTools.',
              )}
            </p>
            <label htmlFor={inputId} className={cn(button('primary'), 'cursor-pointer')}>
              {t(locale, 'Browse files', 'Escolher arquivos')}
            </label>
            <input
              id={inputId}
              type="file"
              multiple
              accept={DROPZONE_ACCEPT}
              className="sr-only"
              onChange={(e) => {
                addFiles(e.target.files);
                e.target.value = '';
              }}
            />
          </div>
          <p className="mt-3 text-center font-mono-label text-text-secondary">
            {t(
              locale,
              'Processing is local on your device — at your own risk.',
              'O processamento é local no seu dispositivo — por sua conta e risco.',
            )}
          </p>
        </>
      ) : (
        <div
          className={cn(panel(), 'overflow-hidden')}
          onDragOver={handleDrag}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
        >
          <div className="flex flex-col gap-4 border-b border-border bg-surface-container p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <label htmlFor={addInputId} className={cn(button('primary'), 'cursor-pointer gap-1')}>
                <Plus className="h-4 w-4" aria-hidden />
                {t(locale, 'Add files', 'Adicionar')}
              </label>
              <input
                id={addInputId}
                type="file"
                multiple
                accept={DROPZONE_ACCEPT}
                className="sr-only"
                onChange={(e) => {
                  addFiles(e.target.files);
                  e.target.value = '';
                }}
              />
              <span className="font-mono-label uppercase text-outline">
                {rows.length} {t(locale, 'queued', 'na fila')}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                className={button('ghost', 'text-error')}
                onClick={reset}
                disabled={processing}
              >
                <Trash2 className="h-4 w-4" aria-hidden />
                {t(locale, 'Clear all', 'Limpar tudo')}
              </button>
            </div>
          </div>

          {mode === 'pick-action' && (
            <div className="border-b border-border p-8 text-center">
              <p className="text-body font-medium text-text-primary">
                {t(locale, 'What do you want to do?', 'O que você quer fazer?')}
              </p>
              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                <button
                  type="button"
                  disabled={!canOptimize}
                  className={button('primary', 'min-h-14 flex-1 sm:flex-none sm:min-w-[12rem]')}
                  onClick={() => setMode('optimize')}
                >
                  {t(locale, 'Optimize', 'Otimizar')}
                </button>
                <button
                  type="button"
                  className={button('primary', 'min-h-14 flex-1 sm:flex-none sm:min-w-[12rem]')}
                  onClick={() => setMode('convert')}
                >
                  {t(locale, 'Convert', 'Converter')}
                </button>
              </div>
            </div>
          )}

          {(mode === 'optimize' || mode === 'convert') && (
            <>
              {mode === 'optimize' && (
                <div className="space-y-4 border-b border-border p-6">
                  <button
                    type="button"
                    className="text-body-sm text-text-secondary hover:text-text-primary"
                    onClick={() => setMode('pick-action')}
                    disabled={processing}
                  >
                    {t(locale, '← Back', '← Voltar')}
                  </button>
                  {counts.images > 0 && (
                    <label className="block text-body-sm">
                      {t(locale, 'Image quality', 'Qualidade da imagem')}: {imageQuality}
                      <input
                        type="range"
                        min={40}
                        max={100}
                        value={imageQuality}
                        className="mt-1 w-full accent-accent"
                        onChange={(e) => setImageQuality(Number(e.target.value))}
                      />
                    </label>
                  )}
                  {counts.videos > 0 && (
                    <label className="block text-body-sm">
                      {t(locale, 'Video CRF', 'CRF do vídeo')}: {videoCrf}
                      <input
                        type="range"
                        min={18}
                        max={35}
                        value={videoCrf}
                        className="mt-1 w-full accent-accent"
                        onChange={(e) => setVideoCrf(Number(e.target.value))}
                      />
                    </label>
                  )}
                  {batchError && (
                    <p className="rounded-lg border border-border bg-surface-hover px-3 py-2 text-body-sm" role="alert">
                      {batchError}
                    </p>
                  )}
                </div>
              )}

              {mode === 'convert' && bulkOptions.length > 0 && rows.length >= 2 && (
                <div className="border-b border-border bg-surface-container-low p-4">
                  <label className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <span className="text-body-sm font-medium">
                      {t(locale, 'Apply format to all files', 'Aplicar formato a todos')}
                    </span>
                    <select
                      className={selectField('sm:max-w-xs')}
                      defaultValue=""
                      onChange={(e) => {
                        const v = e.target.value as FormatId;
                        if (v) bulkTarget(v);
                      }}
                    >
                      <option value="">{t(locale, 'Bulk format…', 'Formato em massa…')}</option>
                      {bulkOptions.map((id) => (
                        <option key={id} value={id}>
                          {getFormat(id)?.labelEn ?? id}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-border bg-surface-container-low font-mono-label uppercase text-outline">
                      <th className="px-4 py-3 font-normal" />
                      <th className="px-4 py-3 font-normal">{t(locale, 'File', 'Arquivo')}</th>
                      <th className="px-4 py-3 font-normal">{t(locale, 'Size', 'Tamanho')}</th>
                      {mode === 'convert' && (
                        <th className="px-4 py-3 font-normal">{t(locale, 'Target', 'Destino')}</th>
                      )}
                      <th className="px-4 py-3 text-right font-normal">{t(locale, 'Status', 'Status')}</th>
                      <th className="px-4 py-3 font-normal" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {rows.map((row) => {
                      const Icon = fileKindIcon(row.kind);
                      const kindLabel =
                        row.kind === 'unknown'
                          ? '—'
                          : CATEGORY_LABEL[locale][row.kind as 'image' | 'audio' | 'video'];
                      const sizeLine =
                        row.output && row.status === 'ok'
                          ? `${formatBytes(row.file.size)} → ${formatBytes(row.output.blob.size)}${
                              savingsPercent(row.file.size, row.output.blob.size)
                                ? ` (${savingsPercent(row.file.size, row.output.blob.size)})`
                                : ''
                            }`
                          : formatBytes(row.file.size);
                      return (
                        <tr key={row.id} className="hover:bg-surface-container-lowest">
                          <td className="px-4 py-3 text-center">
                            <Icon className="mx-auto h-5 w-5 text-accent" aria-hidden />
                          </td>
                          <td className="px-4 py-3">
                            <div className="max-w-[200px] truncate text-body-sm font-medium">{row.file.name}</div>
                            <div className="font-mono-label text-text-secondary">{kindLabel}</div>
                            {row.error && (
                              <p className="mt-1 text-caption text-error" role="alert">
                                {row.error}
                              </p>
                            )}
                          </td>
                          <td className="px-4 py-3 font-mono-label text-text-secondary">{sizeLine}</td>
                          {mode === 'convert' && (
                            <td className="px-4 py-3">
                              {row.from && row.kind !== 'unknown' ? (
                                <FormatTargetSelect
                                  locale={locale}
                                  from={row.from}
                                  sourceKind={row.kind}
                                  value={row.target ?? ''}
                                  disabled={processing}
                                  onChange={(id) => setTarget(row.id, id)}
                                  className="min-w-[10rem]"
                                />
                              ) : (
                                <span className="text-caption text-text-secondary">—</span>
                              )}
                            </td>
                          )}
                          <td className="px-4 py-3 text-right">{statusChip(row)}</td>
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              className="rounded-full p-2 text-text-secondary hover:bg-surface-hover hover:text-error"
                              onClick={() => removeRow(row.id)}
                              disabled={processing}
                              aria-label={t(locale, 'Remove', 'Remover')}
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {processing && (
                <div className="space-y-2 border-b border-border px-6 py-4">
                  <div className="flex justify-between font-mono-label text-text-secondary">
                    <span className="uppercase text-accent">{progress}</span>
                    <span>{progressPct}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-border">
                    <div
                      className="relative h-full rounded-full bg-accent transition-all duration-300"
                      style={{ width: `${progressPct}%` }}
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
                    </div>
                  </div>
                  <button type="button" className={button('ghost', 'mx-auto')} onClick={cancelProcessing}>
                    {t(locale, 'Cancel', 'Cancelar')}
                  </button>
                </div>
              )}

              <div className="flex flex-col gap-4 border-t border-border bg-surface-container-lowest p-4 sm:flex-row sm:items-center sm:justify-between">
                <span className="font-mono-label text-text-secondary">
                  {t(locale, 'Total size', 'Tamanho total')}:{' '}
                  <strong className="text-text-primary">{formatBytes(totalBytes)}</strong>
                </span>
                {mode === 'optimize' && (
                  <button
                    type="button"
                    disabled={processing || !canOptimize}
                    className={button('primary')}
                    onClick={() => void runOptimize()}
                  >
                    {t(locale, 'Start processing', 'Iniciar processamento')}
                  </button>
                )}
                {mode === 'convert' && (
                  <button
                    type="button"
                    disabled={processing}
                    className={button('primary')}
                    onClick={() => void runConvert()}
                  >
                    {t(locale, 'Convert all', 'Converter tudo')}
                  </button>
                )}
              </div>
            </>
          )}

          {mode === 'done' && (
            <div className="space-y-6 p-8">
              <div className="flex flex-col items-center text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/15 text-accent">
                  <CheckCircle2 className="h-7 w-7" aria-hidden />
                </div>
                <h3 className="mt-4 font-display text-h3">{t(locale, 'All set', 'Tudo pronto')}</h3>
              </div>
              <ul className="flex flex-col gap-2">
                {zipOut && (
                  <li>
                    <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface-hover/50 p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex min-w-0 items-center gap-3">
                        <FileArchive className="h-8 w-8 shrink-0 text-accent" aria-hidden />
                        <div>
                          <p className="truncate text-body-sm font-medium">{zipFileName}</p>
                          <p className="font-mono-label text-text-secondary">{formatBytes(zipOut.size)}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        className={button('primary')}
                        onClick={() => triggerDownload(zipOut, zipFileName)}
                      >
                        <Download className="h-4 w-4" aria-hidden />
                        {t(locale, 'Download ZIP', 'Baixar ZIP')}
                      </button>
                    </div>
                  </li>
                )}
                {!zipOut &&
                  completedOutputs.map((r) => {
                    const Icon = fileKindIcon(r.kind);
                    return (
                      <li key={r.id}>
                        <div className="flex flex-col gap-3 rounded-lg border border-border p-4 sm:flex-row sm:items-center sm:justify-between">
                          <div className="flex min-w-0 items-center gap-3">
                            <Icon className="h-8 w-8 shrink-0 text-text-secondary" aria-hidden />
                            <div>
                              <p className="truncate text-body-sm font-medium">{r.output.name}</p>
                              <p className="font-mono-label text-text-secondary">
                                {formatBytes(r.output.blob.size)}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            className={button('secondary')}
                            onClick={() => triggerDownload(r.output.blob, r.output.name)}
                          >
                            <Download className="h-4 w-4" aria-hidden />
                            {t(locale, 'Download again', 'Baixar de novo')}
                          </button>
                        </div>
                      </li>
                    );
                  })}
                {rows.filter((r) => r.status === 'error').map((r) => (
                  <li key={`err-${r.id}`} className="rounded-lg border border-error/30 bg-error/5 p-4 text-body-sm">
                    <span className="font-medium">{r.file.name}</span>: {r.error}
                  </li>
                ))}
              </ul>
              {batchError && (
                <p className="text-center text-body-sm text-error" role="alert">
                  {batchError}
                </p>
              )}
              <div className="flex justify-center border-t border-border pt-6">
                <button type="button" className={button('ghost')} onClick={reset}>
                  {t(locale, 'Start over', 'Começar de novo')}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
