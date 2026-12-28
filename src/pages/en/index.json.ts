// Search index for the same-origin search page: only published posts, never drafts or utility pages.
// `content` is capped at 2000 characters so the index does not duplicate the whole site as plain text.
import { LANGS, absUrl } from '../../config/site';
import { getPostText, getPublishedPosts, postPath } from '../../lib/content';

export async function GET() {
  const posts = await getPublishedPosts('en');
  const items = await Promise.all(
    posts.map(async (post) => {
      const text = await getPostText(post);
      return {
        title: post.data.title,
        permalink: absUrl(postPath('en', post)),
        date: LANGS.en.ui.formatDate(post.data.date),
        summary: post.data.description || text.summary,
        content: Array.from(text.text).slice(0, 2000).join(''),
      };
    }),
  );
  return new Response(JSON.stringify(items), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
