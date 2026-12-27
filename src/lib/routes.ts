// getStaticPaths builders shared by the zh and en route files, so both languages stay in lockstep.
import type { Lang } from '../config/site';
import { SITE } from '../config/site';
import { getPostText, getPublishedPosts, paginate, type Post, type PostText } from './content';
import { collectTerms, type Taxonomy } from './taxonomy';

const toIso = (date: Date) => date.toISOString();

/** `/posts/[...slug]/` and `/en/posts/[...slug]/`: nested (`202504/x`) and flat ids alike. */
export async function postPaths(lang: Lang) {
  const posts = await getPublishedPosts(lang);
  const other: Lang = lang === 'zh' ? 'en' : 'zh';
  const otherPosts = await getPublishedPosts(other);
  return posts.map((post) => ({
    params: { slug: post.id },
    props: { post, translations: otherPosts.filter((candidate) => candidate.id === post.id) },
  }));
}

export async function postsPagePaths(lang: Lang) {
  const posts = await getPublishedPosts(lang);
  const total = Math.max(1, Math.ceil(posts.length / SITE.postsPerPage));
  return Array.from({ length: total }, (_, index) => {
    const page = index + 1;
    return {
      params: { page: String(page) },
      props: { page, total, items: paginate(posts, page, SITE.postsPerPage).items },
    };
  });
}

export async function termPaths(lang: Lang, taxonomy: Taxonomy) {
  const posts = await getPublishedPosts(lang);
  return collectTerms(posts, taxonomy).map((term) => ({ params: { term: term.slug }, props: { term } }));
}

export async function termPagePaths(lang: Lang, taxonomy: Taxonomy) {
  const posts = await getPublishedPosts(lang);
  return collectTerms(posts, taxonomy).flatMap((term) => {
    const total = Math.max(1, Math.ceil(term.posts.length / SITE.postsPerPage));
    return Array.from({ length: total }, (_, index) => {
      const page = index + 1;
      return {
        params: { term: term.slug, page: String(page) },
        props: { term, page, total, items: paginate(term.posts, page, SITE.postsPerPage).items },
      };
    });
  });
}

/** Rendered-text facts (summary, reading time) for the cards of one page. */
export async function textsFor(posts: Post[]): Promise<{ post: Post; text: PostText }[]> {
  return Promise.all(posts.map(async (post) => ({ post, text: await getPostText(post) })));
}

/** JSON-LD for a post page (BlogPosting), plus its breadcrumb. */
export function postJsonLd(lang: Lang, post: Post, text: PostText, href: string, sectionTitle: string) {
  const url = new URL(href, SITE.url + '/').href;
  const image = post.data.cover ? new URL(post.data.cover.image, SITE.url + '/').href : new URL(SITE.ogImage, SITE.url + '/').href;
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: sectionTitle, item: new URL(lang === 'zh' ? '/posts/' : '/en/posts/', SITE.url + '/').href },
        { '@type': 'ListItem', position: 2, name: post.data.title, item: url },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: post.data.title,
      name: post.data.title,
      description: post.data.description || text.summary,
      keywords: post.data.tags,
      articleBody: text.text,
      wordCount: text.words,
      inLanguage: lang,
      image,
      datePublished: toIso(post.data.date),
      dateModified: toIso(post.data.lastmod ?? post.data.date),
      author: { '@type': 'Person', name: post.data.author },
      mainEntityOfPage: { '@type': 'WebPage', '@id': url },
      publisher: { '@type': 'Organization', name: '进击的页面仔', logo: { '@type': 'ImageObject', url: new URL(SITE.favicons.ico, SITE.url + '/').href } },
    },
  ];
}
