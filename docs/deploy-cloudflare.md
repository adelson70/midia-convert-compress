# Deploying to Cloudflare Pages

The site is fully static: `astro build` emits HTML, hashed assets and a sitemap,
and every tool runs in the browser. Pages serves it as-is, with no Functions,
no bindings and no runtime environment.

## Build settings

| Setting               | Value                     |
| --------------------- | ------------------------- |
| Build command         | `pnpm build:pages`        |
| Build output          | `dist`                    |
| Root directory        | `/`                       |
| Build system version  | 3 (latest)                |

`dist` is also declared in `wrangler.toml` (`pages_build_output_dir`), which
takes precedence over the dashboard field.

Use `pnpm build:pages`, not `pnpm build` — see [The 25 MiB
limit](#the-25-mib-limit) below.

Node comes from `.node-version` (22.22.2). pnpm comes from the `packageManager`
field on build system version 3; on older images set `PNPM_VERSION=11.15.1`.

## Environment variables

Set these as **build-time** variables in the dashboard (Settings → Environment
variables), for Production and Preview. They are inlined by Astro at build time;
`wrangler.toml` is not involved.

| Variable                  | Required | Purpose                                              |
| ------------------------- | -------- | ---------------------------------------------------- |
| `PUBLIC_FFMPEG_CORE_BASE` | yes      | Origin of `ffmpeg-core.js` / `.wasm`                  |
| `PUBLIC_ADSENSE_CLIENT`   | no       | AdSense publisher ID; ads are off when unset          |
| `PUBLIC_GSC_VERIFICATION` | no       | Search Console meta tag                               |

Recommended value:

```
PUBLIC_FFMPEG_CORE_BASE=https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/esm
```

If `NODE_ENV=production` is set in the build environment, pnpm skips
devDependencies. The build tolerates that — everything it needs, including the
Inter font package, is a regular dependency — but `astro check` and the tests
will not run there.

## The 25 MiB limit

`@ffmpeg/core`'s `ffmpeg-core.wasm` is about 30 MB. Pages rejects any single
file over 25 MiB, and it does so during upload, after a green build.

`postinstall` copies the core into `public/ffmpeg/<version>/` so local dev and
`astro preview` serve it from the same origin. `pnpm build:pages` builds
normally, then deletes `dist/ffmpeg` (`scripts/pages-prune.mjs`) and verifies the
output against every Pages limit (`scripts/check-pages-limits.mjs`). At runtime
the client loads the core from `PUBLIC_FFMPEG_CORE_BASE`; with that unset it
probes this origin, gets a 404, and falls back to jsDelivr — correct, but it
costs a wasted request and logs a 404, so set the variable.

Files still never leave the device. Only the engine is downloaded.

To keep the engine first-party, upload `ffmpeg-core.js` and `ffmpeg-core.wasm`
to R2 (no per-object size limit), serve them from a public bucket domain with
`Access-Control-Allow-Origin` set, and point `PUBLIC_FFMPEG_CORE_BASE` there.

## Headers

`public/_headers` ships security headers and immutable caching for `/_astro/*`,
`/fonts/*` and `/og/*`. HTML keeps the Pages default (`max-age=0,
must-revalidate` plus ETag) so a deploy is live immediately.

`Cross-Origin-Embedder-Policy` is deliberately not set. It would enable
`SharedArrayBuffer`, which only the multithreaded ffmpeg core needs — this app
uses the single-threaded one — and it would block the CDN core and the AdSense
frames.

There is no `Content-Security-Policy`. A starting point is commented at the
bottom of `public/_headers`; validate it in a preview deployment first, because
ffmpeg.wasm needs `blob:` workers and scripts.

## Custom domain

Canonical origin is `https://midiatools.abjr.dev`
(`src/features/seo/canonical-site.mjs`). It is baked into canonical tags, the
sitemap, `robots.txt` and the RSS feed, so it must match the custom domain
attached to the project.

Pages derives its canonical URL form from the file layout: `about/index.html`
is served at `/about/` and `/about` is 308'd to it, while `about.html` is served
at `/about` and the slashed form is 308'd away. Canonical tags and internal
links here are written without the slash, so `astro.config.mjs` sets
`trailingSlash: 'never'` with `build.format: 'file'` to produce the second
layout. Changing either would make every indexed URL a redirect.

Once the domain is attached, uncomment the rule in `public/_redirects` to
301 the `*.pages.dev` production URL to the canonical host, so it is not indexed
as a duplicate.

## Deploying from the CLI

```bash
pnpm dlx wrangler login      # once
pnpm pages:deploy            # build:pages + wrangler pages deploy
```

Local variables come from `.env`, not from the dashboard, so a CLI deploy needs
`PUBLIC_FFMPEG_CORE_BASE` set there too.

`pnpm pages:preview` runs the built output through `wrangler pages dev`, which
applies `_headers` and `_redirects` — `astro preview` does not.

## Checklist for a first deploy

1. Create the Pages project and point it at the repository.
2. Build command `pnpm build:pages`, output `dist`, build system version 3.
3. Add `PUBLIC_FFMPEG_CORE_BASE` for Production and Preview.
4. Attach `midiatools.abjr.dev` and wait for the certificate.
5. Uncomment the `pages.dev` redirect in `public/_redirects` and redeploy.
6. Load a video tool and confirm the engine loads and a conversion completes.
