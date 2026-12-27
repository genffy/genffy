// Site-wide constants: brand, navigation, social icons, per-language copy and third-party wiring.
// Everything a page needs to know about "what this site is" lives here.

export type Lang = 'zh' | 'en';

export const LANG_ORDER: readonly Lang[] = ['zh', 'en'];

export const SITE = {
  url: 'https://genffy.com',
  wwwUrl: 'https://www.genffy.com',
  author: 'genffy',
  /** Site-wide fallback for og:image / twitter:image (also makes the X card summary_large_image). */
  ogImage: '/brand/og-default.jpg',
  twitterHandle: 'genffy',
  github: 'https://github.com/genffy',
  postsPerPage: 10,
  /** Avatar shown in front of the title in the header. */
  logo: { icon: '/brand/icon-112.png', height: 28 },
  favicons: {
    ico: '/brand/favicon.ico',
    png16: '/brand/favicon-16.png',
    png32: '/brand/favicon-32.png',
    appleTouch: '/brand/apple-touch-icon.png',
    icon192: '/brand/icon-192.png',
  },
  themeColor: { light: '#F6F1E7', dark: '#1B1917' },
  msTileColor: '#1B1917',
  /** Browser chrome colour while the theme is still being decided. */
  copyrightYear: 2026,
  /** "分享" / "Share" link in the top navigation bar (sister site). */
  shareUrl: 'https://share.genffy.com/',
  /** Comments (giscus). `mapping: pathname` ties threads to the URL, so URLs must stay stable. */
  giscus: {
    repo: 'genffy/genffy',
    repoId: 'R_kgDOGy7SMg',
    category: 'General',
    categoryId: 'DIC_kwDOGy7SMs4CXDiJ',
    mapping: 'pathname',
    strict: '0',
    reactionsEnabled: '1',
    emitMetadata: '0',
    inputPosition: 'bottom',
    lang: 'en',
  },
  /** "Suggest Changes" link on posts; the content path is appended. */
  editPost: {
    url: 'https://github.com/genffy/genffy/tree/main',
    text: 'Suggest Changes',
  },
} as const;

export interface SocialIcon {
  name: string;
  title: string;
  url: string;
  svg: string;
}

// Xiaohongshu has no icon in any icon set we ship, so it carries its own SVG (Tabler "notebook", MIT).
// The others are the same paths the previous theme rendered.
export const SOCIAL_ICONS: readonly SocialIcon[] = [
  {
    name: 'github',
    title: 'Github',
    url: SITE.github,
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77 5.44 5.44 0 0 0 3.5 8.55c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>',
  },
  {
    name: 'x',
    title: 'X',
    url: 'https://x.com/genffy',
    svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>',
  },
  {
    name: 'xiaohongshu',
    title: '小红书',
    url: 'https://xhslink.cn/o/8gsjxZ2Ewbd',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1m3 0v18"/><path d="M13 8l2 0"/><path d="M13 12l2 0"/></svg>',
  },
];

export const RSS_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11a9 9 0 0 1 9 9"/><path d="M4 4a16 16 0 0 1 16 16"/><circle cx="5" cy="19" r="1"/></svg>';

export const EXTERNAL_LINK_ICON =
  '<svg fill="none" shape-rendering="geometricPrecision" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" viewBox="0 0 24 24" height="12" width="12" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6"/><path d="M10 14 21 3"/></svg>';

export const MOON_ICON =
  '<svg class="moon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
export const SUN_ICON =
  '<svg class="sun" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>';

