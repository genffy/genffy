// RFC 9116 security.txt. Expires must stay in the future, so it is recomputed on every build
// (UTC + 364 days) instead of being hard-coded. Same fields as the previous layouts/home.securitytxt.txt.
const CONTACT = 'https://github.com/genffy/genffy/security/advisories/new';
const CANONICAL = ['https://genffy.com/.well-known/security.txt', 'https://www.genffy.com/.well-known/security.txt'];

export async function GET() {
  const expires = new Date(Date.now() + 364 * 24 * 60 * 60 * 1000).toISOString().replace(/\.\d{3}Z$/, 'Z');
  const body = [
    `Contact: ${CONTACT}`,
    `Expires: ${expires}`,
    'Preferred-Languages: zh, en',
    ...CANONICAL.map((url) => `Canonical: ${url}`),
    '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
