// Taxonomy (tags / categories / series) URL normalisation and aggregation.
import type { Lang } from '../config/site';
import { filterByTerm, type Post } from './content';

export type Taxonomy = 'tags' | 'categories' | 'series';

export const TAXONOMIES: readonly Taxonomy[] = ['tags', 'categories', 'series'];

/** `git 配置` -> `git-配置`, `Developer Tools` -> `developer-tools`. */
export function slugify(term: string): string {
  return term
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\p{L}\p{N}\-_.~]/gu, '');
}

/** Display name as before: the term itself, with the first letter of each space/hyphen separated word capitalised. */
export function displayTerm(term: string): string {
  return term.replace(/(^|[\s\-_])([a-z])/g, (_, prefix: string, letter: string) => prefix + letter.toUpperCase());
}

export interface Term {
  slug: string;
  /** Human name (first-seen spelling). */
  name: string;
  posts: Post[];
}

const collator = new Intl.Collator('zh-u-co-pinyin');
const isLatin = (value: string) => /^[a-z0-9]/i.test(value);

/** Hugo's order: Latin terms alphabetically first, then CJK terms by pinyin. */
function compareTerms(a: Term, b: Term): number {
  const groupA = isLatin(a.slug) ? 0 : 1;
  const groupB = isLatin(b.slug) ? 0 : 1;
  if (groupA !== groupB) return groupA - groupB;
  return collator.compare(a.slug, b.slug);
}

/** Group posts of one language by one taxonomy, posts newest-first inside each term. */
export function collectTerms(posts: Post[], taxonomy: Taxonomy): Term[] {
  const bySlug = new Map<string, Term>();
  for (const post of posts) {
    for (const raw of post.data[taxonomy]) {
      const slug = slugify(raw);
      if (!slug) continue;
      const existing = bySlug.get(slug);
      if (existing) {
        if (!existing.posts.includes(post)) existing.posts.push(post);
      } else {
        bySlug.set(slug, { slug, name: displayTerm(raw.trim()), posts: [post] });
      }
    }
  }
  return [...bySlug.values()].sort(compareTerms);
}

/** Base path of a taxonomy in a language: `/tags/`, `/en/series/`, ... */
export function taxonomyBase(lang: Lang, taxonomy: Taxonomy): string {
  return `${lang === 'en' ? '/en' : ''}/${taxonomy}/`;
}

export function termPath(lang: Lang, taxonomy: Taxonomy, term: Pick<Term, 'slug'>): string {
  return `${taxonomyBase(lang, taxonomy)}${encodeURIComponent(term.slug)}/`;
}

/** Posts carrying `slug` (any spelling that normalises to it) in `taxonomy`. */
export function postsForTerm(posts: Post[], taxonomy: Taxonomy, slug: string): Post[] {
  return posts.filter((post) => post.data[taxonomy].some((value) => slugify(value) === slug));
}

export { filterByTerm };
