// Same content as the Hugo-generated robots.txt (enableRobotsTXT).
export async function GET() {
  const body = 'User-agent: *\nDisallow:\nSitemap: https://genffy.com/sitemap.xml\n';
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
