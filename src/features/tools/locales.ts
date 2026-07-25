import type { Locale } from '@/i18n/config';
import type { ToolDefinition } from './definition';
import { resolveToolId } from '@/features/media/conversion-matrix';
import { buildConvertLocales } from '@/features/media/locales-gen';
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

export interface ToolLocaleMeta {
  readonly slug: string;
  readonly label: string;
  readonly seo: ToolDefinition['seo'];
}

const convertLocales = buildConvertLocales();

const UTILITY_EN: Record<string, ToolLocaleMeta> = {
  'compress-image': { slug: 'compress-image', label: 'Compress image', seo: compressImageTool.seo },
  'batch-convert-images': {
    slug: 'batch-convert-images',
    label: 'Batch convert images',
    seo: batchConvertImagesTool.seo,
  },
  'image-to-pdf': { slug: 'image-to-pdf', label: 'Image to PDF', seo: imageToPdfTool.seo },
  'merge-pdf': { slug: 'merge-pdf', label: 'Merge PDF', seo: mergePdfTool.seo },
  'split-pdf': { slug: 'split-pdf', label: 'Split PDF', seo: splitPdfTool.seo },
  'pdf-to-images': { slug: 'pdf-to-images', label: 'PDF to images', seo: pdfToImagesTool.seo },
  'rotate-pdf': { slug: 'rotate-pdf', label: 'Rotate PDF', seo: rotatePdfTool.seo },
  'reorder-pdf': { slug: 'reorder-pdf', label: 'Reorder PDF pages', seo: reorderPdfTool.seo },
  'compress-pdf': { slug: 'compress-pdf', label: 'Compress PDF', seo: compressPdfTool.seo },
  'create-zip': { slug: 'create-zip', label: 'Create ZIP', seo: createZipTool.seo },
  'extract-zip': { slug: 'extract-zip', label: 'Extract ZIP', seo: extractZipTool.seo },
  'trim-audio': { slug: 'trim-audio', label: 'Trim audio', seo: trimAudioTool.seo },
  'merge-audio': { slug: 'merge-audio', label: 'Merge audio', seo: mergeAudioTool.seo },
  'normalize-audio': { slug: 'normalize-audio', label: 'Normalize audio', seo: normalizeAudioTool.seo },
  'audio-to-aac': { slug: 'convert-audio-to-aac', label: 'Audio to AAC', seo: audioToAacTool.seo },
  'compress-video': { slug: 'compress-video', label: 'Compress video', seo: compressVideoTool.seo },
  'trim-video': { slug: 'trim-video', label: 'Trim video', seo: trimVideoTool.seo },
  'video-thumbnail': { slug: 'video-thumbnail', label: 'Video thumbnail', seo: videoThumbnailTool.seo },
  'merge-video': { slug: 'merge-video', label: 'Merge video', seo: mergeVideoTool.seo },
};