/** Share buttons under a post (same set and order as before). */
export const SHARE_BUTTONS: readonly { name: string; svg: string }[] = [
  {
    name: 'x',
    svg: '<svg viewBox="0 0 512 512" height="30" width="30" fill="currentColor" aria-hidden="true"><path d="M512 62.554V449.446C512 483.97 483.97 512 449.446 512H62.554C28.03 512 0 483.97.0 449.446V62.554C0 28.03 28.029.0 62.554.0H449.446C483.971.0 512 28.03 512 62.554zM269.951 190.75 182.567 75.216H56L207.216 272.95 63.9 436.783h61.366L235.9 310.383l96.667 126.4H456L298.367 228.367l134-153.151H371.033zM127.633 110h36.468l219.38 290.065H349.5z"/></svg>',
  },
  {
    name: 'linkedin',
    svg: '<svg viewBox="0 0 512 512" height="30" width="30" fill="currentColor" aria-hidden="true"><path d="M449.446.0C483.971.0 512 28.03 512 62.554v386.892C512 483.97 483.97 512 449.446 512H62.554c-34.524.0-62.554-28.03-62.554-62.554V62.554c0-34.524 28.029-62.554 62.554-62.554h386.892zM160.461 423.278V197.561h-75.04v225.717h75.04zm270.539.0V293.839c0-69.333-37.018-101.586-86.381-101.586-39.804.0-57.634 21.891-67.617 37.266v-31.958h-75.021c.995 21.181.0 225.717.0 225.717h75.02V297.222c0-6.748.486-13.492 2.474-18.315 5.414-13.475 17.767-27.434 38.494-27.434 27.135.0 38.007 20.707 38.007 51.037v120.768H431zM123.448 88.722C97.774 88.722 81 105.601 81 127.724c0 21.658 16.264 39.002 41.455 39.002h.484c26.165.0 42.452-17.344 42.452-39.002-.485-22.092-16.241-38.954-41.943-39z"/></svg>',
  },
  {
    name: 'reddit',
    svg: '<svg viewBox="0 0 512 512" height="30" width="30" fill="currentColor" aria-hidden="true"><path d="M449.446.0C483.971.0 512 28.03 512 62.554v386.892C512 483.97 483.97 512 449.446 512H62.554c-34.524.0-62.554-28.03-62.554-62.554V62.554c0-34.524 28.029-62.554 62.554-62.554h386.892zM446 265.638c0-22.964-18.616-41.58-41.58-41.58-11.211.0-21.361 4.457-28.841 11.666-28.424-20.508-67.586-33.757-111.204-35.278l18.941-89.121 61.884 13.157c.756 15.734 13.642 28.29 29.56 28.29 16.407.0 29.706-13.299 29.706-29.701.0-16.403-13.299-29.702-29.706-29.702-11.666.0-21.657 6.792-26.515 16.578l-69.105-14.69c-1.922-.418-3.939-.042-5.585 1.036-1.658 1.073-2.811 2.761-3.224 4.686l-21.152 99.438c-44.258 1.228-84.046 14.494-112.837 35.232-7.468-7.164-17.589-11.591-28.757-11.591-22.965.0-41.585 18.616-41.585 41.58.0 16.896 10.095 31.41 24.568 37.918-.639 4.135-.99 8.328-.99 12.576.0 63.977 74.469 115.836 166.33 115.836s166.334-51.859 166.334-115.836c0-4.218-.347-8.387-.977-12.493 14.564-6.47 24.735-21.034 24.735-38.001zM326.526 373.831c-20.27 20.241-59.115 21.816-70.534 21.816-11.428.0-50.277-1.575-70.522-21.82-3.007-3.008-3.007-7.882.0-10.889 3.003-2.999 7.882-3.003 10.885.0 12.777 12.781 40.11 17.317 59.637 17.317 19.522.0 46.86-4.536 59.657-17.321 3.016-2.999 7.886-2.995 10.885.008 3.008 3.011 3.003 7.882-.008 10.889zm-5.23-48.781c-16.373.0-29.701-13.324-29.701-29.698.0-16.381 13.328-29.714 29.701-29.714 16.378.0 29.706 13.333 29.706 29.714.0 16.374-13.328 29.698-29.706 29.698zM160.91 295.348c0-16.381 13.328-29.71 29.714-29.71 16.369.0 29.689 13.329 29.689 29.71.0 16.373-13.32 29.693-29.689 29.693-16.386.0-29.714-13.32-29.714-29.693z"/></svg>',
  },
  {
    name: 'facebook',
    svg: '<svg viewBox="0 0 512 512" height="30" width="30" fill="currentColor" aria-hidden="true"><path d="M449.446.0C483.971.0 512 28.03 512 62.554v386.892C512 483.97 483.97 512 449.446 512H342.978V319.085h66.6l12.672-82.621h-79.272v-53.617c0-22.603 11.073-44.636 46.58-44.636H425.6v-70.34s-32.71-5.582-63.982-5.582c-65.288.0-107.96 39.569-107.96 111.204v62.971h-72.573v82.621h72.573V512h-191.104c-34.524.0-62.554-28.03-62.554-62.554V62.554c0-34.524 28.029-62.554 62.554-62.554h386.892z"/></svg>',
  },
  {
    name: 'whatsapp',
    svg: '<svg viewBox="0 0 512 512" height="30" width="30" fill="currentColor" aria-hidden="true"><path d="M449.446.0C483.971.0 512 28.03 512 62.554v386.892C512 483.97 483.97 512 449.446 512H62.554c-34.524.0-62.554-28.03-62.554-62.554V62.554c0-34.524 28.029-62.554 62.554-62.554h386.892zm-58.673 127.703c-33.842-33.881-78.847-52.548-126.798-52.568-98.799.0-179.21 80.405-179.249 179.234-.013 31.593 8.241 62.428 23.927 89.612l-25.429 92.884 95.021-24.925c26.181 14.28 55.659 21.807 85.658 21.816h.074c98.789.0 179.206-80.413 179.247-179.243.018-47.895-18.61-92.93-52.451-126.81zM263.976 403.485h-.06c-26.734-.01-52.954-7.193-75.828-20.767l-5.441-3.229-56.386 14.792 15.05-54.977-3.542-5.637c-14.913-23.72-22.791-51.136-22.779-79.287.033-82.142 66.867-148.971 149.046-148.971 39.793.014 77.199 15.531 105.329 43.692 28.128 28.16 43.609 65.592 43.594 105.4-.034 82.149-66.866 148.983-148.983 148.984zm81.721-111.581c-4.479-2.242-26.499-13.075-30.604-14.571-4.105-1.495-7.091-2.241-10.077 2.241-2.986 4.483-11.569 14.572-14.182 17.562-2.612 2.988-5.225 3.364-9.703 1.12-4.479-2.241-18.91-6.97-36.017-22.23C231.8 264.15 222.81 249.484 220.198 245s-.279-6.908 1.963-9.14c2.016-2.007 4.48-5.232 6.719-7.847 2.24-2.615 2.986-4.484 4.479-7.472 1.493-2.99.747-5.604-.374-7.846-1.119-2.241-10.077-24.288-13.809-33.256-3.635-8.733-7.327-7.55-10.077-7.688-2.609-.13-5.598-.158-8.583-.158-2.986.0-7.839 1.121-11.944 5.604-4.105 4.484-15.675 15.32-15.675 37.364.0 22.046 16.048 43.342 18.287 46.332 2.24 2.99 31.582 48.227 76.511 67.627 10.685 4.615 19.028 7.371 25.533 9.434 10.728 3.41 20.492 2.929 28.209 1.775 8.605-1.285 26.499-10.833 30.231-21.295 3.732-10.464 3.732-19.431 2.612-21.298-1.119-1.869-4.105-2.99-8.583-5.232z"/></svg>',
  },
  {
    name: 'telegram',
    svg: '<svg viewBox="2 2 28 28" height="30" width="30" fill="currentColor" aria-hidden="true"><path d="M26.49 29.86H5.5a3.37 3.37 0 0 1-2.47-1 3.35 3.35 0 0 1-1-2.47V5.48A3.36 3.36 0 0 1 3 3a3.37 3.37 0 0 1 2.5-1h21A3.38 3.38 0 0 1 29 3a3.36 3.36 0 0 1 1 2.46V26.37a3.35 3.35 0 0 1-1 2.47 3.38 3.38 0 0 1-2.51 1.02zm-5.38-6.71a.79.79 0 0 0 .85-.66L24.73 9.24a.55.55 0 0 0-.18-.46.62.62 0 0 0-.41-.17q-.08.0-16.53 6.11a.59.59 0 0 0-.41.59.57.57 0 0 0 .43.52l4 1.24 1.61 4.83a.62.62 0 0 0 .63.43.56.56 0 0 0 .4-.17L16.54 20l4.09 3A.9.9 0 0 0 21.11 23.15zM13.8 20.71l-1.21-4q8.72-5.55 8.78-5.55c.15.0.23.0.23.16a.18.18 0 0 1 0 .06s-2.51 2.3-7.52 6.8z"/></svg>',
  },
  {
    name: 'ycombinator',
    svg: '<svg width="30" height="30" viewBox="0 0 512 512" fill="currentColor" aria-hidden="true"><path d="M449.446.0C483.971.0 512 28.03 512 62.554V449.446C512 483.97 483.97 512 449.446 512H62.554C28.03 512 0 483.97.0 449.446V62.554C0 28.03 28.029.0 62.554.0H449.446zM183.8767 87.9921h-62.034L230.6673 292.4508V424.0079h50.6655V292.4508L390.1575 87.9921H328.1233L256 238.2489z"/></svg>',
  },
];

