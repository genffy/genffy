// RSS builders. Every feed is built from published posts only; an item's <description> is the
// frontmatter description or, when that is empty, an excerpt of the rendered body - never blank, so
// feed-reader ownership checks that look for a sentence in a post (Follow's feedId) keep matching.
import rss, { type RSSFeedItem } from '@astrojs/rss';
import { LANGS, SITE, type Lang } from '../config/site';
import { getPostText, postPath, type Post } from './content';

export interface FeedOptions {
  lang: Lang;
  /** Channel title; `undefined` uses the site title (home feeds). */
  title?: string;
  path: string;
  posts: Post[];
}

export async function feedResponse({ lang, title, path, posts }: FeedOptions): Promise<Response> {
  const site = LANGS[lang];
  const items: RSSFeedItem[] = await Promise.all(
    posts.map(async (post) => {
      const text = await getPostText(post);
      return {
        title: post.data.title,
        description: post.data.description || text.summary,
        pubDate: post.data.date,
        link: postPath(lang, post),
        categories: [...post.data.categories, ...post.data.tags],
        content: text.html,
      };
    }),
  );
  const channelTitle = title ?? site.title;
  return rss({
    title: channelTitle,
    description: title ? `Recent content on ${channelTitle}` : site.description,
    site: new URL(path, SITE.url + '/').href,
    items,
    trailingSlash: true,
    customData: `<language>${lang}</language><copyright>${SITE.copyrightYear} ${site.ui.copyright}</copyright><lastBuildDate>${new Date(posts[0]?.data.date ?? Date.now()).toUTCString()}</lastBuildDate>`,
  });
}
