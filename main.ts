// Entry program for make.fun "Sum up 25 November's world news in one image" (news-image-20261125).
// Node 22 standard library only: deterministically validates and copies entry.png to the output directory.

import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const MAX_BYTES = 1_048_576;
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function resolveOutputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
}

function validateEntryImage(sourceUrl: URL): void {
  const stats = statSync(sourceUrl);
  if (stats.size === 0 || stats.size > MAX_BYTES) {
    throw new Error(`Invalid entry.png size: ${stats.size} bytes`);
  }

  const header = readFileSync(sourceUrl).subarray(0, 8);
  if (!header.equals(PNG_MAGIC)) {
    throw new Error('entry.png does not begin with a valid PNG signature');
  }
}

function main(): void {
  const sourceUrl = new URL('./entry.png', import.meta.url);
  validateEntryImage(sourceUrl);

  const outDir = resolveOutputDir();
  mkdirSync(outDir, { recursive: true });
  const targetPath = join(outDir, 'entry.png');
  copyFileSync(sourceUrl, targetPath);
}

main();