export interface NavItem {
  id: 'posts' | 'projects' | 'share' | 'about';
  name: string;
  url: string;
  /** Opens in a new tab (external site). */
  external?: boolean;
}

export interface LangConfig {
  code: Lang;
  /** <html lang>. */
  htmlLang: string;
  /** Language owns the site root (no /prefix/). */
  isDefault: boolean;
  /** URL prefix, '' or '/en'. */
  prefix: string;
  /** Language name shown in the switcher. */
  languageName: string;
  title: string;
  description: string;
  /** RSS/OG title fallback. */
  ogLocale: string;
  profile: {
    title: string;
    subtitle: string;
    imageUrl: string;
    imageTitle: string;
  };
  nav: readonly NavItem[];
  ui: {
    home: string;
    posts: string;
    projects: string;
    archives: string;
    tags: string;
    categories: string;
    series: string;
    search: string;
    searchPlaceholder: string;
    searchNoResults: string;
    snippet: string;
    about: string;
    notFoundTitle: string;
    toc: string;
    prevPost: string;
    nextPost: string;
    languageLabel: string;
    readTime: (minutes: number) => string;
    formatDate: (date: Date) => string;
    /** Month name used in the archive timeline. */
    formatMonth: (year: number, month: number) => string;
    shareLabel: (title: string) => string;
    editPost: string;
    copyright: string;
    poweredBy: string;
    goToTop: string;
    toggleTheme: string;
    skipToContent: string;
  };
  /** Titles of the taxonomy landing pages (/tags/, /categories/, /series/). */
  taxonomyTitles: { tags: string; categories: string; series: string };
}

