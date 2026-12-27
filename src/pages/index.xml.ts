import { LANGS } from '../config/site';
import { getPublishedPosts } from '../lib/content';
import { feedResponse } from '../lib/feeds';

export async function GET() {
  return feedResponse({ lang: 'zh', title: undefined, path: '/', posts: await getPublishedPosts('zh') });
}
