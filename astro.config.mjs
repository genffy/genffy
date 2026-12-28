// genffy.com - static output, served by Cloudflare Workers Static Assets (see wrangler.json).
import { copyFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mdx from '@astrojs/mdx';
// Astro 7 renders Markdown with Sätteri by default. The posts carry raw HTML (iframes, <img>, <a target>
// and even `<range>`-style placeholders inside prose), so the site stays on the remark/rehype pipeline,
// whose CommonMark HTML pass-through matches what Hugo's `unsafe: true` renderer produced.
import { unified } from '@astrojs/markdown-remark';
import { defineConfig } from 'astro/config';

/**
 * build.format "directory" turns every page into <name>/index.html, including the English 404, but the
 * site has always served that one as the file /en/404.html (it is in docs/url-baseline.txt). After the
 * build, copy the rendered page to the file address.
 */
const en404File = {
  name: 'en-404-file',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      const out = fileURLToPath(dir);
      await mkdir(path.join(out, 'en'), { recursive: true });
      await copyFile(path.join(out, 'en', '404', 'index.html'), path.join(out, 'en', '404.html'));
    },
  },
};

export default defineConfig({
  site: 'https://genffy.com',
  outDir: './dist',
  build: {
    format: 'directory',
  },
  // Every public URL ends with "/" (as it did on Hugo); wrangler's html_handling enforces it at the edge.
  trailingSlash: 'always',
  // Keep the pre-v7 whitespace semantics: inline elements separated by a newline stay separated.
  compressHTML: true,
  integrations: [mdx(), en404File],
  markdown: {
    processor: unified({}),
    syntaxHighlight: 'shiki',
    shikiConfig: {
      // Dual themes; the active one is chosen by global.css from [data-theme].
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
      defaultColor: false,
      wrap: false,
    },
  },
});
