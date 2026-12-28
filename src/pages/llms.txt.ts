// Machine-readable site guide for LLMs and AI agents (https://llmstxt.org/).
// Generated dynamically from site config, static projects, and published posts so it never drifts.
import { LANGS, SITE, absUrl } from '../config/site';
import { PROJECTS, resolveText } from '../data/projects';
import { getPostText, getPublishedPosts, postPath } from '../lib/content';

const isoDate = (date: Date) => date.toISOString().slice(0, 10);

const clip = (value: string, maxChars: number) => {
  const chars = Array.from(value.replace(/\s+/g, ' ').trim());
  return chars.length <= maxChars ? chars.join('') : `${chars.slice(0, maxChars).join('').trimEnd()}…`;
};

export async function GET() {
  const [zhPosts, enPosts] = await Promise.all([getPublishedPosts('zh'), getPublishedPosts('en')]);

  const formatPostLine = async (lang: 'zh' | 'en', post: (typeof zhPosts)[number]) => {
    const text = await getPostText(post);
    const summary = clip(post.data.description || text.summary, 140);
    const url = absUrl(postPath(lang, post));
    return `- [${post.data.title}](${url}) (${isoDate(post.data.date)}): ${summary}`;
  };

  const [zhLines, enLines] = await Promise.all([
    Promise.all(zhPosts.map((post) => formatPostLine('zh', post))),
    Promise.all(enPosts.map((post) => formatPostLine('en', post))),
  ]);

  const projectLines = PROJECTS.map((project) => {
    const zhName = resolveText(project.name, 'zh');
    const enName = resolveText(project.name, 'en');
    const displayName = zhName === enName ? zhName : `${zhName} / ${enName}`;
    const primary = project.links?.find((link) => link.primary) ?? project.links?.[0];
    const url = primary?.href ?? `${absUrl('/projects/')}#${project.id}`;
    const extraLinks = (project.links ?? [])
      .filter((link) => link !== primary)
      .map((link) => `[${link.label.en}](${link.href})`)
      .join(', ');
    const suffix = extraLinks ? ` (${extraLinks})` : '';
    return `- [${displayName}](${url}) (${project.format.en}, ${project.year}): ${project.tagline.en}${suffix}`;
  });

  const sections = [
    `# ${LANGS.zh.title} (${SITE.author})`,
    '',
    `> ${LANGS.en.description} Bilingual (zh-CN / en) static site built with Astro and hosted on Cloudflare Workers.`,
    '',
    '## Core Pages',
    `- [Home (中文)](${absUrl('/')})`,
    `- [Home (English)](${absUrl('/en/')})`,
    `- [Projects / 作品集 (中文)](${absUrl('/projects/')})`,
    `- [Projects (English)](${absUrl('/en/projects/')})`,
    `- [Posts / 文章 (中文)](${absUrl('/posts/')})`,
    `- [Posts (English)](${absUrl('/en/posts/')})`,
    `- [Archives / 归档](${absUrl('/archives/')})`,
    `- [About / 关于](${absUrl('/about/')})`,
    `- [Share & Recommendations / 分享站](${SITE.shareUrl})`,
    '',
    '## Selected Projects',
    ...projectLines,
    '',
    '## Posts (中文)',
    ...zhLines,
    '',
    '## Posts (English)',
    ...enLines,
    '',
    '## Feeds & Machine-Readable Endpoints',
    `- [Sitemap](${absUrl('/sitemap.xml')})`,
    `- [RSS Feed (中文)](${absUrl('/index.xml')})`,
    `- [RSS Feed (English)](${absUrl('/en/index.xml')})`,
    `- [Search Index JSON (中文)](${absUrl('/index.json')})`,
    `- [Search Index JSON (English)](${absUrl('/en/index.json')})`,
    `- [GitHub](${SITE.github})`,
    '- [X](https://x.com/genffy)',
    '',
  ];

  return new Response(sections.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
