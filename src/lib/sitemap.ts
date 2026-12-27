// The URL set behind /sitemap.xml: every canonical page of both languages (feeds, JSON, the /zh/ alias
// and 404s are deliberately absent). Pagination beyond page 1 is included only when it exists.
import { SITE, type Lang } from '../config/site';
import { getPublishedPosts, paginationLinks, postPath, type Post } from './content';
import { TAXONOMIES, collectTerms, taxonomyBase, termPath } from './taxonomy';

export interface SitemapEntry {
  /** Site-relative, with leading and trailing slash. */
  path: string;
  lastmod?: Date;
}

const newest = (posts: Post[]) => posts[0]?.data.date;

export async function sitemapEntries(lang: Lang): Promise<SitemapEntry[]> {
  const posts = await getPublishedPosts(lang);
  const prefix = lang === 'en' ? '/en' : '';
  const entries: SitemapEntry[] = [{ path: `${prefix}/`, lastmod: newest(posts) }];

  const listBase = `${prefix}/posts/`;
  entries.push({ path: listBase, lastmod: newest(posts) });
  for (const link of paginationLinks(listBase, 1, Math.ceil(posts.length / SITE.postsPerPage))) {
    if (link.page > 1) entries.push({ path: link.path, lastmod: posts[(link.page - 1) * SITE.postsPerPage]?.data.date });
  }
  for (const post of posts) entries.push({ path: postPath(lang, post), lastmod: post.data.lastmod ?? post.data.date });

  entries.push({ path: `${prefix}/archives/`, lastmod: newest(posts) });
  entries.push({ path: `${prefix}/projects/` });
  entries.push({ path: `${prefix}/search/` });
  entries.push({ path: `${prefix}/snippet/` });
  entries.push({ path: `${prefix}/about/` });

  for (const taxonomy of TAXONOMIES) {
    const terms = collectTerms(posts, taxonomy);
    entries.push({ path: taxonomyBase(lang, taxonomy), lastmod: newest(posts) });
    for (const term of terms) {
      const base = termPath(lang, taxonomy, term);
      entries.push({ path: base, lastmod: newest(term.posts) });
      for (const link of paginationLinks(base, 1, Math.ceil(term.posts.length / SITE.postsPerPage))) {
        if (link.page > 1) entries.push({ path: link.path });
      }
    }
  }
  return entries;
}

export function renderSitemap(entries: SitemapEntry[]): string {
  const urls = entries
    .map(({ path, lastmod }) => {
      const loc = new URL(encodeURI(path), SITE.url + '/').href;
      return `  <url><loc>${loc}</loc>${lastmod ? `<lastmod>${lastmod.toISOString()}</lastmod>` : ''}</url>`;
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function xmlResponse(body: string): Response {
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
