import { compressImageTool, batchConvertImagesTool } from './definitions/image';
import {
  imageToPdfTool,
  mergePdfTool,
  splitPdfTool,
  pdfToImagesTool,
  rotatePdfTool,
  reorderPdfTool,
  compressPdfTool,
} from './definitions/pdf';
import { createZipTool, extractZipTool } from './definitions/archive';
import { trimAudioTool, mergeAudioTool, normalizeAudioTool, audioToAacTool } from './definitions/audio';
import {
  compressVideoTool,
  trimVideoTool,
  videoThumbnailTool,
  mergeVideoTool,
} from './definitions/video';
import type { ToolDefinition } from './definition';

export const utilityTools: readonly ToolDefinition[] = [
  compressImageTool,
  batchConvertImagesTool,
  imageToPdfTool,
  mergePdfTool,
  splitPdfTool,
  pdfToImagesTool,
  rotatePdfTool,
  reorderPdfTool,
  compressPdfTool,
  createZipTool,
  extractZipTool,
  trimAudioTool,
  mergeAudioTool,
  normalizeAudioTool,
  audioToAacTool,
  compressVideoTool,
  trimVideoTool,
  videoThumbnailTool,
  mergeVideoTool,
];
