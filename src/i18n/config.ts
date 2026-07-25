export const LOCALES = ['en', 'pt-BR'] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'en';

export const LOCALE_PREFIX: Record<Locale, string> = {
  en: '',
  'pt-BR': '/pt',
};

export const LOCALE_TAG: Record<Locale, string> = {
  en: 'en',
  'pt-BR': 'pt-BR',
};

export const LOCALE_NAME: Record<Locale, string> = {
  en: 'English',
  'pt-BR': 'Português',
};

export const SITE_NAME = 'MidiaTools';

export const TOOL_CATEGORIES = ['image', 'video', 'audio', 'pdf', 'archive'] as const;
export type ToolCategory = (typeof TOOL_CATEGORIES)[number];

export const CATEGORY_LABEL: Record<Locale, Record<ToolCategory, string>> = {
  en: {
    image: 'Image',
    video: 'Video',
    audio: 'Audio',
    pdf: 'PDF',
    archive: 'Archive',
  },
  'pt-BR': {
    image: 'Imagem',
    video: 'Vídeo',
    audio: 'Áudio',
    pdf: 'PDF',
    archive: 'Arquivos',
  },
};
