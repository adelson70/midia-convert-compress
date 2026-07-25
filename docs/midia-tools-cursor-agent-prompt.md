# MidiaTools — especificação do agente

Este repositório implementa o hub **MidiaTools** conforme o prompt completo de especificação (NoCorte Tools / registry-first estilo QRHub).

Resumo dos requisitos:

- Astro 7+, React 19, Tailwind 4, TypeScript strict, pnpm, Node ≥ 22
- Processamento 100% no cliente (Canvas, Workers, WASM quando documentado)
- Registry único de ferramentas, SEO centralizado, i18n EN na raiz e PT em `/pt`
- Sitemap com `finalize-sitemap.mjs`, `robots.txt.ts`, `llms.txt.ts`, AdSense Auto opcional
- Domínio canônico: `https://midiatools.abjr.dev`

Ver também [architecture.md](./architecture.md) e [ROADMAP.md](../ROADMAP.md) na raiz.
