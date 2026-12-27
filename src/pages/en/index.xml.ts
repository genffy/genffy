import { LANGS } from '../../config/site';
import { getPublishedPosts } from '../../lib/content';
import { feedResponse } from '../../lib/feeds';

export async function GET() {
  return feedResponse({ lang: 'en', title: undefined, path: '/en/', posts: await getPublishedPosts('en') });
}
