// Second Markdown renderer for places that need HTML as a *string* at build time (RSS items, the
// search index, word counts for reading time). Pages themselves render through `render(entry)` from
// astro:content; this one is only for the endpoints.
//
// Syntax highlighting is off on purpose: feed readers do not need Shiki's spans and the text content
// is identical, so word counts and excerpts are unaffected.
import { createMarkdownProcessor, type MarkdownRenderer } from '@astrojs/markdown-remark';

let processor: Promise<MarkdownRenderer> | undefined;

function getProcessor(): Promise<MarkdownRenderer> {
  processor ??= createMarkdownProcessor({ syntaxHighlight: false });
  return processor;
}

export interface RenderedMarkdown {
  html: string;
  headings: { depth: number; slug: string; text: string }[];
}

/** Render a Markdown body to HTML. `fileUrl` is only used in error messages. */
export async function renderMarkdown(body: string, fileUrl?: string): Promise<RenderedMarkdown> {
  const { code, metadata } = await (await getProcessor()).render(body, { fileURL: fileUrl });
  return { html: code, headings: metadata.headings as RenderedMarkdown['headings'] };
}

const BLOCK_BREAK = /<\/(?:p|div|li|h[1-6]|blockquote|pre|tr|table|ul|ol|section|article|figure|figcaption)>/gi;

/** HTML → plain text: tags dropped, entities decoded, block ends turned into newlines. */
export function htmlToText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(BLOCK_BREAK, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** Whitespace-separated word count, the way Hugo counted words (CJK prose therefore counts low). */
export function countWords(text: string): number {
  const matches = text.trim().split(/\s+/);
  return matches.length === 1 && matches[0] === '' ? 0 : matches.length;
}

/** Reading time in minutes, same formula as before: ceil(words / 220), at least 1. */
export function readingTime(words: number): number {
  return Math.max(1, Math.ceil(words / 220));
}

/** First `words` words of a text, joined by spaces (the list-card excerpt when a post has no description). */
export function excerpt(text: string, words = 70): string {
  const parts = text.split(/\s+/).filter(Boolean);
  return parts.slice(0, words).join(' ');
}
