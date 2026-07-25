/**
 * Fails the build on anything Cloudflare Pages would reject at upload time.
 *
 * Pages validates the deployment after the build has already succeeded and the
 * upload has started, so without this gate a 30 MB file looks like a green
 * build followed by a mystery deploy failure. Every limit below is a hard
 * platform limit, not a preference.
 */
import { readdir, readFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const DIST = 'dist';
const MAX_FILE_BYTES = 25 * 1024 * 1024;
const MAX_FILES = 20_000;
const MAX_HEADER_RULES = 100;
const MAX_REDIRECT_RULES = 2100;
const MAX_DYNAMIC_REDIRECT_RULES = 100;

const mb = (bytes) => `${(bytes / 1024 / 1024).toFixed(1)} MiB`;
const failures = [];

if (!existsSync(DIST)) {
  console.error(`check-pages-limits: ${DIST}/ missing. Run the build first.`);
  process.exit(1);
}

const files = await walk(DIST);
const sized = await Promise.all(
  files.map(async (path) => ({ path, bytes: (await stat(path)).size })),
);
sized.sort((a, b) => b.bytes - a.bytes);

const oversized = sized.filter((file) => file.bytes > MAX_FILE_BYTES);
for (const file of oversized) {
  failures.push(
    `${relative(DIST, file.path)} is ${mb(file.bytes)}, over the ${mb(MAX_FILE_BYTES)} per-file limit`,
  );
}

// `_headers`, `_redirects` and `_routes.json` are configuration, not assets,
// and are not counted against the file limit by Pages.
const assetCount = files.filter((path) => !isConfigFile(path)).length;
if (assetCount > MAX_FILES) {
  failures.push(`${assetCount} files, over the ${MAX_FILES} per-deployment limit`);
}

await checkHeaders();
await checkRedirects();

const total = sized.reduce((sum, file) => sum + file.bytes, 0);
console.log(`\nCloudflare Pages limits\n`);
console.log(`  ${assetCount} assets, ${mb(total)} total`);
console.log(`  largest: ${sized.slice(0, 3).map((f) => `${relative(DIST, f.path)} ${mb(f.bytes)}`).join(', ')}`);

if (failures.length === 0) {
  console.log(`\n  ok — deployable\n`);
  process.exit(0);
}

console.error(`\n  FAIL\n`);
for (const failure of failures) console.error(`  - ${failure}`);
if (oversized.length > 0) {
  console.error(
    `\n  Large vendored assets belong outside the deployment. The ffmpeg core is\n` +
      `  handled by scripts/pages-prune.mjs; run \`pnpm build:pages\` instead of\n` +
      `  \`pnpm build\` when deploying.`,
  );
}
console.error('');
process.exit(1);

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((entry) => {
      const path = join(dir, entry.name);
      return entry.isDirectory() ? walk(path) : [path];
    }),
  );
  return nested.flat();
}

function isConfigFile(path) {
  const name = relative(DIST, path);
  return name === '_headers' || name === '_redirects' || name === '_routes.json';
}

/** Rule lines only: a rule is a path line, its indented headers belong to it. */
async function checkHeaders() {
  const lines = await ruleLines('_headers');
  if (lines === null) return;
  const rules = lines.filter((line) => !/^\s/.test(line));
  if (rules.length > MAX_HEADER_RULES) {
    failures.push(`_headers has ${rules.length} rules, over the ${MAX_HEADER_RULES} limit`);
  }
}

async function checkRedirects() {
  const rules = await ruleLines('_redirects');
  if (rules === null) return;
  if (rules.length > MAX_REDIRECT_RULES) {
    failures.push(`_redirects has ${rules.length} rules, over the ${MAX_REDIRECT_RULES} limit`);
  }
  const dynamic = rules.filter((rule) => rule.includes('*') || /\s:[a-zA-Z]/.test(rule));
  if (dynamic.length > MAX_DYNAMIC_REDIRECT_RULES) {
    failures.push(
      `_redirects has ${dynamic.length} splat/placeholder rules, over the ${MAX_DYNAMIC_REDIRECT_RULES} limit`,
    );
  }
}

async function ruleLines(name) {
  const path = join(DIST, name);
  if (!existsSync(path)) {
    console.warn(`check-pages-limits: no ${name} in ${DIST}/`);
    return null;
  }
  const source = await readFile(path, 'utf8');
  return source
    .split('\n')
    .filter((line) => line.trim() !== '' && !line.trim().startsWith('#'));
}
