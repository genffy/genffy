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
      /** Path under `public/media/` (WebP/AVIF, 50–300 KB). */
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
  /** Quiet format label shown on the card, e.g. 浏览器扩展 / 硬件 DIY / 工程实践. */
  format: Localized;
  /** Year or range string, e.g. '2026' or '2025 — 2026'. */
  year: string;
  /** Concise 1–2 line value proposition shown on the Bento tile. */
  tagline: Localized;
  /** Single crisp outcome / key highlight anchored at the bottom of the tile and in the drawer. */
  outcome: Localized;
  /** Your role in the project (shown in the detail drawer). */
  role: Localized;
  /** Deeper background & context paragraph (shown in the detail drawer). */
  summary: Localized;
  /** Up to 3 concrete highlights (shown in the detail drawer). */
  highlights: Localized[];
  /** Tech stack tags (top 2 shown on the tile; full list shown in the drawer). */
  stack: string[];
  layout?: ProjectLayout;
  media: ProjectMedia;
  /** Optional multi-media slides shown in the detail drawer (screenshots, clips, or video embeds). */
  gallery?: GalleryItem[];
  /** Optional subtle context note (e.g. for private repos or desensitized work systems). */
  note?: Localized;
  /** External links or internal blog post links. Omit or leave empty for confidential work projects. */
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
      zh: '工作与调研时读到的精华常常散落在几十个标签页里。AnnHub 让每条划线与区域截图天然携带原始页面锚点，用类型化属性取代死板文件夹；数据 100% 留在本机，可随时无损导出 Markdown。',
      en: 'Keep what is worth keeping from the web in one local library. Select a passage, point at a whole section, or drag a screenshot — every entry stays anchored to its origin page, organized by typed properties and portable via Markdown export.',
    },
    highlights: [
      {
        zh: '来源随行：每条剪藏与截图自动绑定原始页面上下文，一键跳回原文',
        en: 'Source travels with every clip and screenshot for instant back-navigation',
      },
      {
        zh: '类型化属性排序：按自定义属性多维筛选与排序，不再被传统文件夹束缚',
        en: 'Typed properties instead of rigid folders for flexible filtering and sorting',
      },
      {
        zh: '离线本地优先：零云端强制绑定，纯净 Markdown 导出无缝衔接笔记与 AI 工作流',
        en: '100% local-first storage with clean Markdown export for PKM and AI workflows',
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
    format: { zh: '硬件 DIY · ESP8266', en: 'Hardware DIY · ESP8266' },
    year: '2026',
    tagline: {
      zh: 'ESP8266 + Kamoer 无刷气泵硬件改造：三根杜邦线、零 App，手机连 WiFi 网页即可 10%~100% 无级 PWM 调速与定时。',
      en: 'ESP8266 driving a Kamoer brushless pump: three jumper wires, zero app, stepless 10–100% PWM speed and daily schedules from any phone browser.',
    },
    outcome: { zh: '整套物料 < ¥100 · 断电记忆', en: 'BOM < ¥100 · EEPROM Memory' },
    role: { zh: '硬件改制 & 嵌入式固件', en: 'Hardware & Firmware' },
    summary: {
      zh: '用一个 Wemos D1 mini（ESP8266）驱动 Kamoer HDVP1-B6 工业级无刷气泵。手机直连设备 WiFi 热点打开网页即可无级调速、配置间歇循环与 NTP 校时的夜间静音时段，配置写入 EEPROM 断电不丢。',
      en: 'Built around a Wemos D1 mini and a Kamoer HDVP1-B6 brushless pump. Hosts its own Wi-Fi hotspot and mobile web page for stepless PWM speed tuning, run/pause cycles, and NTP-synced daily quiet hours persisted in EEPROM.',
    },
    highlights: [
      {
        zh: '极简接线：三根杜邦线打通 25kHz PWM 调速闭环，整套物料不到 ¥100',
        en: 'Minimal 3-wire build driving silent 25kHz PWM under ¥100 total BOM',
      },
      {
        zh: '零 App 控制：ESP8266 自带热点与移动端网页控制台（192.168.4.1）',
        en: 'Zero-app control: mobile Web UI served directly from ESP8266 at 192.168.4.1',
      },
      {
        zh: '断电记忆：所有调速曲线与双定时策略存入 EEPROM，重启自动恢复',
        en: 'Settings persist in EEPROM and restore automatically after power cuts',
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
    id: 'share2earn',
    name: 'share.genffy.com',
    format: { zh: '内容工程 · 私有管线', en: 'Content Engine · Private' },
    year: '2026',
    tagline: {
      zh: '《页面仔的具身智能周报》长期档案库与自动化研究内容工厂，每周五稳定交付。',
      en: 'Long-running archive and multi-agent research factory powering the weekly Embodied-AI digest every Friday.',
    },
    outcome: { zh: '多 Agent 核查 · 严格 $0 运行', en: 'Multi-Agent Audit · Strictly $0' },
    role: { zh: '架构设计与主理人', en: 'Architect & Editor' },
    note: {
      zh: '生产管线与研究工作流为私有仓库，线上周报档案完全公开阅读。',
      en: 'The production pipeline lives in a private repo; the published weekly archive is public.',
    },
    summary: {
      zh: '围绕“模型无关的任务契约 + 机械校验门禁”打造的行业周报生产系统：三路并发检索 arXiv 与一级信源，冻结评分后一次输出可全文检索的长期档案（含 llms.txt）与社媒卡片包。',
      en: 'A model-agnostic research factory with parallel retrieval, primary-source verification, dead-link gates, and dual output: a searchable VitePress archive (with llms.txt) plus high-DPI social card packs.',
    },
    highlights: [
      {
        zh: '任务契约与模型解耦：检索、交叉核查、评分冻结全过程留存可审计底稿',
        en: 'Model-agnostic contract keeping auditable candidate and source-check trails',
      },
      {
        zh: '内置死链与口径门禁校验，杜绝幻觉链接与统计误差上站',
        en: 'Automated dead-link and metric normalization gates before every publish',
      },
      {
        zh: 'Cloudflare Workers Static Assets 静态直出，零运维严格 0 成本',
        en: 'Served via Cloudflare Workers Static Assets at strictly $0/month',
      },
    ],
    stack: ['Multi-Agent', 'VitePress', 'Python', 'Cloudflare Workers'],
    layout: { span: 'narrow', surface: 'light', accent: 'yellow' },
    media: {
      type: 'image',
      src: '/media/share2earn.webp',
      alt: { zh: 'share.genffy.com 具身智能周报站点首页', en: 'share.genffy.com embodied-AI weekly archive' },
    },
    links: [
      { label: { zh: '阅读在线周报', en: 'Read Digest' }, href: 'https://share.genffy.com/', primary: true },
    ],
  },
  {
    id: 'shiyi',
    name: { zh: 'shiyi（拾遗）', en: 'shiyi' },
    format: { zh: '本地知识库', en: 'Local Knowledge Base' },
    year: '2026',
    tagline: {
      zh: '自动汇总散落在 Claude Code、Codex、Gemini CLI 等工具里的 AI 对话，SQLite FTS5 全文检索，带一键隐私脱敏预览。',
      en: 'Aggregates AI chats scattered across Claude Code, Codex, Gemini CLI & friends into a local SQLite FTS5 knowledge base with one-click privacy redaction.',
    },
    outcome: { zh: 'SQLite FTS5 · 隐私脱敏预览', en: 'SQLite FTS5 · Privacy Preview' },
    role: { zh: '独立作者', en: 'Solo Creator' },
    summary: {
      zh: '本地 Claude Code / Codex / Gemini CLI / Antigravity / ZCode 会话自动同步，Web 端导出一条命令导入。所有记录落盘 ~/.shiyi/shiyi.db，支持全文检索、Markdown 导出及截图前一键隐私脱敏。',
      en: 'Automatically syncs local sessions from Claude Code, Codex, Gemini CLI, Antigravity, and ZCode into ~/.shiyi/shiyi.db. Full-text searchable, Markdown-exportable, and equipped with a Privacy Preview toggle for clean screenshots.',
    },
    highlights: [
      {
        zh: '无感自动同步：直接读取主流 AI 工具本地会话文件，无需手工导出',
        en: 'Auto-syncs local session files across major CLI and desktop AI tools',
      },
      {
        zh: '本地优先检索：SQLite + FTS5 全文引擎，个人知识库数据完全自持',
        en: 'Local-first SQLite FTS5 full-text engine with zero cloud lock-in',
      },
      {
        zh: '隐私预览模式：截图分享前自动用占位符隐藏会话文本与敏感路径',
        en: 'Privacy Preview redacts sensitive text, dates, and counts before screenshots',
      },
    ],
    stack: ['TypeScript', 'Rust', 'SQLite FTS5', 'Local-first'],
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
    id: 'gmgn-scraper',
    name: 'gmgn-scraper',
    format: { zh: '命令行工具 · Crypto', en: 'CLI Tool · On-chain' },
    year: '2024',
    tagline: {
      zh: '零框架 Node.js 命令行采集工具：从 gmgn.ai 抓取链上代币数据落盘本机，方便回测与链上复盘。',
      en: 'Zero-framework Node.js CLI scraper that pulls token data from gmgn.ai locally for on-chain analysis and review.',
    },
    outcome: { zh: '零框架 · 开箱即跑', en: 'Zero Framework · Local CLI' },
    role: { zh: '独立开发', en: 'Solo Developer' },
    summary: {
      zh: '为个人链上数据复盘编写的轻量命令行抓取工具。不引入重型框架，pnpm install 后直接 node index.js 即可把目标代币序列结构化拉取到本机。',
      en: 'A lightweight command-line scraper for pulling token metrics down to local storage for personal review and scripting — pnpm install, then node index.js.',
    },
    highlights: [
      {
        zh: '极简零框架：Node.js ≥ 18 直接运行，无多余运行时依赖',
        en: 'Zero-framework Node.js execution with minimal runtime surface',
      },
      {
        zh: '命令行优先：终端直出结构化数据，方便直接衔接下游脚本与看板',
        en: 'CLI-first output ready to pipe into downstream analysis scripts',
      },
      {
        zh: '本地可控：链上行情快照留存本机，随时二次过滤与复盘',
        en: 'Snapshots stay on your own machine for repeatable review',
      },
    ],
    stack: ['JavaScript', 'Node.js', 'CLI'],
    layout: { span: 'half', surface: 'dark', accent: 'red' },
    media: {
      type: 'terminal',
      title: 'zsh — gmgn-scraper',
      command: 'node index.js --chain sol --limit 20',
      lines: [
        '✔ session ready (Node.js runtime)',
        '→ pulling trending token feed from gmgn.ai...',
        '✔ exported structured snapshot -> ./data/tokens.json',
      ],
      footer: 'CLI · On-chain Data',
    },
    links: [
      { label: { zh: 'GitHub', en: 'GitHub' }, href: 'https://github.com/genffy/gmgn-scraper', primary: true },
    ],
  },
  {
    id: 'stegastamp-web',
    name: 'StegaStamp Web',
    format: { zh: 'Web 应用 · 深度学习', en: 'Web App · Deep Learning' },
    year: '2023',
    tagline: {
      zh: '把深度图像隐写模型 StegaStamp 做成浏览器交互工具：像裁剪照片一样框选区域嵌入肉眼不可见的超链接。',
      en: 'Interactive browser UI for StegaStamp (CVPR 2020): crop a photo region to encode invisible hyperlinks and decode them back on upload.',
    },
    outcome: { zh: '框选即编码 · Next.js + Flask', en: 'Crop to Encode · Next.js + Flask' },
    role: { zh: '独立开发', en: 'Solo Developer' },
    summary: {
      zh: '给 CVPR 2020 图像隐写模型 StegaStamp 打造的 Web 交互前端：像 cropperjs 一样框选水印区域并输入密文编码，上传物理拍摄照片即可解码；后端由 Flask 承担推理并在下载模型时校验 SHA-256。',
      en: 'A tactile browser front end for StegaStamp (CVPR 2020). Select the watermark area like cropperjs to encode a secret hyperlink, or upload a photograph to decode it. Inference runs behind a decoupled Python Flask API with SHA-256 verified weights.',
    },
    highlights: [
      {
        zh: '框选即编码：cropperjs 风格交互区域定位，直观验证物理拍照解码效果',
        en: 'Cropper-style region selection for encoding and verifying physical photos',
      },
      {
        zh: '前后端解耦：Next.js + TypeScript 交互界面与 Flask 推理服务独立部署',
        en: 'Clean split between the Next.js front end and Python Flask inference API',
      },
      {
        zh: '模型可信校验：下载脚本内置 SHA-256 哈希核验后再自动解压加载',
        en: 'Model download script verifies SHA-256 checksums before extraction',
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

  /*
   * ---------- 模板：工作项目 / 闭源脱敏项目（无公开截图时使用 `blueprint` 媒体类型）----------
   * 需要展示工作代表作或闭源系统时，取消注释并填入真实脱敏信息即可融入同一 Bento 网格：
   *
   * {
   *   id: 'work-workflow-platform',
   *   name: { zh: '多 Agent 编排与工作流中台', en: 'Multi-Agent Workflow Studio' },
   *   format: { zh: '工程实践 · 架构脱敏', en: 'Engineering · Desensitized' },
   *   year: '2026',
   *   tagline: {
   *     zh: '可视化编排画布与执行追踪台，支持流式回放、审批门禁与多模型路由。',
   *     en: 'Visual DAG orchestration canvas and trace studio supporting streaming replay and approvals.',
   *   },
   *   outcome: { zh: '12+ 业务线 · 60fps 画布内核', en: '12+ Teams · 60fps Canvas' },
   *   role: { zh: '前端架构负责人', en: 'Lead Frontend Architect' },
   *   note: {
   *     zh: '工作商业项目，界面已脱敏，仅展示核心架构与技术实践。',
   *     en: 'Commercial work project; UI redacted, architecture and approach summarized.',
   *   },
   *   summary: { zh: '背景与核心解法…', en: 'Context and architecture summary…' },
   *   highlights: [
   *     { zh: '亮点 1', en: 'Highlight 1' },
   *     { zh: '亮点 2', en: 'Highlight 2' },
   *   ],
   *   stack: ['TypeScript', 'React', 'DAG', 'SSE'],
   *   layout: { span: 'half', surface: 'light', accent: 'red' },
   *   media: {
   *     type: 'blueprint',
   *     kicker: 'SYSTEM ARCHITECTURE · DESENSITIZED',
   *     metric: '8w+ runs/day',
   *     nodes: [
   *       { step: '01', title: { zh: '多模型路由', en: 'Model Router' }, sub: 'Schema & Guard', accent: 'blue' },
   *       { step: '02', title: { zh: 'DAG 编排核', en: 'DAG Kernel' }, sub: '60fps · SSE', accent: 'red', focus: true },
   *       { step: '03', title: { zh: '回放与审批', en: 'Trace & Gate' }, sub: 'Human-in-Loop', accent: 'yellow' },
   *     ],
   *     footnote: { zh: '工作项目脱敏架构', en: 'Desensitized work case' },
   *   },
   *   links: [],
   * },
   */
];
