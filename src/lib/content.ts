// Post queries: published-only filtering, ordering, neighbours, per-post derived data.
import { getCollection, getEntry, type CollectionEntry, type CollectionKey } from 'astro:content';
import type { Lang } from '../config/site';
import { countWords, excerpt, htmlToText, readingTime, renderMarkdown } from './markdown';

export type Post = CollectionEntry<'postsZh' | 'postsEn'>;
export type Page = CollectionEntry<'pagesZh' | 'pagesEn'>;

const POST_COLLECTIONS: Record<Lang, CollectionKey> = { zh: 'postsZh', en: 'postsEn' };
const PAGE_COLLECTIONS: Record<Lang, CollectionKey> = { zh: 'pagesZh', en: 'pagesEn' };

/** Hugo's buildDrafts/buildFuture/buildExpired: false - drafts and future posts never leave the source tree. */
function isPublished(entry: Post | Page): boolean {
  return entry.data.draft === false && entry.data.date !== undefined && entry.data.date.valueOf() <= Date.now();
}

/** All published posts of a language, newest first. */
export async function getPublishedPosts(lang: Lang): Promise<Post[]> {
  const entries = (await getCollection(POST_COLLECTIONS[lang], isPublished)) as Post[];
  return entries.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export async function getPage(lang: Lang, id: string): Promise<Page | undefined> {
  const entry = await getEntry(PAGE_COLLECTIONS[lang], id);
  return entry && isPublished(entry) ? (entry as Page) : undefined;
}

/** The public path of a post: `/posts/<id>/` (or `/en/posts/<id>/`), nested ids included. */
export function postPath(lang: Lang, post: Pick<Post, 'id'>): string {
  return `${lang === 'en' ? '/en' : ''}/posts/${post.id}/`;
}

export interface PostText {
  /** Plain text of the rendered body. */
  text: string;
  words: number;
  minutes: number;
  /** Description from the frontmatter, or the first 70 words when it is empty. */
  summary: string;
  html: string;
}

const textCache = new Map<string, Promise<PostText>>();

/** The part of a collection entry the text helpers need (posts and pages alike). */
export type TextSource = Pick<Post, 'collection' | 'id' | 'body' | 'filePath'> & { data: { description: string } };

/** Rendered-body facts for a post (cached per build). Never leaves the description empty, so RSS stays valid. */
export function getPostText(post: TextSource): Promise<PostText> {
  const key = `${post.collection}/${post.id}`;
  let promise = textCache.get(key);
  if (!promise) {
    promise = (async () => {
      const { html } = await renderMarkdown(post.body ?? '', post.filePath);
      const text = htmlToText(html);
      const words = countWords(text);
      return {
        text,
        words,
        minutes: readingTime(words),
        summary: post.data.description || excerpt(text),
        html,
      };
    })();
    textCache.set(key, promise);
  }
  return promise;
}

export interface PostNeighbours {
  prev?: Post;
  next?: Post;
}

/**
 * PaperMod's order: "prev" is the newer post, "next" the older one (a reader moving down the list).
 * `posts` must be newest-first.
 */
export function neighbours(posts: Post[], current: Post): PostNeighbours {
  const index = posts.findIndex((post) => post.id === current.id);
  if (index === -1) return {};
  return { prev: posts[index - 1], next: posts[index + 1] };
}

/** Posts of the same language that share every one of `values` (tags, categories or series). */
export function filterByTerm(posts: Post[], field: 'tags' | 'categories' | 'series', term: string): Post[] {
  return posts.filter((post) => post.data[field].some((value) => value.trim().toLowerCase() === term));
}

export function paginate<T>(items: T[], page: number, perPage: number): { items: T[]; total: number } {
  const total = Math.max(1, Math.ceil(items.length / perPage));
  return { items: items.slice((page - 1) * perPage, page * perPage), total };
}

export interface PaginationLink {
  page: number;
  path: string;
  current: boolean;
}

/** `/page/1/` up to `/page/<total>/` for a list rooted at `basePath` (which ends with a slash). */
export function paginationLinks(basePath: string, current: number, total: number): PaginationLink[] {
  return Array.from({ length: total }, (_, index) => {
    const page = index + 1;
    return { page, path: `${basePath}page/${page}/`, current: page === current };
  });
}

export interface TocNode {
  slug: string;
  text: string;
  children: TocNode[];
}

/** Nest headings (any depth) into a tree for the table of contents. */
export function buildToc(headings: { depth: number; slug: string; text: string }[]): TocNode[] {
  const root: TocNode[] = [];
  const stack: TocNode[] = [];
  for (const heading of headings) {
    while (stack.length && stack[stack.length - 1].depth >= heading.depth) stack.pop();
    const node: TocNode & { depth: number } = { depth: heading.depth, slug: heading.slug, text: heading.text, children: [] };
    (stack.length ? stack[stack.length - 1].children : root).push(node);
    stack.push(node);
  }
  // depth is internal; strip it from the public shape
  const clean = (nodes: TocNode[]): TocNode[] => nodes.map(({ slug, text, children }) => ({ slug, text, children: clean(children) }));
  return clean(root);
}
