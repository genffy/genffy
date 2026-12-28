/**
 * Static single source of truth for `/projects/` (zh) and `/en/projects/` (en).
 *
 * Designed as a hand-curated personal portfolio — mixing open-source works, closed-source indie
 * products, hardware builds, and desensitized work projects with zero external API dependencies.
 *
 * How to maintain:
 * 1. Add / reorder entries in `PROJECTS` below (grid renders in array order).
 * 2. Pair `layout.span` across a 12-column row:
 *      - `'wide'` (7 cols) + `'narrow'` (5 cols)
 *      - `'half'` (6 cols) + `'half'` (6 cols)
 *      - `'full'` (12 cols)
 * 3. Pick a `media` type that fits the project:
 *      - `image`     : Landscape screenshot/photo in a recessed mat frame (+ optional ≤1.5MB hover `video`).
 *      - `phone`     : Vertical mobile/hardware screen on a dark surface (+ optional status `pill` & hover `video`).
 *      - `blueprint` : Desensitized 3-node architecture diagram for confidential work / closed-source systems.
 *      - `terminal`  : Native dark CLI session preview for scripts, bots, and command-line tools.
 * 4. Keep static files in `public/media/` within budget (`pnpm check:media` enforces ≤1.5MB per file).
 */

export type Lang = 'zh' | 'en';
export type ProjectSpan = 'wide' | 'narrow' | 'half' | 'full';
export type ProjectAccent = 'red' | 'yellow' | 'blue';
export type ProjectSurface = 'light' | 'dark';

export interface Localized {
  zh: string;
  en: string;
}

export interface ProjectLink {
  label: Localized;
  href: string;
  /** Shown as the solid primary pill in the drawer and as the card corner ↗ shortcut. */
  primary?: boolean;
}

export interface BlueprintNode {
  step: string;
  title: Localized;
  sub: string;
  accent?: ProjectAccent;
  focus?: boolean;
}

export type ProjectMedia =
  | {
      type: 'image';
      /** Path under `public/media/` (WebP/AVIF/SVG, 50–300 KB). */
      src: string;
      /** Optional silent hover preview clip under `public/media/` (WebM/MP4, ≤ 1.5 MB). */
      video?: string;
      alt?: Localized;
    }
  | {
      type: 'phone';
      /** Vertical mobile screenshot under `public/media/`. */
      src: string;
      /** Optional small corner status badge, e.g. `192.168.4.1`. */
      pill?: string;
      video?: string;
      alt?: Localized;
    }
  | {
      type: 'blueprint';
      kicker: string;
      metric?: string;
      nodes: BlueprintNode[];
      footnote?: Localized;
    }
  | {
      type: 'terminal';
      title?: string;
      command: string;
      lines: string[];
      footer?: string;
    };

export type GalleryItem =
  | {
      type: 'image';
      label: Localized;
      src: string;
      alt?: Localized;
    }
  | {
      type: 'video';
      label: Localized;
      /** Local clip under `public/media/` (≤ 1.5 MB). */
      src: string;
      poster?: string;
    }
  | {
      type: 'embed';
      label: Localized;
      /** External HTTPS iframe URL (e.g. Bilibili or YouTube embed) for long videos. */
      src: string;
    };

export interface ProjectLayout {
  span?: ProjectSpan;
  surface?: ProjectSurface;
  accent?: ProjectAccent;
}

export interface Project {
  id: string;
  name: string | Localized;
  /** Quiet format label shown on the card, e.g. 浏览器扩展 / 硬件 DIY / 桌面应用. */
  format: Localized;
  /** Year or range string, e.g. '2026' or '2025 — 2026'. */
  year: string;
  /** Concise 1–2 line value proposition shown on the Bento tile. */
  tagline: Localized;
  /** Single crisp outcome / key highlight anchored at the bottom of the tile and in the drawer. */
  outcome: Localized;
  /** Your role in the project (shown in the detail drawer). */
  role: Localized;
  /** Scenario & problem-solving summary (shown in the detail drawer). */
  summary: Localized;
  /** Up to 3 concrete highlights (shown in the detail drawer). */
  highlights: Localized[];
  /** Tech stack tags (top 2 shown on the tile; full list shown in the drawer). */
  stack: string[];
  layout?: ProjectLayout;
  media: ProjectMedia;
  /** Optional multi-media slides shown in the detail drawer (screenshots, architecture diagrams, clips, or embeds). */
  gallery?: GalleryItem[];
  /** Optional subtle context note (e.g. for private repos or desensitized work systems). */
  note?: Localized;
  /** External links or internal blog post links. Omit or leave empty for confidential / closed-source projects. */
  links?: ProjectLink[];
}

