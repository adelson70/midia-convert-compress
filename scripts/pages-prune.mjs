/**
 * Removes from dist/ the assets that Cloudflare Pages cannot host.
 *
 * Only one so far: the vendored @ffmpeg/core. `ffmpeg-core.wasm` is ~30 MB and
 * Pages rejects any single file over 25 MiB, so the whole deployment fails at
 * upload time rather than at build time. Dropping it is safe -- the client
 * falls back to the public CDN copy (or to PUBLIC_FFMPEG_CORE_BASE, if the
 * core is hosted somewhere without a size limit, such as R2).
 *
 * Run after `astro build`, never as part of the plain build: local dev and
 * `astro preview` should keep serving the core from this origin.
 */
import { rmSync, existsSync, statSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const dist = join(process.cwd(), 'dist');
const coreDir = join(dist, 'ffmpeg');

if (!existsSync(dist)) {
  console.error('pages-prune: dist/ missing. Run the build first.');
  process.exit(1);
}

if (!existsSync(coreDir)) {
  console.log('pages-prune: no vendored ffmpeg core in dist, nothing to do');
  process.exit(0);
}

const bytes = directorySize(coreDir);
rmSync(coreDir, { recursive: true, force: true });
console.log(
  `pages-prune: removed dist/ffmpeg (${(bytes / 1024 / 1024).toFixed(1)} MiB); ` +
    'the media engine will load from PUBLIC_FFMPEG_CORE_BASE or the CDN fallback',
);

function directorySize(dir) {
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    total += entry.isDirectory() ? directorySize(path) : statSync(path).size;
  }
  return total;
}
