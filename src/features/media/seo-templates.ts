import type { Locale } from '@/i18n/config';
import type { ToolSeo } from '@/features/tools/definition';
import { getFormat } from './format-catalog';
import type { FormatId, MediaKind } from './types';

function label(formatId: FormatId, locale: Locale): string {
  const f = getFormat(formatId);
  if (!f) return formatId.toUpperCase();
  return locale === 'pt-BR' ? f.labelPt : f.labelEn;
}

export function convertSlugEn(from: FormatId, to: FormatId): string {
  return `convert-${from}-to-${to}`;
}

export function convertSlugPt(from: FormatId, to: FormatId): string {
  return `converter-${from}-para-${to}`;
}

export function convertSeo(
  kind: MediaKind,
  from: FormatId,
  to: FormatId,
  locale: Locale,
  extractAudio = false,
): ToolSeo {
  const fromL = label(from, locale);
  const toL = label(to, locale);
  if (locale === 'pt-BR') {
    const kindWord = kind === 'image' ? 'imagem' : kind === 'audio' ? 'áudio' : 'vídeo';
    if (extractAudio) {
      return {
        title: `Extrair áudio ${toL} de ${fromL}`,
        description: `Extraia trilha ${toL} de vídeo ${fromL} no navegador. Grátis, privado, sem limite de tamanho — processamento local no seu dispositivo.`,
        keyword: `extrair ${to} de ${from}`,
      };
    }
    return {
      title: `Converter ${fromL} para ${toL}`,
      description: `Converta ${fromL} para ${toL} (${kindWord}) no navegador. Grátis, privado, sem limite de tamanho — processamento local no seu dispositivo.`,
      keyword: `converter ${from} para ${to}`,
    };
  }
  if (extractAudio) {
    return {
      title: `Extract ${toL} audio from ${fromL}`,
      description: `Extract ${toL} audio from ${fromL} video in your browser. Free, private, no file size cap — local processing on your device.`,
      keyword: `extract ${to} from ${from}`,
    };
  }
  return {
    title: `Convert ${fromL} to ${toL}`,
    description: `Convert ${fromL} to ${toL} (${kind}) in your browser. Free, private, no file size cap — local processing on your device.`,
    keyword: `convert ${from} to ${to}`,
  };
}

export function convertLabel(from: FormatId, to: FormatId, locale: Locale): string {
  const fromL = label(from, locale);
  const toL = label(to, locale);
  return locale === 'pt-BR' ? `${fromL} para ${toL}` : `${fromL} to ${toL}`;
}
