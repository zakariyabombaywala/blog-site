#!/usr/bin/env node
/**
 * Renders an article graphic to PNG at phone and desktop width, so the publishing agents can look
 * at it before committing. Previews go to the system temp folder, never the repository.
 *
 *   pnpm visual:preview src/assets/blog/my-post-flow.svg
 */
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, extname, join } from 'node:path';
import sharp from 'sharp';

const files = process.argv.slice(2);
if (!files.length) {
  console.error('Usage: pnpm visual:preview <file.svg> [...more files]');
  process.exit(1);
}
const out = mkdtempSync(join(tmpdir(), 'quillyst-visual-'));
for (const file of files) {
  for (const [label, width] of [
    ['phone', 340],
    ['desktop', 720],
  ]) {
    const target = join(out, `${basename(file, extname(file))}-${label}.png`);
    await sharp(file, { density: 144 }).resize({ width }).png().toFile(target);
    console.log(target);
  }
}
