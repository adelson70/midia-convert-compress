import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const svg = join(root, 'public', 'favicon.svg');
const ico = join(root, 'public', 'favicon.ico');
const apple = join(root, 'public', 'apple-touch-icon.png');

if (!existsSync(svg)) {
  console.error('Missing public/favicon.svg');
  process.exit(1);
}

const magick = existsSync('/usr/bin/magick') ? 'magick' : 'convert';

try {
  execFileSync(magick, [svg, '-resize', '180x180', apple], { stdio: 'inherit' });
  execFileSync(
    magick,
    [svg, '-background', 'none', '-define', 'icon:auto-resize=32,16', ico],
    { stdio: 'inherit' },
  );
  console.log('Generated favicon.ico and apple-touch-icon.png');
} catch (err) {
  console.warn('ImageMagick not available — only favicon.svg will be used.', err.message);
  process.exit(0);
}
