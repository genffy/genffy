// Compares a build output directory against the URL baseline (docs/url-baseline.txt).
//
// Every baseline path must exist in the build; one missing path fails the process. Routes that are new
// (not in the baseline) are reported but allowed. Every HTML page is also checked for the site shell
// (header + stylesheet), so a page that renders without the layout still fails here instead of in production.
//
// Usage: node scripts/check-routes.mjs [distDir] [baselineFile]
//   distDir       build output to check        (default: dist)
//   baselineFile  baseline captured before the refactor (default: docs/url-baseline.txt)

import { readdir, stat } from 'node:fs/promises';
import path from 'node:path';

const distDir = process.argv[2] ?? 'dist';
const baselineFile = process.argv[3] ?? 'docs/url-baseline.txt';

const SKIP_FILES = new Set(['_headers', '_redirects']);
const SKIP_DIRS = new Set(['_astro']);

/** @returns {Promise<string[]>} */
async function collect(dir, relative = '') {
  const entries = await readdir(dir, { withFileTypes: true });
  const urls = [];
  for (const entry of entries) {
    const rel = relative ? `${relative}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      urls.push(...(await collect(path.join(dir, entry.name), rel)));
    } else {
      if (SKIP_FILES.has(entry.name) || entry.name.startsWith('.')) continue;
      urls.push(entry.name === 'index.html' ? `${rel.slice(0, -'index.html'.length)}` : rel);
    }
  }
  return urls;
}

const { readFile } = await import('node:fs/promises');
const baseline = (await readFile(baselineFile, 'utf8'))
  .split('\n')
  .filter((line) => line && !line.startsWith('#'));

const built = new Set((await collect(distDir)).map((rel) => `/${rel}`));
const missing = [];
const empty = [];
for (const url of baseline) {
  if (!built.has(url)) {
    missing.push(url);
    continue;
  }
  // a route that exists but renders to nothing is as broken as a missing one
  const file = url.endsWith('/') ? path.join(distDir, url, 'index.html') : path.join(distDir, url);
  const info = await stat(file).catch(() => null);
  if (!info || info.size === 0) empty.push(url);
}

const added = [...built].filter((url) => !baseline.includes(url)).sort();

// structural check: a rendered page without the layout is broken even though the file exists
const SHELL_EXCEPTIONS = new Set(['/zh/']); // the alias page is deliberately bare
const shellless = [];
for (const url of built) {
  if (!url.endsWith('.html') && !url.endsWith('/')) continue;
  const file = url.endsWith('/') ? path.join(distDir, url, 'index.html') : path.join(distDir, url);
  if (SHELL_EXCEPTIONS.has(url)) continue;
  let html;
  try {
    html = await readFile(file, 'utf8');
  } catch {
    continue; // already reported as missing/empty above
  }
  if (!html.includes('<header class="header"') || !/<link[^>]+rel="stylesheet"/.test(html)) shellless.push(url);
}

console.log(`baseline: ${baseline.length} URLs   built: ${built.size} URLs`);
if (added.length) {
  console.log(`new routes (not in baseline, allowed): ${added.length}`);
  for (const url of added) console.log(`  + ${url}`);
}
if (missing.length) {
  console.error(`\nMISSING ${missing.length} baseline route(s):`);
  for (const url of missing) console.error(`  - ${url}`);
}
if (empty.length) {
  console.error(`\nEMPTY ${empty.length} baseline route(s) (0 bytes):`);
  for (const url of empty) console.error(`  ! ${url}`);
}
if (shellless.length) {
  console.error(`\nNO PAGE SHELL ${shellless.length} page(s) rendered without the site layout (header / stylesheet):`);
  for (const url of shellless) console.error(`  ! ${url}`);
}
if (missing.length || empty.length || shellless.length) {
  console.error('\nFAIL: the build does not cover the URL baseline.');
  process.exit(1);
}
console.log(`OK: all ${baseline.length} baseline URLs are present and non-empty.`);