const zhDateFormat = new Intl.DateTimeFormat('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Shanghai' });
const enDateFormat = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Shanghai' });
const zhMonthFormat = new Intl.DateTimeFormat('zh-CN', { month: 'long', timeZone: 'Asia/Shanghai' });
const enMonthFormat = new Intl.DateTimeFormat('en-US', { month: 'long', timeZone: 'Asia/Shanghai' });

const shareNav = (name: string): NavItem => ({ id: 'share', name, url: SITE.shareUrl, external: true });

export const LANGS: Record<Lang, LangConfig> = {
  zh: {
    code: 'zh',
    htmlLang: 'zh',
    isDefault: true,
    prefix: '',
    languageName: 'ZH',
    title: '进击的页面仔',
    description: '进击的页面仔（genffy）的个人站：具身智能、Crypto 与开发。每周五更新《页面仔的具身智能周报》。',
    ogLocale: 'zh',
    profile: {
      title: '进击的页面仔',
      subtitle: '具身智能 · Crypto · 开发',
      imageUrl: '/images/genffy.jpeg',
      imageTitle: 'genffy',
    },
    nav: [
      { id: 'posts', name: '文章', url: '/posts/' },
      { id: 'projects', name: '项目', url: '/projects/' },
      shareNav('分享'),
      { id: 'about', name: '关于', url: '/about/' },
    ],
    taxonomyTitles: { tags: '标签', categories: 'Categories', series: 'Series' },
    ui: {
      home: '主页',
      posts: '文章',
      projects: '项目',
      archives: '归档',
      tags: '标签',
      categories: 'Categories',
      series: 'Series',
      search: '搜索',
      searchPlaceholder: '搜索 ↵',
      searchNoResults: '没有找到相关内容',
      snippet: '代码片段',
      about: '关于',
      notFoundTitle: '404 Page not found',
      toc: '目录',
      prevPost: '« 上一页',
      nextPost: '下一页 »',
      languageLabel: '语言:',
      readTime: (m) => `${m} 分钟`,
      formatDate: (d) => zhDateFormat.format(d),
      formatMonth: (_year, month) => zhMonthFormat.format(new Date(2024, month - 1, 1)),
      shareLabel: (title) => `分享「${title}」`,
      editPost: SITE.editPost.text,
      copyright: '进击的页面仔',
      poweredBy: 'Powered by',
      goToTop: '回到顶部 (Alt + G)',
      toggleTheme: '切换主题 (Alt + T)',
      skipToContent: '跳到正文',
    },
  },
  en: {
    code: 'en',
    htmlLang: 'en',
    isDefault: false,
    prefix: '/en',
    languageName: 'EN',
    title: 'genffy',
    description: "genffy's personal site: embodied AI, crypto and development. A weekly embodied-AI digest (in Chinese) every Friday.",
    ogLocale: 'en',
    profile: {
      title: 'genffy',
      subtitle: 'Embodied AI · Crypto · Dev',
      imageUrl: '/images/genffy.jpeg',
      imageTitle: 'genffy',
    },
    nav: [
      { id: 'posts', name: 'Posts', url: '/en/posts/' },
      { id: 'projects', name: 'Projects', url: '/en/projects/' },
      shareNav('Share'),
      { id: 'about', name: 'About', url: '/en/about/' },
    ],
    taxonomyTitles: { tags: 'Tags', categories: 'Categories', series: 'Series' },
    ui: {
      home: 'Home',
      posts: 'Posts',
      projects: 'Projects',
      archives: 'Archive',
      tags: 'Tags',
      categories: 'Categories',
      series: 'Series',
      search: 'Search',
      searchPlaceholder: 'Search ↵',
      searchNoResults: 'No results found',
      snippet: 'Snippets',
      about: 'About',
      notFoundTitle: '404 Page not found',
      toc: 'Table of Contents',
      prevPost: '« Prev',
      nextPost: 'Next »',
      languageLabel: 'Translations:',
      readTime: (m) => `${m} min`,
      formatDate: (d) => enDateFormat.format(d),
      formatMonth: (_year, month) => enMonthFormat.format(new Date(2024, month - 1, 1)),
      shareLabel: (title) => `share ${title}`,
      editPost: SITE.editPost.text,
      copyright: 'genffy',
      poweredBy: 'Powered by',
      goToTop: 'Go to Top (Alt + G)',
      toggleTheme: 'Toggle theme (Alt + T)',
      skipToContent: 'Skip to content',
    },
  },
};

/** Social icons for a language: the shared list plus that language's own RSS feed. */
export function socialIconsFor(lang: Lang): SocialIcon[] {
  return [
    ...SOCIAL_ICONS,
    {
      name: 'rss',
      title: 'Rss',
      url: lang === 'zh' ? '/index.xml' : '/en/index.xml',
      svg: RSS_ICON,
    },
  ];
}

/** Absolute URL for a site-relative path. */
export function absUrl(path: string): string {
  return new URL(path, SITE.url + '/').href;
}

/** Prefix a site-relative path with the language prefix ('' for zh, '/en' for en). */
export function langPath(lang: Lang, path: string): string {
  return `${LANGS[lang].prefix}${path}`;
}
