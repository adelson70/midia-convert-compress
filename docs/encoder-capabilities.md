# FFmpeg core 0.12.10 — encoder audit

Audit date: 2026-07-24. Source: `@ffmpeg/core@0.12.10` (`public/ffmpeg/0.12.10/ffmpeg-core.wasm`) inspected via `-encoders` / `-muxers` in a headless harness and cross-checked against string inspection of the wasm binary.

## Confirmed encoders (used by MidiaTools)

| Encoder | Use |
|--------|-----|
| libmp3lame | MP3 |
| FLAC | FLAC |
| AAC | M4A / ADTS AAC |
| libopus | Opus |
| libvorbis | OGG |
| pcm_s16le | WAV |
| libx264 | H.264 in MP4/MKV/MOV/M4V |
| libx265 | Optional HEVC paths |
| libvpx-vp8 / libvpx-vp9 | WebM |
| libtheora | Legacy WebM/OGV |
| libwebp | WebP stills |
| GIF | GIF |
| TIFF | TIFF |
| mjpeg | Frame export |
| png | PNG in FFmpeg path |

## Confirmed muxers

matroska/webm, mov/mp4/ipod, AVI, WAV, MP3, Ogg, flac, ADTS, GIF, image2.

## Not available

- **AV1** (`libaom`, `SVT-AV1`) — AVIF output uses `canvas.convertToBlob` when the browser supports it.
- **BMP encoder** — BMP output uses a native `ImageData` encoder in `encode-bmp.ts` (no wasm).

## Canvas (browser)

Runtime probe: `canvasSupportsAvif()` in `src/features/media/format-targets.ts` tests `image/avif` encoding before offering AVIF targets.

## Matrix source of truth

Destination lists and engines are defined in `src/features/media/format-targets.ts` and consumed by `format-catalog.ts`, `run-convert.ts`, and `ffmpeg-client.ts`.
