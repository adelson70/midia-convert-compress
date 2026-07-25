# MidiaTools — ROADMAP

## Fases 1–4 — concluídas

Imagem, PDF, ZIP, áudio, vídeo (FFmpeg.wasm).

## Fase 5 — Avançado — concluída

- [x] HEIC → JPG — `heic-to-jpg` (heic2any)
- [x] Batch imagem — `batch-convert-images` (ZIP)
- [x] Normalização áudio — `normalize-audio` (loudnorm)
- [x] Áudio → AAC — `audio-to-aac`
- [x] Merge vídeo — `merge-video`
- [x] Self-host FFmpeg core — `public/ffmpeg/0.12.10` via `postinstall`

## Fase 6 — Home workbench + SEO M×M — concluída

- [x] Catálogo `src/features/media/` e ~68+ páginas de conversão por par (imagem/áudio/vídeo)
- [x] Home: dropzone, otimizar (imagem + vídeo CRF), converter em lote
- [x] Hub All Tools: utilitários + seção **Conversões** (`#conversions`)
- [x] `ConvertToolStudio` genérico; migração de slugs legados
- [x] Política de produto: sem limite artificial de tamanho/contagem (copy alinhada)

## Ideias futuras

- Masterização áudio two-pass loudnorm
- Trim vídeo frame-accurate (re-encode)
- WebCodecs / AVIF onde fizer sentido
