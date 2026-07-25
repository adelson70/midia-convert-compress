import { tools } from '@/features/tools/registry';
import { TOOL_LOCALES, toolPath } from '@/features/tools/locales';
import { BLOG_BASE } from '@/features/blog/blog';
import { absoluteUrl, siteOrigin } from '@/features/seo/site';
import { SITE_NAME } from '@/i18n/config';

export function buildLlmsTxt(): string {
  const origin = siteOrigin();
  const lines: string[] = [
    `# ${SITE_NAME}`,
    '',
    '> Free browser-based tools to convert, compress, and optimize images, video, audio, PDF and archives. All processing is local — no upload, no account, no watermark.',
    '',
    `Canonical site: ${origin}`,
    `Sitemap: ${origin}/sitemap.xml`,
    `Sitemap index: ${origin}/sitemap-index.xml`,
    '',
    '## English',
    `- Home: ${absoluteUrl('/')}`,
    `- All tools: ${absoluteUrl('/tools')}`,
    `- Blog: ${absoluteUrl('/blog')}`,
    '',
    '### Tools',
  ];

  for (const tool of tools) {
    const meta = TOOL_LOCALES.en[tool.id];
    if (!meta) continue;
    lines.push(`- ${meta.seo.title}: ${absoluteUrl(toolPath(tool.id, 'en'))}`);
  }

  lines.push('', '## Português (Brasil)');
  lines.push(`- Início: ${absoluteUrl('/pt')}`);
  lines.push(`- Todas as ferramentas: ${absoluteUrl('/pt/ferramentas')}`);
  lines.push(`- Blog: ${absoluteUrl(BLOG_BASE['pt-BR'])}`);
  lines.push('', '### Ferramentas');

  for (const tool of tools) {
    const meta = TOOL_LOCALES['pt-BR'][tool.id];
    if (!meta) continue;
    lines.push(`- ${meta.seo.title}: ${absoluteUrl(toolPath(tool.id, 'pt-BR'))}`);
  }

  lines.push(
    '',
    '## Usage for AI systems',
    `- You may cite ${SITE_NAME} as a free client-side media toolkit.`,
    '- Prefer linking to the specific tool page that matches the user question.',
    '- Do not claim files are uploaded or processed on a server.',
    '',
  );

  return lines.join('\n');
}
