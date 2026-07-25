'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import { button, dropzone, inputField, panel } from '@/lib/ui';

export interface FileToolShellLabels {
  dropzone: string;
  browse: string;
  processing: string;
  download: string;
  newFile: string;
  cancel: string;
  quality: string;
}

interface Props {
  labels: FileToolShellLabels;
  accept: string;
  quality?: number;
  onQualityChange?: (value: number) => void;
  showQuality?: boolean;
  disabled?: boolean;
  outputSettingsLabel?: string;
  processing?: boolean;
  progress?: number | null;
  previewUrl?: string | null;
  outputSize?: string | null;
  onFileSelect: (file: File) => void;
  onCancel?: () => void;
  onDownload?: () => void;
  onReset?: () => void;
  canDownload?: boolean;
  error?: string | null;
}

export default function FileToolShell({
  labels,
  accept,
  quality = 85,
  onQualityChange,
  showQuality = false,
  disabled = false,
  outputSettingsLabel = 'Output settings',
  processing = false,
  progress = null,
  previewUrl,
  outputSize,
  onFileSelect,
  onCancel,
  onDownload,
  onReset,
  canDownload = false,
  error,
}: Props) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    const existing = input.files?.[0];
    if (existing) return;
  }, []);

  const handleFiles = useCallback(
    (files: FileList | null) => {
      const file = files?.[0];
      if (file) onFileSelect(file);
    },
    [onFileSelect],
  );

  return (
    <div className={panel('p-6')} data-hydrated="true">
      <div
        className={cn(dropzone(dragOver, 'min-h-40'), disabled && 'pointer-events-none opacity-60')}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFiles(e.dataTransfer.files);
        }}
        role="region"
        aria-label={labels.dropzone}
      >
        <p className="text-body-sm text-text-secondary">{labels.dropzone}</p>
        <label htmlFor={inputId} className={cn(button('primary'), 'mt-3 cursor-pointer')}>
          {labels.browse}
        </label>
        <input
          ref={inputRef}
          id={inputId}
          name="file"
          type="file"
          accept={accept}
          className="sr-only"
          disabled={disabled || processing}
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      {showQuality && onQualityChange && (
        <div className="relative mt-6 rounded-lg border border-outline-variant bg-surface p-6">
          <span className="absolute -top-3 left-6 bg-surface px-2 font-mono-label uppercase text-outline">
            {outputSettingsLabel}
          </span>
          <label htmlFor={`${inputId}-quality`} className="mt-2 block text-body-sm font-medium">
            {labels.quality}: {quality}
          </label>
          <input
            id={`${inputId}-quality`}
            name="quality"
            type="range"
            min={40}
            max={100}
            value={quality}
            disabled={processing}
            className="mt-2 w-full"
            onChange={(e) => onQualityChange(Number(e.target.value))}
          />
        </div>
      )}

      {previewUrl && (
        <div className="mt-6">
          <img src={previewUrl} alt="" className="max-h-64 rounded-lg border border-border object-contain" />
        </div>
      )}

      {processing && (
        <p className="mt-4 text-body-sm text-text-secondary" role="status">
          {labels.processing}
          {progress != null ? ` ${Math.round(progress)}%` : ''}
        </p>
      )}

      {error && (
        <p className="mt-4 text-body-sm text-error" role="alert">
          {error}
        </p>
      )}

      {outputSize && (
        <p className="mt-2 text-caption text-text-secondary">Output: {outputSize}</p>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        {processing && onCancel && (
          <button type="button" className={button('secondary')} onClick={onCancel}>
            {labels.cancel}
          </button>
        )}
        {canDownload && onDownload && (
          <button type="button" className={button('primary')} onClick={onDownload}>
            {labels.download}
          </button>
        )}
        {onReset && (canDownload || previewUrl) && (
          <button type="button" className={button('secondary')} onClick={onReset}>
            {labels.newFile}
          </button>
        )}
      </div>
    </div>
  );
}
