# MidiaTools

Free browser-based tools to convert and compress images (and more on the roadmap). Files never leave your device.

## Develop

```bash
pnpm install
pnpm dev
```

## Verify

```bash
pnpm verify
```

Requires Node ≥ 22. Canonical site: `https://midiatools.abjr.dev` (see `src/features/seo/canonical-site.mjs`).

## Deploy

Cloudflare Pages, build command `pnpm build:pages`, output `dist`. Use that
command rather than `pnpm build`: it drops the vendored ffmpeg core, which
exceeds the 25 MiB per-file limit, and checks the output against every Pages
limit. Full setup in [docs/deploy-cloudflare.md](docs/deploy-cloudflare.md).

## Optional env

- `PUBLIC_ADSENSE_CLIENT` — Google AdSense publisher ID
- `PUBLIC_GSC_VERIFICATION` — Search Console meta verification
- `PUBLIC_FFMPEG_CORE_BASE` — origin serving `ffmpeg-core.js`/`.wasm`; defaults
  to this origin with a jsDelivr fallback
