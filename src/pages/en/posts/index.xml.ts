import { LANGS } from '../../../config/site';
import { getPublishedPosts } from '../../../lib/content';
import { feedResponse } from '../../../lib/feeds';

export async function GET() {
  return feedResponse({ lang: 'en', title: `${LANGS.en.ui.posts} on ${LANGS.en.title}`, path: '/en/posts/', posts: await getPublishedPosts('en') });
}
