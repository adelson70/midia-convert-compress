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

Cloudflare **Workers** (static `dist/` assets), same flow as qrcodehub:

- **Build:** `pnpm build:pages`
- **Deploy:** `pnpm exec wrangler deploy` (or `pnpm pages:deploy` for both)

Use `build:pages` rather than `pnpm build` so the vendored ffmpeg core is pruned
before upload. Details in [docs/deploy-cloudflare.md](docs/deploy-cloudflare.md).

## Optional env

- `PUBLIC_ADSENSE_CLIENT` — Google AdSense publisher ID
- `PUBLIC_GSC_VERIFICATION` — Search Console meta verification
- `PUBLIC_FFMPEG_CORE_BASE` — origin serving `ffmpeg-core.js`/`.wasm`; defaults
  to this origin with a jsDelivr fallback
