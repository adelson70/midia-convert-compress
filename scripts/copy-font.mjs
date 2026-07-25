import { copyFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const destDir = join(root, 'public/fonts');
mkdirSync(destDir, { recursive: true });

const copies = [
  {
    src: join(
      root,
      'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
    ),
    dest: join(destDir, 'inter-latin-wght.woff2'),
    label: 'Inter',
  },
  {
    src: join(
      root,
      'node_modules/@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2',
    ),
    dest: join(destDir, 'outfit-latin-wght.woff2'),
    label: 'Outfit',
  },
  {
    src: join(
      root,
      'node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2',
    ),
    dest: join(destDir, 'jetbrains-mono-latin-wght.woff2'),
    label: 'JetBrains Mono',
  },
];

let ok = 0;
for (const { src, dest, label } of copies) {
  if (!existsSync(src)) {
    console.warn(`copy-font: ${label} woff2 not found, skip`);
    continue;
  }
  copyFileSync(src, dest);
  ok += 1;
  console.log(`copy-font: copied ${label} to public/fonts`);
}

if (ok === 0) process.exit(0);
