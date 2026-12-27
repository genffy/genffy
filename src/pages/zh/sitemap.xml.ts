// Legacy address: the previous site exposed per-language sitemaps here, so it keeps answering with the Chinese pages.
import { renderSitemap, sitemapEntries, xmlResponse } from '../../lib/sitemap';

export async function GET() {
  const zh = await sitemapEntries('zh');
  const en = await sitemapEntries('en');
  const entries = zh;
  return xmlResponse(renderSitemap(entries));
}
