import { DEFAULT_LOCALE, type Locale } from './config';

const STRINGS = {
  en: {
    'nav.tools': 'Tools',
    'nav.categories': 'Categories',
    'nav.allTools': 'All tools',
    'nav.blog': 'Blog',
    'nav.theme': 'Theme',
    'nav.language': 'Language',
    'nav.skip': 'Skip to content',
    'nav.showMore': 'See more',
    'nav.showLess': 'See less',

    'footer.tools': 'Tools',
    'footer.allTools': 'All tools',
    'footer.categories': 'Categories',
    'footer.howItWorks': 'How this works',
    'footer.explanation':
      'Every conversion and compression runs in your browser. Files never leave your device — no account, no watermark, no upload.',
    'footer.rights': 'Free forever.',
    'footer.forAi': 'llms.txt',
    'footer.privacy': 'Privacy',
    'footer.cookies': 'Cookies',
    'footer.terms': 'Terms',
    'footer.contact': 'Contact',
    'footer.about': 'About',

    'home.title': 'Convert & compress media in your browser',
    'home.subtitle':
      'Free online tools for images, video, audio, PDF and archives. Everything runs locally on your device — nothing is uploaded.',
    'home.allTools': 'Popular tools',
    'home.exploreTools': 'Browse all tools',
    'home.privacyBadge': '100% local processing',
    'home.faq': 'Frequently asked questions',

    'tools.title': 'Digital Workshop',
    'tools.lead':
      'Explore our suite of browser-based media tools. Precision utilities for local processing — no cloud required.',

    'page.howTo': 'How it works',
    'page.benefits': 'Benefits',
    'page.faq': 'Frequently asked questions',
    'page.related': 'Related tools',
    'page.allTools': 'All tools',
    'page.privacyTitle': 'Your files stay on your device',
    'page.privacyBody':
      'All files remain on your device. Nothing is sent to servers.',
    'page.formatPreview': 'Format preview',
    'page.wasmBadge': 'WebAssembly',
    'studio.outputSettings': 'Output settings',
    'studio.avifUnsupported':
      'Your browser cannot encode AVIF. Use Chrome or Edge, or pick another output format.',
    'studio.noSizeCap':
      'No file size cap from MidiaTools — processing is local on your device at your own risk.',

    'ads.notice': 'Ads keep MidiaTools free and local',
    'ads.notice.dismiss': 'Dismiss notice',
    'ads.adblock.title': 'Ad blocker detected',
    'ads.adblock.body':
      'MidiaTools is free because of ads. Please disable your ad blocker for this site so we can keep it that way.',
    'ads.adblock.reassurance':
      'Your files still never leave your device — we only ask you to allow ads on this site.',
    'ads.adblock.refresh': 'After disabling, refresh this page',

    'notFound.title': 'Page not found',
    'notFound.lead': 'The page you are looking for does not exist or has moved.',
    'notFound.home': 'Back to home',
    'notFound.tools': 'Browse all tools',

    'legal.updated': 'Last updated',
  },

  'pt-BR': {
    'nav.tools': 'Ferramentas',
    'nav.categories': 'Categorias',
    'nav.allTools': 'Todas as ferramentas',
    'nav.blog': 'Blog',
    'nav.theme': 'Tema',
    'nav.language': 'Idioma',
    'nav.skip': 'Ir para o conteúdo',
    'nav.showMore': 'Ver mais',
    'nav.showLess': 'Ver menos',

    'footer.tools': 'Ferramentas',
    'footer.allTools': 'Todas as ferramentas',
    'footer.categories': 'Categorias',
    'footer.howItWorks': 'Como funciona',
    'footer.explanation':
      'Toda conversão e compressão roda no seu navegador. Os arquivos nunca saem do seu dispositivo — sem cadastro, sem marca d’água, sem upload.',
    'footer.rights': 'Grátis para sempre.',
    'footer.forAi': 'llms.txt',
    'footer.privacy': 'Privacidade',
    'footer.cookies': 'Cookies',
    'footer.terms': 'Termos',
    'footer.contact': 'Contato',
    'footer.about': 'Sobre',

    'home.title': 'Converta e comprima mídia no navegador',
    'home.subtitle':
      'Ferramentas online grátis para imagem, vídeo, áudio, PDF e arquivos. Tudo roda no seu dispositivo — nada é enviado para servidores.',
    'home.allTools': 'Ferramentas populares',
    'home.exploreTools': 'Ver todas as ferramentas',
    'home.privacyBadge': 'Processamento 100% local',
    'home.faq': 'Perguntas frequentes',

    'tools.title': 'Oficina digital',
    'tools.lead':
      'Explore nosso conjunto de ferramentas de mídia no navegador. Utilitários de precisão com processamento local — sem nuvem.',

    'page.howTo': 'Como funciona',
    'page.benefits': 'Benefícios',
    'page.faq': 'Perguntas frequentes',
    'page.related': 'Ferramentas relacionadas',
    'page.allTools': 'Todas as ferramentas',
    'page.privacyTitle': 'Seus arquivos ficam no seu dispositivo',
    'page.privacyBody':
      'Todos os arquivos permanecem no seu dispositivo. Nada é enviado para servidores.',
    'page.formatPreview': 'Visualização do formato',
    'page.wasmBadge': 'WebAssembly',
    'studio.outputSettings': 'Configurações de saída',
    'studio.avifUnsupported':
      'Seu navegador não codifica AVIF. Use Chrome ou Edge, ou escolha outro formato de saída.',
    'studio.noSizeCap':
      'Sem limite de tamanho imposto pelo MidiaTools — o processamento é local e por sua conta e risco.',

    'ads.notice': 'Anúncios mantêm o MidiaTools grátis e local',
    'ads.notice.dismiss': 'Fechar aviso',
    'ads.adblock.title': 'Bloqueador de anúncios detectado',
    'ads.adblock.body':
      'O MidiaTools é gratuito graças aos anúncios. Desative o bloqueador de anúncios neste site para que possamos continuar assim.',
    'ads.adblock.reassurance':
      'Seus arquivos continuam só no seu dispositivo — pedimos apenas que permita anúncios neste site.',
    'ads.adblock.refresh': 'Depois de desativar, atualize esta página',

    'notFound.title': 'Página não encontrada',
    'notFound.lead': 'A página que você procura não existe ou foi movida.',
    'notFound.home': 'Voltar ao início',
    'notFound.tools': 'Ver ferramentas',

    'legal.updated': 'Última atualização',
  },
} as const;

export type UiKey = keyof (typeof STRINGS)['en'];

export function useTranslations(locale: Locale) {
  const table = STRINGS[locale] ?? STRINGS[DEFAULT_LOCALE];
  const fallback = STRINGS[DEFAULT_LOCALE];
  return (key: UiKey): string => table[key] ?? fallback[key] ?? key;
}
