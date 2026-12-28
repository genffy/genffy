// Media budget check for the Projects showcase (public/media/) and the asset count Workers allows.
//
// Everything under public/ is uploaded as a Workers Static Asset, so the repo stays small only if the
// media stays small. The budgets:
//   - public/media/: each file ≤ 1.5 MB, folder total ≤ 30 MB, no raw video containers (.mov/.mkv/...).
//     A hover loop longer than ~8 s cannot fit in 1.5 MB, so long videos are kept out by the size limit;
//     anything longer belongs on Bilibili / YouTube, embedded from a post rather than a project card.
//   - whole site (public/ + dist/ when present): fewer than 20,000 files (the Workers hard limit).
//
// Usage: node scripts/check-media.mjs

import { readdir, stat } from 'node:fs/promises';
import path from 'node:path';

const MEDIA_DIR = 'public/media';
const PER_FILE_LIMIT = 1.5 * 1024 * 1024;
const MEDIA_TOTAL_LIMIT = 30 * 1024 * 1024;
const FILES_LIMIT = 20_000;
const FILES_WARN = 18_000;
const FORBIDDEN_EXT = new Set(['.mov', '.mkv', '.avi', '.flv', '.wmv', '.m4v', '.mpg', '.mpeg']);
const IGNORED_NAMES = new Set(['readme.md', '.ds_store', '.gitkeep']);

const fmt = (bytes) => `${(bytes / 1024).toFixed(0)} KB`;

/** @returns {Promise<{ files: { path: string; size: number }[]; count: number }>} */
async function walk(dir) {
  const files = [];
  let count = 0;
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return { files, count };
  }
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const sub = await walk(full);
      files.push(...sub.files);
      count += sub.count;
    } else {
      count += 1;
      if (!IGNORED_NAMES.has(entry.name.toLowerCase())) files.push({ path: full, size: (await stat(full)).size });
    }
  }
  return { files, count };
}

const problems = [];
const media = await walk(MEDIA_DIR);
let total = 0;
for (const file of media.files) {
  total += file.size;
  if (FORBIDDEN_EXT.has(path.extname(file.path).toLowerCase())) {
    problems.push(`${file.path}: raw video container not allowed - export a ≤ 1.5 MB loop or embed the full video`);
  }
  if (file.size > PER_FILE_LIMIT) {
    problems.push(`${file.path}: ${fmt(file.size)} exceeds the ${fmt(PER_FILE_LIMIT)} per-file limit`);
  }
}
if (total > MEDIA_TOTAL_LIMIT) {
  problems.push(`${MEDIA_DIR}: ${fmt(total)} in total exceeds the ${fmt(MEDIA_TOTAL_LIMIT)} folder limit`);
}

// wrangler uploads dist/ (public/ is copied into it); before a build, public/ alone is the lower bound
const publicTree = await walk('public');
const distTree = await walk('dist');
const assetCount = Math.max(publicTree.count, distTree.count);

console.log(`media: ${media.files.length} file(s), ${fmt(total)} of ${fmt(MEDIA_TOTAL_LIMIT)}`);
console.log(`assets: ${assetCount} file(s) to upload (public/ ${publicTree.count}, dist/ ${distTree.count}; limit ${FILES_LIMIT})`);
if (assetCount >= FILES_WARN) console.warn(`WARNING: approaching the Workers file limit (${assetCount} / ${FILES_LIMIT})`);
if (assetCount >= FILES_LIMIT) problems.push(`too many asset files: ${assetCount} >= ${FILES_LIMIT}`);

if (problems.length) {
  console.error('\nFAIL: media budget exceeded');
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}
console.log('OK: media budget respected.');
