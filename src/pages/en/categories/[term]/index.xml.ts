import { LANGS } from '../../../../config/site';
import { feedResponse } from '../../../../lib/feeds';
import { getPublishedPosts, type Post } from '../../../../lib/content';
import { collectTerms, termPath, type Taxonomy } from '../../../../lib/taxonomy';

const taxonomy: Taxonomy = 'categories';
const lang = 'en' as const;

export async function getStaticPaths() {
  const posts = await getPublishedPosts(lang);
  return collectTerms(posts, taxonomy).map((term) => ({ params: { term: term.slug }, props: { slug: term.slug, name: term.name, posts: term.posts } }));
}

// Feed of a single term (/tags/git/index.xml, /series/web-develop/index.xml, ...).
export async function GET({ props }: { props: { slug: string; name: string; posts: Post[] } }) {
  return feedResponse({ lang, title: `${props.name} on ${LANGS[lang].title}`, path: termPath(lang, taxonomy, { slug: props.slug }), posts: props.posts });
}
