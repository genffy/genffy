// Standard single-file sitemap for the whole site (the deploy smoke check expects /sitemap.xml to be 200).
import { renderSitemap, sitemapEntries, xmlResponse } from '../lib/sitemap';

export async function GET() {
  const zh = await sitemapEntries('zh');
  const en = await sitemapEntries('en');
  const entries = [...zh, ...en];
  return xmlResponse(renderSitemap(entries));
}
