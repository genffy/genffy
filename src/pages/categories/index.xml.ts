import { LANGS } from '../../config/site';
import { getPublishedPosts } from '../../lib/content';
import { feedResponse } from '../../lib/feeds';
import { collectTerms, taxonomyBase, type Taxonomy } from '../../lib/taxonomy';

const taxonomy: Taxonomy = 'categories';

// Feed of a whole taxonomy landing page (/tags/index.xml, /categories/index.xml, /series/index.xml).
export async function GET() {
  const posts = await getPublishedPosts('zh');
  const seen = new Set<string>();
  // every post that carries at least one term of this taxonomy, newest first, once
  const unique = collectTerms(posts, taxonomy)
    .flatMap((term) => term.posts)
    .filter((post) => !seen.has(post.id) && seen.add(post.id))
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
  return feedResponse({ lang: 'zh', title: `${LANGS.zh.taxonomyTitles[taxonomy]} on ${LANGS.zh.title}`, path: taxonomyBase('zh', taxonomy), posts: unique });
}