export function resolveText(value: string | Localized, lang: Lang): string {
  return typeof value === 'string' ? value : value[lang];
}

export const PROJECTS: Project[] = [
  // ---------- Row 1: wide (7) + narrow (5) ----------
  {
    id: 'annhub',
    name: 'AnnHub',
    format: { zh: '浏览器扩展', en: 'Browser Extension' },
    year: '2026',
    tagline: {
      zh: '本地优先的网页剪藏与标注库：划线、整节摘录、拖拽截图连同原文溯源归入一处，按属性排序并导出 Markdown。',
      en: 'A local-first browser extension keeping clips, highlights, and screenshots anchored to their source, sortable by typed properties and exportable as Markdown.',
    },
    outcome: { zh: 'Local-first · Chrome 商店已上架', en: 'Local-first · Chrome Web Store' },
    role: { zh: '独立设计与开发', en: 'Solo Creator' },
    summary: {
      zh: '调研与阅读时最有价值的段落常常散落在几十个标签页里。AnnHub 让每条划线与截图天然带着原始页面来源，用自定义属性代替死板文件夹，数据留在本机，随时导出 Markdown。',
      en: 'Valuable passages easily get lost across dozens of tabs. AnnHub keeps every highlight and screenshot anchored to its original page, organized by typed properties and stored locally with clean Markdown export.',
    },
    highlights: [
      {
        zh: '来源随行：每条剪藏与截图自动记录原始页面，一键跳回原文',
        en: 'Source travels with every clip and screenshot for instant back-navigation',
      },
      {
        zh: '按属性整理：支持自定义属性筛选与排序，不再被文件夹束缚',
        en: 'Typed properties instead of rigid folders for flexible filtering and sorting',
      },
      {
        zh: '离线本地优先：不绑定云账号，Markdown 导出无缝衔接笔记与 AI',
        en: 'Local-first storage with portable Markdown export for notes and AI tools',
      },
    ],
    stack: ['TypeScript', 'Chrome MV3', 'IndexedDB', 'Markdown'],
    layout: { span: 'wide', surface: 'light', accent: 'blue' },
    media: {
      type: 'image',
      src: '/media/annhub.webp',
      alt: { zh: 'AnnHub 浏览器扩展产品界面', en: 'AnnHub browser extension interface' },
    },
    links: [
      { label: { zh: '访问官网', en: 'Live Site' }, href: 'https://annhub.org/', primary: true },
      { label: { zh: 'GitHub', en: 'GitHub' }, href: 'https://github.com/genffy/annhub' },
    ],
  },
  {
    id: 'diy-oxygen-pump',
    name: { zh: 'Wi-Fi 智能静音充氧泵', en: 'Wi-Fi PWM Air Pump' },
    format: { zh: '硬件 DIY', en: 'Hardware DIY' },
    year: '2026',
    tagline: {
      zh: '三根杜邦线改造微型无刷气泵：零 App，手机连 WiFi 网页即可 10%~100% 无级调速与夜间静音定时。',
      en: 'Three-wire smart aquarium pump build: zero app, stepless 10–100% speed control and quiet schedules right from a phone browser.',
    },
    outcome: { zh: '整套物料 < ¥100 · 断电记忆', en: 'BOM < ¥100 · Power-Loss Memory' },
    role: { zh: '硬件改制 & 固件开发', en: 'Hardware & Firmware' },
    summary: {
      zh: '市售静音鱼缸泵价格高，也很少支持细腻的夜间降速与间歇循环。自己动手把微型无刷气泵做成手机直连网页控制的智能充氧泵，设置自动保存，断电重启也不丢。',
      en: 'Quiet aquarium air pumps rarely offer fine speed tuning or night schedules. Built a low-cost smart controller you open straight in any phone browser, with settings saved across power cuts.',
    },
    highlights: [
      {
        zh: '极简改制：三根杜邦线搞定接线，整套物料不到 ¥100',
        en: 'Minimal 3-wire build under ¥100 total bill of materials',
      },
      {
        zh: '零 App 操控：设备自带热点与手机网页控台，打开浏览器就能调',
        en: 'Zero-app control via a built-in Wi-Fi hotspot and mobile web page',
      },
      {
        zh: '无级调速与双定时：支持间歇循环、每日静音时段与断电记忆',
        en: 'Stepless 10–100% speed, interval cycles, daily schedules, and persistent memory',
      },
    ],
    stack: ['C++', 'ESP8266', 'PWM', 'Embedded Web'],
    layout: { span: 'narrow', surface: 'dark', accent: 'red' },
    media: {
      type: 'phone',
      src: '/media/diy-oxygen-pump.webp',
      pill: '192.168.4.1',
      alt: { zh: 'DIY 充氧泵手机网页控制界面', en: 'Mobile web control UI for DIY oxygen pump' },
    },
    links: [
      { label: { zh: '硬件方案 & 源码', en: 'Schematic & Code' }, href: 'https://github.com/genffy/diy-oxygen-pump', primary: true },
    ],
  },

  // ---------- Row 2: narrow (5) + wide (7) ----------
  {
    id: 'runhub',
    name: 'RunHub',
    format: { zh: '跑者工作台 · 推进中', en: 'Runner Workbench · WIP' },
    year: '2026',
    tagline: {
      zh: '多手表跑者的本地数据工作台：统一收纳散落轨迹，支持无损修复拼接、路网创意跑图与隐私脱敏海报分享。',
      en: 'A local-first workbench for multi-watch runners: unifies scattered tracks, repairs or merges split runs cleanly, traces creative route art, and exports privacy-safe posters.',
    },
    outcome: { zh: '无损修复 · 创意跑图 · 隐私海报', en: 'Lossless Merge · Route Art · Posters' },
    role: { zh: '独立设计与开发', en: 'Solo Creator' },
    note: {
      zh: '个人闭源项目，仍在持续推进中，暂未对外开放访问；界面截图使用内置示例轨迹。',
      en: 'Closed-source personal project under active development; screenshot uses built-in preview tracks.',
    },
    summary: {
      zh: '换手表或同时用多块运动手表时，跑步记录散落在不同厂商 App 里，轨迹漂移或中途分段后也很难无损拼回；想在城市真实道路上规划一幅创意跑图，或者发海报时顺手遮掉家附近的起终点，现成工具总要来回倒腾。RunHub 把本地归档、轨迹修复、路网画线与海报出图收进了一套离线工具里。',
      en: 'Running logs scatter across vendor apps when switching watches, GPS spikes and split runs are hard to repair cleanly, and planning route art or hiding home start/finish points before sharing takes multiple apps. RunHub combines local archiving, lossless track editing, road-snapped route planning, and poster export in one offline tool.',
    },
    highlights: [
      {
        zh: '多表记录统一收归本地，不再被单一厂商 App 锁定',
        en: 'Brings tracks from different watches into one local archive without vendor lock-in',
      },
      {
        zh: '轨迹裁剪、漂移修复与跨天无缝拼接，完整保留原始运动指标',
        en: 'Trims, cleans spikes, and stitches split runs without stripping original metrics',
      },
      {
        zh: '叠图沿真实街道规划创意跑图，分享海报时自动遮蔽起终点隐私区',
        en: 'Traces road-snapped route art over reference shapes and masks home privacy zones on export',
      },
    ],
    stack: ['Rust', 'Tauri', 'React', 'MapLibre'],
    layout: { span: 'narrow', surface: 'light', accent: 'yellow' },
    media: {
      type: 'image',
      src: '/media/runhub.webp',
      alt: { zh: 'RunHub 创意跑图与路网磁吸规划界面', en: 'RunHub route-art and road-snapped planning UI' },
    },
    links: [],
  },
  {
    id: 'shiyi',
    name: { zh: 'shiyi（拾遗）', en: 'shiyi' },
    format: { zh: '本地知识库', en: 'Local Knowledge Base' },
    year: '2026',
    tagline: {
      zh: '自动汇总散落在不同 AI 工具里的对话记录到本地，全文随时可搜、可导出 Markdown，带一键隐私脱敏预览。',
      en: 'Collects AI chats scattered across different coding and web tools into one local searchable library, exportable as Markdown with one-click privacy redaction.',
    },
    outcome: { zh: '本地全文检索 · 一键隐私脱敏', en: 'Local Full-Text Search · Privacy Preview' },
    role: { zh: '独立作者', en: 'Solo Creator' },
    summary: {
      zh: '日常在多个 AI 编程和对话工具里讨论出的方案，常常随着窗口关闭就找不到了。拾遗自动把本机各工具的历史会话归拢到一处，全文可查、支持导出整理，截图分享前还能一键隐去敏感文字。',
      en: 'Useful discussions across multiple AI coding and chat tools easily disappear once windows close. shiyi pulls local sessions into one searchable archive with Markdown export and a privacy preview toggle for safe screenshots.',
    },
    highlights: [
      {
        zh: '自动汇总多个本机 AI 工具的会话记录，无需手动导出备份',
        en: 'Automatically gathers local sessions from multiple AI tools with no manual export',
      },
      {
        zh: '全部数据留在本机，支持快速全文检索与 Markdown 导出',
        en: 'Everything stays on your machine with instant full-text search and Markdown export',
      },
      {
        zh: '隐私预览模式：截图分享前一键替换敏感文本、日期与路径',
        en: 'Privacy Preview replaces sensitive text, dates, and paths before taking screenshots',
      },
    ],
    stack: ['TypeScript', 'Rust', 'SQLite', 'Local-first'],
    layout: { span: 'wide', surface: 'light', accent: 'blue' },
    media: {
      type: 'image',
      src: '/media/shiyi.webp',
      alt: { zh: 'shiyi 拾遗隐私预览界面', en: 'shiyi local AI knowledge base in privacy preview mode' },
    },
    links: [
      { label: { zh: 'GitHub', en: 'GitHub' }, href: 'https://github.com/genffy/shiyi', primary: true },
    ],
  },

  // ---------- Row 3: half (6) + half (6) ----------
  {
    id: 'local-dev',
    name: { zh: 'local-dev · 个人工作台', en: 'local-dev · Personal Workbench' },
    format: { zh: '本机 AI 工作台 · 推进中', en: 'Local AI Workbench · WIP' },
    year: '2026',
    tagline: {
      zh: '面向日常研发协作的本机工作台：按目标归并散落的工作消息与承诺事项，交给本机 Agent 取证推进，人只聚焦关键决策与确认。',
      en: 'An on-device workbench for daily collaboration: groups scattered messages and commitments by goal, lets local agents investigate, and keeps humans in charge of decisions.',
    },
    outcome: { zh: '目标归并 · 承诺账本 · 人工确认门禁', en: 'Goal Grouping · Commitments · Human Gate' },
    role: { zh: '独立设计与开发', en: 'Solo Creator' },
    note: {
      zh: '自用闭源项目，仅在个人本机运行，无公开访问地址；展示图为脱敏隔离演示数据与抽象架构图。',
      en: 'Private on-device project with no public endpoint; visuals show redacted demo data and a desensitized architecture diagram.',
    },
    summary: {
      zh: '日常协作中，需求、追问和口头承诺散落在不同群聊、私聊与任务里，反复切换上下文非常耗精力，也容易漏跟进；而私有工作内容又不适合交给外部云端。local-dev 在本机持续沉淀个人工作上下文和承诺账本，把信息整理、取证分析交由本机 Agent 承接，对外回复与高风险操作严格留给人预览确认。',
      en: 'Requests, follow-ups, and informal promises easily scatter across chats and tasks, draining focus while raising privacy concerns with cloud tools. local-dev maintains a personal work context and commitment ledger entirely on-device—delegating triage and investigation to local agents while keeping every external reply under human confirmation.',
    },
    highlights: [
      {
        zh: '按工作目标自动归并跨会话线索，清楚区分“待我判断”“待我兑现”与“等待他人”',
        en: 'Groups cross-chat signals by goal so you instantly see what needs your decision, action, or someone else',
      },
      {
        zh: '维护可追溯的承诺账本：已兑现的放心放下，未闭环的自动持续跟进',
        en: 'Keeps an auditable commitment ledger so finished items clear out while open ones stay tracked',
      },
      {
        zh: '全程本机闭环运行，对外发送与高风险操作必须经人工预览确认',
        en: 'Runs 100% on-device with mandatory human preview and approval before any external action',
      },
    ],
    stack: ['TypeScript', 'Node.js', 'SQLite', 'React'],
    layout: { span: 'half', surface: 'light', accent: 'red' },
    media: {
      type: 'image',
      src: '/media/local-dev.webp',
      alt: { zh: 'local-dev 脱敏隔离演示看板界面', en: 'local-dev redacted demo workbench board' },
    },
    gallery: [
      {
        type: 'image',
        label: { zh: '脱敏演示看板', en: 'Demo Board (Redacted)' },
        src: '/media/local-dev.webp',
        alt: { zh: 'local-dev 目标与责任驾驶舱脱敏演示图', en: 'local-dev goals and commitments demo view' },
      },
      {
        type: 'image',
        label: { zh: '闭环架构图', en: 'Architecture' },
        src: '/media/local-dev-arch.svg',
        alt: { zh: 'local-dev 本机工作台脱敏闭环架构图', en: 'local-dev desensitized on-device architecture diagram' },
      },
    ],
    links: [],
  },
  {
    id: 'stegastamp-web',
    name: 'StegaStamp Web',
    format: { zh: 'Web 应用 · 图像隐写', en: 'Web App · Steganography' },
    year: '2023',
    tagline: {
      zh: '在照片里藏入肉眼不可见的超链接：浏览器框选区域即可编码水印，实拍照片上传后仍可稳定解码还原。',
      en: 'Hides invisible hyperlinks inside photos right in the browser: crop a region to encode, and decode it back even from physical photographs.',
    },
    outcome: { zh: '框选即编码 · 拍照仍可解码', en: 'Crop to Encode · Photo-Resilient Decode' },
    role: { zh: '独立开发', en: 'Solo Developer' },
    summary: {
      zh: '学术界已有把不可见超链接“印”进物理照片的隐写模型，但命令行跑起来门槛太高、很难直观验证实拍效果。这个网页工具把整个流程可视化：像裁图一样框选区域就能写入密文，拍完照传回来即可还原。',
      en: 'Deep steganography models can embed invisible links into printed photos, yet CLI scripts make them awkward to test. This web tool makes the workflow visual: crop an area to encode a secret and upload a photo to verify decoding.',
    },
    highlights: [
      {
        zh: '像裁剪照片一样框选水印区域，可视化完成隐写编码',
        en: 'Crop-to-select interface makes encoding invisible watermarks effortless',
      },
      {
        zh: '上传屏幕翻拍或打印实拍图即可一键解码验证鲁棒性',
        en: 'Upload captured or printed photos to verify real-world decoding accuracy',
      },
      {
        zh: '将命令行算法封装成开箱即用的在线交互体验',
        en: 'Turns a research CLI workflow into an interactive browser playground',
      },
    ],
    stack: ['TypeScript', 'Next.js', 'Python', 'Flask'],
    layout: { span: 'half', surface: 'light', accent: 'yellow' },
    media: {
      type: 'image',
      src: '/media/stegastamp-web.webp',
      alt: { zh: 'StegaStamp Web 水印编解码界面', en: 'StegaStamp Web encoder and decoder UI' },
    },
    links: [
      { label: { zh: '在线体验', en: 'Live Demo' }, href: 'https://stegastamp-web.vercel.app', primary: true },
      { label: { zh: 'GitHub', en: 'GitHub' }, href: 'https://github.com/genffy/stegastamp-web' },
    ],
  },
];
