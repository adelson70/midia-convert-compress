# Deploying to Cloudflare Workers (static assets)

The site is fully static: `astro build` emits HTML, hashed assets and a sitemap,
and every tool runs in the browser. Wrangler uploads `dist/` as Worker **assets**
(same approach as qrcodehub), with no Worker script, Functions, or bindings.

## Cloudflare dashboard (Git → Worker)

| Setting              | Value                      |
| -------------------- | -------------------------- |
| Build command        | `pnpm build:pages`         |
| Deploy command       | `pnpm exec wrangler deploy` or `npx wrangler deploy` |
| Root directory       | `/`                        |
| Build system version | 3 (latest)                 |

There is no separate “output directory” field: `wrangler.toml` points at `./dist`
via `[assets]`.

Use `pnpm build:pages`, not `pnpm build` — see [The 25 MiB limit](#the-25-mib-limit).

Node comes from `.node-version` (22.22.2). pnpm comes from the `packageManager`
field on build system version 3; on older images set `PNPM_VERSION=11.15.1`.

`wrangler.toml` `name` must match the Worker name in the dashboard (default in
repo: `midiatools`).

## Environment variables

Set these as **build-time** variables in the dashboard (Production and Preview).
They are inlined by Astro at build time; `wrangler.toml` is not involved.

| Variable                  | Required | Purpose                                      |
| ------------------------- | -------- | -------------------------------------------- |
| `PUBLIC_FFMPEG_CORE_BASE` | yes      | Origin of `ffmpeg-core.js` / `.wasm`         |
| `PUBLIC_ADSENSE_CLIENT`   | no       | AdSense publisher ID; ads off when unset     |
| `PUBLIC_GSC_VERIFICATION` | no       | Search Console meta tag                      |

Recommended value:

```
PUBLIC_FFMPEG_CORE_BASE=https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/esm
```

If `NODE_ENV=production` is set in the build environment, pnpm skips
devDependencies. The build tolerates that for deploy, but `astro check` and tests
will not run there.

## The 25 MiB limit

`@ffmpeg/core`'s `ffmpeg-core.wasm` is about 30 MB. Cloudflare rejects any single
uploaded asset over 25 MiB.

`postinstall` copies the core into `public/ffmpeg/<version>/` for local dev.
`pnpm build:pages` builds, then deletes `dist/ffmpeg` (`scripts/pages-prune.mjs`)
and verifies the output (`scripts/check-pages-limits.mjs`). At runtime the client
loads the core from `PUBLIC_FFMPEG_CORE_BASE`.

## Headers and redirects

`public/_headers` and `public/_redirects` are copied into `dist/` and applied when
served through Wrangler. `pnpm pages:preview` runs `wrangler dev` on the built
`dist/` — `astro preview` does not apply them.

## Custom domain

Canonical origin is `https://midiatools.abjr.dev`
(`src/features/seo/canonical-site.mjs`). Attach that domain to the Worker in the
dashboard.

`astro.config.mjs` uses `trailingSlash: 'never'` and `build.format: 'file'` so
URLs match canonical tags without extra slashes.

After the custom domain is live, add a redirect from the default `*.workers.dev`
URL to the canonical host in `public/_redirects` if you want to avoid duplicate
indexing.

## Deploying from the CLI

```bash
pnpm dlx wrangler login   # once
pnpm pages:deploy         # build:pages + wrangler deploy
# or
pnpm build:pages && pnpm deploy
```

Local builds need `PUBLIC_FFMPEG_CORE_BASE` in `.env` when you care about ffmpeg
loading without a 404 probe.

## Checklist

1. Create the Worker project and connect the repository.
2. Build `pnpm build:pages`, deploy `pnpm exec wrangler deploy`.
3. Set `PUBLIC_FFMPEG_CORE_BASE` for Production and Preview builds.
4. Attach `midiatools.abjr.dev` and wait for the certificate.
5. Smoke-test a video/audio tool (engine loads from the CDN URL).
