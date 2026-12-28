import { LANGS } from '../../config/site';
import { getPublishedPosts } from '../../lib/content';
import { feedResponse } from '../../lib/feeds';

export async function GET() {
  return feedResponse({ lang: 'zh', title: `${LANGS.zh.ui.posts} on ${LANGS.zh.title}`, path: '/posts/', posts: await getPublishedPosts('zh') });
}
