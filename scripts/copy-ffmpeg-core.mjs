import { copyFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const CORE_VERSION = '0.12.10';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = join(root, 'node_modules/@ffmpeg/core/dist/esm');
const destDir = join(root, 'public/ffmpeg', CORE_VERSION);

const files = ['ffmpeg-core.js', 'ffmpeg-core.wasm'];

if (!existsSync(srcDir)) {
  console.warn('copy-ffmpeg-core: @ffmpeg/core not found, skip');
  process.exit(0);
}

mkdirSync(destDir, { recursive: true });
for (const name of files) {
  const src = join(srcDir, name);
  if (!existsSync(src)) {
    console.warn(`copy-ffmpeg-core: missing ${name}, skip`);
    process.exit(0);
  }
  copyFileSync(src, join(destDir, name));
}
console.log(`copy-ffmpeg-core: copied to public/ffmpeg/${CORE_VERSION}`);
