'use client';

import { useCallback, useEffect, useId, useState } from 'react';
import { cn } from '@/lib/cn';
import { button, dropzone, panel } from '@/lib/ui';

export interface MultiFileLabels {
  dropzone: string;
  browse: string;
  processing: string;
  run: string;
  download: string;
  reset: string;
  cancel: string;
  fileList: string;
}

interface Props {
  labels: MultiFileLabels;
  accept: string;
  multiple?: boolean;
  processing?: boolean;
  progress?: string | null;
  files: File[];
  onFilesChange: (files: File[]) => void;
  onRun: () => void;
  onCancel?: () => void;
  onDownload?: () => void;
  onReset?: () => void;
  canDownload?: boolean;
  error?: string | null;
  extra?: React.ReactNode;
}

export default function MultiFileToolShell({
  labels,
  accept,
  multiple = true,
  processing = false,
  progress,
  files,
  onFilesChange,
  onRun,
  onCancel,
  onDownload,
  onReset,
  canDownload = false,
  error,
  extra,
}: Props) {
  const inputId = useId();
  const [dragOver, setDragOver] = useState(false);

  const addFiles = useCallback(
    (list: FileList | null) => {
      if (!list?.length) return;
      const incoming = [...list];
      onFilesChange(multiple ? [...files, ...incoming] : [incoming[0]!]);
    },
    [files, multiple, onFilesChange],
  );

  const removeAt = (index: number) => {
    onFilesChange(files.filter((_, i) => i !== index));
  };

  return (
    <div className={panel('p-6')} data-hydrated="true">
      <div
        className={cn(dropzone(dragOver, 'min-h-32'), processing && 'pointer-events-none opacity-60')}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          addFiles(e.dataTransfer.files);
        }}
        role="region"
        aria-label={labels.dropzone}
      >
        <p className="text-body-sm text-text-secondary">{labels.dropzone}</p>
        <label htmlFor={inputId} className={cn(button('primary'), 'mt-3 cursor-pointer')}>
          {labels.browse}
        </label>
        <input
          id={inputId}
          type="file"
          accept={accept}
          multiple={multiple}
          className="sr-only"
          disabled={processing}
          onChange={(e) => addFiles(e.target.files)}
        />
      </div>

      {files.length > 0 && (
        <div className="mt-4">
          <p className="text-body-sm font-medium">{labels.fileList}</p>
          <ul className="mt-2 flex flex-col gap-1 text-body-sm text-text-secondary">
            {files.map((file, index) => (
              <li key={`${file.name}-${index}`} className="flex items-center justify-between gap-2">
                <span className="truncate">{file.name}</span>
                <button
                  type="button"
                  className="shrink-0 text-caption text-accent hover:underline"
                  disabled={processing}
                  onClick={() => removeAt(index)}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {extra}

      {processing && (
        <p className="mt-4 text-body-sm text-text-secondary" role="status">
          {labels.processing} {progress}
        </p>
      )}

      {error && (
        <p className="mt-4 text-body-sm text-error" role="alert">
          {error}
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          disabled={processing || files.length === 0}
          className={button('primary')}
          onClick={onRun}
        >
          {labels.run}
        </button>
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
        {onReset && (canDownload || files.length > 0) && (
          <button type="button" className={button('secondary')} onClick={onReset}>
            {labels.reset}
          </button>
        )}
      </div>
    </div>
  );
}