const UTILITY_PT: Record<string, ToolLocaleMeta> = {
  'compress-image': {
    slug: 'comprimir-imagem',
    label: 'Comprimir imagem',
    seo: {
      title: 'Comprimir imagem online',
      description:
        'Reduza o tamanho da imagem no navegador. Sem limite artificial — processamento local no seu dispositivo.',
      keyword: 'comprimir imagem online',
    },
  },
  'batch-convert-images': {
    slug: 'converter-imagens-em-lote',
    label: 'Converter imagens em lote',
    seo: {
      title: 'Converter imagens em lote',
      description:
        'Converta várias imagens para JPG, WebP ou PNG e baixe um ZIP. Suporte a HEIC — tudo local.',
      keyword: 'converter imagens em lote',
    },
  },
  'image-to-pdf': {
    slug: 'imagem-para-pdf',
    label: 'Imagem para PDF',
    seo: {
      title: 'Imagem para PDF',
      description:
        'Transforme JPG, PNG ou WebP em PDF no navegador. Grátis, privado, uma ou várias imagens por arquivo.',
      keyword: 'imagem para pdf',
    },
  },
  'merge-pdf': {
    slug: 'unir-pdf',
    label: 'Unir PDF',
    seo: {
      title: 'Unir PDF online',
      description:
        'Combine vários PDFs em um só documento localmente. Sem cadastro e sem enviar arquivos.',
      keyword: 'unir pdf online',
    },
  },
  'split-pdf': {
    slug: 'dividir-pdf',
    label: 'Dividir PDF',
    seo: {
      title: 'Dividir PDF online',
      description: 'Separe cada página em um PDF ou baixe um ZIP com todas as páginas — no navegador.',
      keyword: 'dividir pdf online',
    },
  },
  'pdf-to-images': {
    slug: 'pdf-para-imagens',
    label: 'PDF para imagens',
    seo: {
      title: 'PDF para imagens',
      description:
        'Converta páginas do PDF em PNG localmente e baixe um ZIP — nada é enviado para servidores.',
      keyword: 'pdf para imagens',
    },
  },
  'create-zip': {
    slug: 'criar-zip',
    label: 'Criar ZIP',
    seo: {
      title: 'Criar ZIP online',
      description: 'Empacote arquivos em ZIP no navegador. Arraste, baixe na hora — sem upload.',
      keyword: 'criar zip online',
    },
  },
  'extract-zip': {
    slug: 'extrair-zip',
    label: 'Extrair ZIP',
    seo: {
      title: 'Extrair ZIP online',
      description: 'Descompacte arquivos .zip localmente e baixe o conteúdo com privacidade.',
      keyword: 'extrair zip online',
    },
  },
  'rotate-pdf': {
    slug: 'rotacionar-pdf',
    label: 'Rotacionar PDF',
    seo: {
      title: 'Rotacionar PDF online',
      description:
        'Gire todas as páginas do PDF em 90°, 180° ou 270° no navegador. Grátis e sem upload.',
      keyword: 'rotacionar pdf online',
    },
  },
  'reorder-pdf': {
    slug: 'reordenar-pdf',
    label: 'Reordenar páginas PDF',
    seo: {
      title: 'Reordenar páginas do PDF',
      description:
        'Altere a ordem das páginas localmente. Informe a sequência e baixe — arquivos ficam no dispositivo.',
      keyword: 'reordenar pdf',
    },
  },
  'compress-pdf': {
    slug: 'comprimir-pdf',
    label: 'Comprimir PDF',
    seo: {
      title: 'Comprimir PDF online',
      description:
        'Otimize a estrutura do PDF no navegador para reduzir o tamanho quando possível, sem enviar arquivos.',
      keyword: 'comprimir pdf online',
    },
  },
  'trim-audio': {
    slug: 'cortar-audio',
    label: 'Cortar áudio',
    seo: {
      title: 'Cortar áudio online',
      description:
        'Corte áudio por tempo de início e fim com FFmpeg no navegador. MP3, WAV, OGG e mais.',
      keyword: 'cortar audio online',
    },
  },
  'merge-audio': {
    slug: 'unir-audio',
    label: 'Unir áudio',
    seo: {
      title: 'Unir arquivos de áudio',
      description:
        'Junte várias faixas em um MP3 ou WAV localmente. Sem upload, com FFmpeg.wasm.',
      keyword: 'unir arquivos de audio',
    },
  },
  'normalize-audio': {
    slug: 'normalizar-audio',
    label: 'Normalizar áudio',
    seo: {
      title: 'Normalizar volume do áudio',
      description:
        'Equilibre o volume com loudnorm do FFmpeg no navegador. Saída MP3 — ideal para podcasts.',
      keyword: 'normalizar audio online',
    },
  },
  'audio-to-aac': {
    slug: 'converter-audio-para-aac',
    label: 'Áudio para AAC',
    seo: {
      title: 'Converter áudio para AAC',
      description:
        'Codifique MP3, WAV ou outro áudio para AAC (.m4a) localmente com FFmpeg.wasm.',
      keyword: 'converter audio para aac',
    },
  },
  'compress-video': {
    slug: 'comprimir-video',
    label: 'Comprimir vídeo',
    seo: {
      title: 'Comprimir vídeo MP4',
      description:
        'Reduza o tamanho do MP4 com H.264 CRF no navegador. Sem limite de tamanho imposto pelo site.',
      keyword: 'comprimir video mp4',
    },
  },
  'trim-video': {
    slug: 'cortar-video',
    label: 'Cortar vídeo',
    seo: {
      title: 'Cortar vídeo online',
      description:
        'Corte MP4 ou WEBM por início e fim em segundos com FFmpeg no navegador.',
      keyword: 'cortar video online',
    },
  },
  'video-thumbnail': {
    slug: 'frame-do-video',
    label: 'Frame do vídeo',
    seo: {
      title: 'Extrair frame do vídeo',
      description:
        'Capture um frame PNG ou JPG em qualquer segundo do vídeo. Processamento local com FFmpeg.wasm.',
      keyword: 'thumbnail video online',
    },
  },
  'merge-video': {
    slug: 'unir-video',
    label: 'Unir vídeos',
    seo: {
      title: 'Unir arquivos de vídeo',
      description:
        'Junte vários clipes MP4 ou WEBM em um MP4 na ordem escolhida — tudo no navegador, sem upload.',
      keyword: 'unir videos mp4',
    },
  },
};

export const TOOL_LOCALES: Record<Locale, Record<string, ToolLocaleMeta>> = {
  en: { ...UTILITY_EN, ...convertLocales.en },
  'pt-BR': { ...UTILITY_PT, ...convertLocales['pt-BR'] },
};

export function toolPath(toolId: string, locale: Locale): string {
  const canonical = resolveToolId(toolId);
  const meta = TOOL_LOCALES[locale][canonical];
  if (!meta) throw new Error(`Unknown tool ${toolId} for locale ${locale}`);
  const prefix = locale === 'en' ? '' : '/pt';
  return `${prefix}/${meta.slug}`;
}

export function toolAlternates(toolId: string): Partial<Record<Locale, string>> {
  const canonical = resolveToolId(toolId);
  const out: Partial<Record<Locale, string>> = {};
  for (const locale of ['en', 'pt-BR'] as const) {
    if (TOOL_LOCALES[locale][canonical]) {
      out[locale] = toolPath(canonical, locale);
    }
  }
  return out;
}
