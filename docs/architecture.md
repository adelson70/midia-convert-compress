# Architecture — MidiaTools

## Princípio

Todo processamento de mídia ocorre no navegador. Sem backend, sem upload.

## Imagem

| Decisão | Escolha |
|---------|---------|
| Conversão / compressão | **Canvas API** + `createImageBitmap` + `toBlob` / `OffscreenCanvas` |
| HEIC / HEIF | **heic2any** (import dinâmico em `heic-decode.ts`) |
| Batch | `BatchImageToolStudio` → `processImage` + **JSZip** |
| Thread | Web Worker opcional (`image-process.worker.ts`) com fallback main thread |

## PDF

| Biblioteca | Uso |
|------------|-----|
| **pdf-lib** | Imagem→PDF, merge, split |
| **pdfjs-dist** | PDF→PNG (`pdf-to-images`) |

## Arquivos compactados

| Biblioteca | Uso |
|------------|-----|
| **JSZip** | ZIP create/extract, batch imagens, PDF split |

## Áudio e vídeo (FFmpeg.wasm)

| Biblioteca | Uso |
|------------|-----|
| **@ffmpeg/ffmpeg** + **@ffmpeg/util** | Conversão, trim, merge, loudnorm, AAC, vídeo |
| Core WASM | **Self-host** em `public/ffmpeg/0.12.10/` (`scripts/copy-ffmpeg-core.mjs` no `postinstall`); fallback jsDelivr se ausente |

Studios lazy: `AudioToolStudio`, `VideoToolStudio`. Cliente em `ffmpeg-client.ts`.

## SEO / registry

- [`registry.ts`](../src/features/tools/registry.ts) — utilitários + matriz M×M (`expandConvertTools`)
- Catálogo único: [`format-catalog.ts`](../src/features/media/format-catalog.ts), [`conversion-matrix.ts`](../src/features/media/conversion-matrix.ts)
- Slugs EN/PT: utilitários em [`locales.ts`](../src/features/tools/locales.ts); pares `convert-*` via [`locales-gen.ts`](../src/features/media/locales-gen.ts)
- IDs legados (`png-to-jpg`, …) → canônico `convert-{kind}-{from}-to-{to}` + aliases de slug em rotas estáticas

## Home workbench

- [`HomeMediaWorkbench.tsx`](../src/features/home/HomeMediaWorkbench.tsx) — dropzone misto, **Otimizar** (imagem + vídeo) e **Converter** (tabela + bulk)
- Runners: [`run-optimize.ts`](../src/features/media/run-optimize.ts), [`run-convert.ts`](../src/features/media/run-convert.ts)
- Studio SEO: [`ConvertToolStudio.tsx`](../src/features/tools/studio/ConvertToolStudio.tsx) roteado por `ToolStudio` para ids `convert-*`

## AdSense

- `features/ads/config.ts` + `PUBLIC_ADSENSE_CLIENT`
