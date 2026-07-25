import type { Locale } from '@/i18n/config';
import type { ToolContentBlock } from '@/features/tools/content';
import { convertLabel } from './seo-templates';
import type { ConvertPair } from './types';

export function convertToolContent(pair: ConvertPair, locale: Locale): ToolContentBlock {
  const label = convertLabel(pair.from, pair.to, locale);
  if (locale === 'pt-BR') {
    return {
      intro: `Converta ${label} no navegador. Sem upload e sem limite artificial de tamanho — tudo no seu dispositivo.`,
      steps: [
        { title: 'Selecione o arquivo', body: `Envie um arquivo de origem compatível.` },
        { title: 'Ajuste se precisar', body: 'Para imagens, use o controle de qualidade.' },
        { title: 'Baixar', body: 'Salve o arquivo convertido.' },
      ],
      benefits: ['Privado', 'Grátis', 'Sem cadastro'],
      faq: [
        {
          question: 'Há limite de tamanho?',
          answer:
            'Não impomos teto de MB ou quantidade. Falhas podem ocorrer por limites do navegador ou do dispositivo — por sua conta e risco.',
        },
      ],
    };
  }
  return {
    intro: `Convert ${label} in your browser. No upload and no artificial size cap — everything stays on your device.`,
    steps: [
      { title: 'Select file', body: 'Choose a supported source file.' },
      { title: 'Adjust if needed', body: 'For images, use the quality slider.' },
      { title: 'Download', body: 'Save the converted file.' },
    ],
    benefits: ['Private', 'Free', 'No account'],
    faq: [
      {
        question: 'Is there a file size limit?',
        answer:
          'We do not impose a MB or count cap. Failures may still happen due to your browser or device — at your own risk.',
      },
    ],
  };
}
