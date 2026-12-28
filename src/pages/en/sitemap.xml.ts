// Legacy address: the previous site exposed per-language sitemaps here, so it keeps answering with the English pages.
import { renderSitemap, sitemapEntries, xmlResponse } from '../../lib/sitemap';

export async function GET() {
  const zh = await sitemapEntries('zh');
  const en = await sitemapEntries('en');
  const entries = en;
  return xmlResponse(renderSitemap(entries));
}
