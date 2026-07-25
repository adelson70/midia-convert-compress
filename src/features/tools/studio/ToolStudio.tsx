'use client';

import { lazy, Suspense } from 'react';
import { resolveToolId } from '@/features/media/conversion-matrix';
import { parseConvertToolId } from '@/features/media/types';
import type { Locale } from '@/i18n/config';
import type { PdfToolId } from './PdfToolStudio';
import type { ArchiveToolId } from './ArchiveToolStudio';
import type { AudioToolId } from './AudioToolStudio';
import type { VideoToolId } from './VideoToolStudio';

export type ToolStudioId = string;

const ImageToolStudio = lazy(() => import('./ImageToolStudio'));
const BatchImageToolStudio = lazy(() => import('./BatchImageToolStudio'));
const ConvertToolStudio = lazy(() => import('./ConvertToolStudio'));
const PdfToolStudio = lazy(() => import('./PdfToolStudio'));
const ArchiveToolStudio = lazy(() => import('./ArchiveToolStudio'));
const AudioToolStudio = lazy(() => import('./AudioToolStudio'));
const VideoToolStudio = lazy(() => import('./VideoToolStudio'));

const IMAGE_TOOLS = new Set<string>(['compress-image']);
const BATCH_IMAGE_TOOLS = new Set<string>(['batch-convert-images']);
const PDF_TOOLS = new Set<string>([
  'image-to-pdf',
  'merge-pdf',
  'split-pdf',
  'pdf-to-images',
  'rotate-pdf',
  'reorder-pdf',
  'compress-pdf',
]);
const ARCHIVE_TOOLS = new Set<string>(['create-zip', 'extract-zip']);
const AUDIO_TOOLS = new Set<string>([
  'trim-audio',
  'merge-audio',
  'normalize-audio',
  'audio-to-aac',
]);
const VIDEO_TOOLS = new Set<string>([
  'compress-video',
  'trim-video',
  'video-thumbnail',
  'merge-video',
]);

interface Props {
  toolId: ToolStudioId;
  locale: Locale;
}

function Fallback() {
  return (
    <p className="rounded-xl border border-border bg-surface p-6 text-body-sm text-text-secondary">
      Loading tool…
    </p>
  );
}

export default function ToolStudio({ toolId, locale }: Props) {
  const canonical = resolveToolId(toolId);
  const convertPair = parseConvertToolId(canonical);

  return (
    <Suspense fallback={<Fallback />}>
      {convertPair && (
        <ConvertToolStudio
          fromFormat={convertPair.from}
          toFormat={convertPair.to}
          locale={locale}
        />
      )}
      {!convertPair && IMAGE_TOOLS.has(canonical) && (
        <ImageToolStudio toolId="compress-image" locale={locale} />
      )}
      {!convertPair && BATCH_IMAGE_TOOLS.has(canonical) && (
        <BatchImageToolStudio locale={locale} />
      )}
      {!convertPair && PDF_TOOLS.has(canonical) && (
        <PdfToolStudio toolId={canonical as PdfToolId} locale={locale} />
      )}
      {!convertPair && ARCHIVE_TOOLS.has(canonical) && (
        <ArchiveToolStudio toolId={canonical as ArchiveToolId} locale={locale} />
      )}
      {!convertPair && AUDIO_TOOLS.has(canonical) && (
        <AudioToolStudio toolId={canonical as AudioToolId} locale={locale} />
      )}
      {!convertPair && VIDEO_TOOLS.has(canonical) && (
        <VideoToolStudio toolId={canonical as VideoToolId} locale={locale} />
      )}
    </Suspense>
  );
}
