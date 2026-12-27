# 主站（genffy.com）Astro 现代架构重构与 Projects 作品集建设方案

> **文档用途**：面向执行 Agent / 开发者的完整落地契约与实施蓝图。涵盖双站边界、Astro 架构重构、全量存量内容迁移、Bento 多媒体 Projects 设计、纯 Workers Static Assets 严格 0 成本媒体规范（不接入 R2）以及验收门禁（DoD）。
>
> **本版修订要点**：
> 1. **微信分享相关功能彻底移除**：不迁移旧的 `jweixin` 分享逻辑，不实现 `/api/third-auth/wx/config`，CSP 中移除 `res.wx.qq.com`。
> 2. **内容结构按新架构重写**：不要求保留 Hugo 的目录/文件/frontmatter 形态；允许改写正文结构、选择 Markdown 或 MDX、统一 frontmatter。但**存量 URL 与页面最终展现形态（信息层级与核心交互）必须与现站一致**，由「URL 基线 + 渲染等价清单」双重门禁保障。
> 3. **路由基线补全**：纳入 `categories`、`series`、列表分页与 `/zh/` 别名语义；`/sitemap.xml` 改为标准单文件并保留旧语言 sitemap 兼容。
> 4. **工程与门禁补齐**：依赖版本显式锁定、`.node-version`、`.assetsignore` 迁移、CI 路由/媒体预算校验、保留现有部署安全头检查与部署门禁、GitHub 元数据同步的降级策略、Projects 可访问性要求。

---

## 1. 背景与双站职责边界

整个个人站点体系采用**双核同源、职责隔离**架构，全部运行在 Cloudflare 免费配额内：

| 站点 | 仓库 | 技术栈 | 核心承载内容 | 公共顶栏联动 |
| --- | --- | --- | --- | --- |
| **主站** `genffy.com` | `genffy/genffy`（**Public**，本仓库） | **Astro**（Content Collections + MDX 可选）+ Cloudflare Workers Static Assets | 1. 个人品牌首页<br>2. **非对称双语技术文章**（中英各自独立创作，Markdown/MDX + 素材）<br>3. **对称双语项目集 `/projects/`**（公开开源 + 私有/闭源代表作） | 顶栏提供 `文章`、`项目`、`片段`、**`分享 · 推荐`**、`关于` |
| **子站** `share.genffy.com` | `share2earn`（**Private** 独立仓库） | VitePress + 薄 Cloudflare Worker | 1. 《具身智能周报》长期档案<br>2. **AFF / 精选工具推荐体系**（VPN/跨境网络、VPS、AI 中转站等）及 `/go/:slug` 短链网关 | 详细方案已落盘于 `share2earn` 仓库的 `tools/aff-hub/PLAN.md` |

### 1.1 双站导航链接与上线顺序约定

- 主站顶栏 `分享 · 推荐` 的外跳目标与子站保持一致，以 `share2earn/tools/aff-hub/PLAN.md` §1 为准：
  - `/picks` 尚未上线时：指向 `https://share.genffy.com/`（现有周报首页）；
  - `share2earn` 阶段一 `/picks` 上线并验证后：统一改为 `https://share.genffy.com/picks`。
- **依赖顺序**：`share2earn` 阶段一（`/picks`）必须先于主站顶栏切换到 `/picks` 上线。主站重构发布时不在本仓库内创建 `/picks` 页面。

### 1.2 安全与隐私红线

- 本仓库 `genffy/genffy` 为 **GitHub 公开仓库**。录入私有项目（`visibility: 'private'`）时，只展示对外可公开的产品定位、脱敏架构流向图、战果指标与线上公开地址，**严禁泄露私有仓库内部敏感代码、密钥或未脱敏业务数据**。
- 任何写入 `public/`、`src/` 的内容都会进入公开构建产物。不要假设「私有仓库」等于「构建后不公开」——凡是被 `public/` 拷贝或被组件 import 的数据都会公开。

---

## 2. 多媒体存储决策：不接入 Cloudflare R2，纯静态资产严格 0 成本方案

**架构决策**：**明确暂不接入 Cloudflare R2**（也不引入任何第三方付费 OSS/图床依赖），全站多媒体统一依托现有的 **Cloudflare Workers Static Assets Free** + 严格的本地素材体积规范。

### 2.1 为什么不接入 R2？
1. **消除账单敞口与运维复杂度**：开通 R2 必须绑定支付方式且无硬性消费熔断开关，还需额外维护子域名绑定与防刷 Cache Rules；
2. **现有 Workers Static Assets 免费配额完全够用**：单文件上限 **25 MiB**、总文件上限 **20,000 个**，且**静态请求次数与全球出口带宽永久免费、不限量**，不存在任何超额计费可能。

### 2.2 纯静态严格 0 成本素材规范（防 Git 仓库膨胀）

为兼顾“零成本直出”与“Git 仓库长期轻量”，按媒体体量分三档处理：

1. **截图与封面海报（`public/images/`、`public/media/` 或文章旁置图片）**：
   - 统一使用 **WebP / AVIF / SVG**，单张体积控制在 **50 KB ~ 300 KB**。
   - **注意**：`public/` 下的图片由浏览器原样直出，**不走 Astro `<Image />` 构建期优化**。存量 `/images/...` 绝对路径图片保持原样迁移，不作转换；确实需要构建期优化的**新图**才放入 `src/assets/` 并通过 `import` + `<Image />` 使用（此时 URL 会带哈希，不适用于需要稳定 URL 的存量引用）。
2. **Projects 卡片 Hover 循环微视频（`public/media/*.webm` / `*.mp4`）**：
   - 仅截取最核心交互的 **5 ~ 8 秒**，去除音轨（`-an`），单文件严格控制在 **≤ 1.5 MB**（20 个带微视频的项目总增量也不超过 30 MB）。
   - 参考本地压制命令（供日常添加新项目素材使用）：
     ```bash
     # 输出轻量无声 WebM（通常 400KB ~ 1.2MB）
     ffmpeg -i raw.mov -t 6 -vf "scale='min(1280,iw)':-2,fps=24" -an -c:v libvpx-vp9 -crf 34 -b:v 0 public/media/demo.webm
     ```
   - 体积与数量约束由 CI 脚本 `scripts/check-media.mjs` 强制校验（见 §6.4），不依赖人工自觉。
3. **长演示视频（>15 秒或带声音完整讲解）**：
   - **严禁将几十 MB 的长视频直接提交进 Git 仓库**；
   - 统一上传至 Bilibili / YouTube，在 Projects 详情抽屉（`embedUrl` 字段）或文章内通过 `<iframe>` 嵌入（现有 `public/_headers` 的 CSP 已配置 `frame-src https:`，与存量文章内嵌 Bilibili 播放器完全一致）。
4. **代码实现约束**：
   - 无需设计 `PUBLIC_MEDIA_BASE_URL` 等对象存储环境变量抽象；所有本地图片与微视频直接使用根相对路径（`/images/...`、`/media/...`），保持 `public/_headers` 现有同源安全边界最简。

---

## 3. 目标工程目录结构（Astro）

```text
genffy/
├── .node-version                     # 24（与 share2earn 一致，CI 用 node-version-file 读取）
├── astro.config.mjs                 # site: 'https://genffy.com', outDir: './dist', build.format: 'directory', MDX & Shiki 双主题
├── tsconfig.json
├── package.json                     # 显式锁定 astro、@astrojs/mdx、@astrojs/rss、wrangler@4.150.0 的具体版本
├── pnpm-lock.yaml                   # 必须提交
├── wrangler.json                    # compatibility_date 锁定 "2026-10-13", assets.directory 指向 "./dist"
├── public/                          # 静态输入目录（原 Hugo 的 static/ 迁入此处，由 Git 跟踪）
│   ├── _headers                     # 保留 HSTS / CSP / 安全响应头；移除微信相关源并更新注释（见 §4.3）
│   ├── .assetsignore                # 原样保留：排除 .DS_Store / .gitkeep 等不部署文件
│   ├── brand/                       # 品牌图标、favicon、og-default.jpg、wx-share-300.jpg
│   ├── images/                      # 存量文章图片（保持 /images/... 绝对路径 100% 兼容）
│   └── media/                       # 新增：Projects 封面海报与轻量微视频预览
├── docs/
│   └── url-baseline.txt             # 迁移前从现站构建产物提取的存量 URL 基线（供 CI 路由回归比对）
├── scripts/
│   ├── fork-sync.sh                 # 原样保留（配合 .github/workflows/sync-forks.yml）
│   ├── build-url-baseline.mjs       # 从旧 public/ 产物提取全部存量 HTML/端点 URL 写入 docs/url-baseline.txt
│   ├── check-routes.mjs             # 对比 dist/ 与 docs/url-baseline.txt，缺失路由立即失败
│   ├── check-media.mjs              # 校验 public/media 体积/数量预算与禁止的超长视频文件
│   └── sync-github-projects.mjs     # 抓取公开项目 stars/language/pushedAt 写入 src/data/github-cache.json
└── src/
    ├── content.config.ts            # Astro Content Layer 定义：postsZh, postsEn, pagesZh, pagesEn
    ├── content/
    │   ├── posts/
    │   │   ├── zh/                  # 中英文章（可按新架构重新组织目录/正文/frontmatter，见 §4.3）
    │   │   └── en/
    │   └── pages/
    │       ├── zh/                  # about.md、snippet/index.md（可改写为 .md/.mdx/组件）
    │       └── en/
    ├── config/
    │   └── site.ts                  # 站点常量、公共顶栏导航、社交图标（含小红书自定义 SVG）
    ├── lib/
    │   ├── content.ts               # 文章查询、已发布过滤（draft/date）、排序、上下篇
    │   └── taxonomy.ts              # tag/category/series URL 规范化与聚合
    ├── data/
    │   ├── projects.ts              # 中英双语单数据源 Projects 定义（Featured Bento + Archive）
    │   └── github-cache.json        # 公开 GitHub 仓库静态元数据缓存（避免客户端请求 api.github.com 违反 CSP）
    ├── styles/
    │   ├── tokens.css               # 原 assets/css/extended/00-gf-tokens.css（--gf-* 品牌色板，禁止手改色值）
    │   └── global.css               # 暖纸浅色 / 湿沥青暗色映射、顶部 4px 红黄蓝比例条、排版、Bento 与抽屉样式
    ├── layouts/
    │   ├── BaseLayout.astro         # SEO/OG/Twitter/Canonical、防闪烁暗色切换、Mermaid 按需加载
    │   └── PostLayout.astro         # 文章阅读页：阅读时长、封面、TOC 目录、代码复制按钮、上下篇、GitHub 编辑链接、Giscus 评论
    ├── components/
    │   ├── Header.astro             # 公共顶栏（含 Projects 与 Share 外链入口、搜索、主题切换、智能中英切换）
    │   ├── Footer.astro
    │   ├── PostCard.astro
    │   ├── Giscus.astro
    │   ├── TaxonomyPages.astro      # 标签/分类/系列索引与聚合列表（含分页）
    │   └── projects/
    │       ├── ProjectsView.astro   # Projects 主视图：筛选栏 + Bento 橱窗 + 详情抽屉 Drawer + 紧凑归档表
    │       └── PreviewStage.astro   # 4 种原生媒体预览容器（Browser / Architecture SVG / Terminal / Video）
    └── pages/                       # 路由层（100% 覆盖存量 URL + 新增 /projects/ 与 /en/projects/）
```

**版本与运行时约束**：
- `package.json` 必须显式写出 `astro`、`@astrojs/mdx`、`@astrojs/rss`、`wrangler` 的精确版本（`wrangler` 固定 `4.150.0`），并提交 `pnpm-lock.yaml`。Content Layer、endpoint、`<Image />` 等 API 以所锁定的 Astro 主版本为准，不得在实施时临时升大版本。
- 新增 `.node-version`（`24`），`deploy-site.yml` / `ci.yml` 使用 `node-version-file: .node-version`。
- 包管理器继续使用 `packageManager` 字段声明的 pnpm 版本。

---

## 4. 存量路由与兼容性硬约束（迁移不得破坏）

### 4.0 URL 基线快照（硬门禁）

迁移第一步、在清空旧 `public/` 之前，必须执行以下操作并提交：

1. 用当前 Hugo 站点产物（或重新 `hugo --minify` 到临时目录）生成 `docs/url-baseline.txt`：收录全部可访问的 HTML 页面路径（含 `categories`、`series`、`tags`、`archives`、`search`、`page/N` 等）以及既有机器端点（sitemap/RSS/JSON/security.txt/robots.txt）。
2. `scripts/check-routes.mjs` 在 CI 中把 `dist/` 产出的最终 URL 与基线逐条比对，**任何基线路径缺失即失败**（新增路由允许）。
3. URL 基线反映的是「对外 URL 契约」，不是 Hugo 目录结构。内容文件如何组织不受基线约束。

### 4.1 页面路由对照表

| 路由路径 | 来源 / 说明 | 关键注意事项 |
| --- | --- | --- |
| `/` | 中文首页 | 保留头像硬红阴影（`8px 8px 0 var(--gf-red)`）、副标题、社交图标；快捷入口新增「项目」并展示精选项目与近期文章 |
| `/zh/` | 中文首页别名 | **⚠️ `deploy-site.yml` 冒烟必检 `/zh/` 返回 HTTP `200`**。现站为 `<link rel=canonical href=https://genffy.com/>` + meta refresh 的别名页：新站保持**重定向到 `/` 的别名语义**（不要渲染重复首页），且该路径必须可返回 200 |
| `/en/` | 英文首页 | 对应英文 Profile 与近期英文内容/精选项目 |
| `/projects/`、`/en/projects/` | **新增**：双语项目集 | 由同一份 `src/data/projects.ts` 驱动中英双语渲染 |
| `/posts/`、`/en/posts/` | 文章列表页 | `deploy-site.yml` 冒烟必检 `/posts/` 为 `200`；分页 `/posts/page/[page]/`、`/en/posts/page/[page]/`（含 `/page/1/`） |
| `/posts/[...slug]/` | 中文文章详情 | 必须使用剩余参数 `[...slug]`，确保嵌套路径 `/posts/202504/git-multi-account-manage/` 与平铺路径 `/posts/sse-what-why-how/` 同时原样可访问 |
| `/en/posts/[...slug]/` | 英文文章详情 | 确保 `/en/posts/202504/git-multi-account-manage/` 与 `/en/posts/mac-failed-to-install-playwright-chromium/` 原样可访问 |
| `/archives/`、`/en/archives/` | 按年份/月份时间线归档 | 各自聚合对应语言的已发布文章 |
| `/tags/`、`/tags/[tag]/`、`/tags/[tag]/page/[page]/`<br>`/en/tags/`、`/en/tags/[tag]/`、`/en/tags/[tag]/page/[page]/` | 标签索引与聚合页 | Tag URL 规范化：`tag.trim().toLowerCase().replace(/\s+/g, '-')`（如 `git 配置` → `/tags/git-配置/`），中文段按 URL 编码输出；以 `docs/url-baseline.txt` 实际目录名为准逐一校验 |
| `/categories/`、`/categories/[category]/`、`/categories/[category]/page/[page]/`<br>`/en/categories/`、`/en/categories/[category]/`、`/en/categories/[category]/page/[page]/` | **存量必须有**：分类索引与聚合页 | 现站存在 `/categories/自动化/`、`/categories/front-end/`、`/en/categories/git/` 等；规范化规则同 Tag（`Developer Tools` → `developer-tools`） |
| `/series/`、`/series/[series]/`、`/series/[series]/page/[page]/`<br>`/en/series/`、`/en/series/[series]/`、`/en/series/[series]/page/[page]/` | **存量必须有**：系列索引与聚合页 | 现站存在 `/series/git/`、`/series/rag系列/`、`/en/series/web-develop/` 等；双语系列名各自按语言规范化 |
| `/search/`、`/en/search/` | 站内搜索页 | 客户端请求同源 `/index.json` 与 `/en/index.json` 检索，不引入第三方搜索外链以遵守 `connect-src 'self'` |
| `/snippet/`、`/en/snippet/` | 代码片段页 | 来自现站 `content/{zh,en}/snippet/index.md` |
| `/about/`、`/en/about/` | 关于页 | 来自现站 `content/{zh,en}/about.md` |
| `/404.html` | 自定义 404 页 | 配合 `wrangler.json` 的 `"not_found_handling": "404-page"` |

> 分页规则沿用现站：每页 10 篇，`/page/1/` 必须可访问（现站列表、分类、系列、标签聚合页均存在 `page/1/`）。若某个分类法未来的文章数不足以产生多页，只需保证 `page/1/` 存在即可。

### 4.2 机器可读端点与线上特性基线

1. **`/sitemap.xml`（⚠️ 冒烟必检 200）**：
   - `deploy-site.yml` 直接 `curl https://genffy.com/sitemap.xml` 校验 `200`。
   - **不要**仅依赖 `@astrojs/sitemap`（它默认只生成 `sitemap-index.xml` 和 `sitemap-0.xml` 会导致 `/sitemap.xml` 404）。直接编写 `src/pages/sitemap.xml.ts` 输出包含全站正式路由的标准单文件 XML（`lastmod` 取 frontmatter date）。
   - 现站存在 `/en/sitemap.xml`、`/zh/sitemap.xml`（sitemapindex 的子项）。用 `public/_redirects` 或对应 endpoint 将这两个旧地址指向 `/sitemap.xml`（或各自输出有效 sitemap），避免旧链接 404。
2. **`/.well-known/security.txt`（⚠️ 冒烟必检 200）**：
   - 每次构建动态计算当前 UTC 时间 `+364 天` 作为 `Expires`（RFC 9116 ISO 格式），其余字段与原 `layouts/home.securitytxt.txt` 完全一致（含 `Contact`、`Preferred-Languages` 与两条 `Canonical`）。
   - **Astro 对 `src/pages/.well-known/` 点目录的扫描行为随版本而异，必须实测**：若 `src/pages/.well-known/security.txt.ts` 能生成 `dist/.well-known/security.txt` 则采用；否则改为在 `astro.config.mjs` 的构建结束钩子/自定义集成里写入 `dist/.well-known/security.txt`（或构建前生成到 `public/` 占位）。构建验收必须确认该文件存在且非空。
3. **RSS 订阅源（`/index.xml`、`/posts/index.xml`、`/en/index.xml`、`/en/posts/index.xml`）**：
   - **⚠️ Follow (Folo) 认证保留**：`content/zh/posts/rss-verify.md` 正文内含有 `feedId:76154346478005248` 认证文本。生成 RSS 时，每条 `<item>` 的 `<description>`（或 `content`）在 frontmatter `description` 为空时**必须提取正文纯文本摘要/全文输出**，绝不能输出空字符串，否则会导致 Follow 订阅源所有权掉线。
   - 若正文改写导致认证文案所在文件变化，也必须保证 `dist/index.xml` 仍包含该 `feedId`。
4. **`robots.txt`**：
   - 现站由 Hugo `enableRobotsTXT: true` 生成，内容为 `User-agent: *`、`Disallow:`、`Sitemap: https://genffy.com/sitemap.xml`。新站由 `src/pages/robots.txt.ts` 生成相同内容（确保 `Sitemap` 行存在）。
5. **站内搜索索引 `/index.json`、`/en/index.json`**：
   - 固定 schema 数组：`{ title, permalink, summary, content }`，`content` 截断到 2000 字符以内（避免整站全文重复膨胀）；仅收录已发布文章，排除搜索页、404、别名页与草稿。
   - 搜索页实现须与 schema 一致，且完全走同源请求（`connect-src 'self'`）。
6. **非对称双语切换规则**：
   - 文章（Posts）中英文各自独立维护。在文章详情页点击顶栏语言切换时：若目标语言集合中存在完全相同的 `slug`（例如 `202504/git-multi-account-manage`），直接跳至对应译文；若不存在，则平滑跳至目标语言的文章列表（`/en/posts/` 或 `/posts/`），避免跳出 404。
   - 其余对称页面（首页、Projects、归档、标签/分类/系列、搜索、片段、关于）执行 1:1 路径互跳。
7. **Giscus 评论参数**：
   - 原 `layouts/partials/comments.html` 的 Giscus 参数（`repoId: R_kgDOGy7SMg`, `categoryId: DIC_kwDOGy7SMs4CXDiJ`, `mapping: pathname`）保留在文章详情底部，并与页面明暗主题切换联动。
   - `mapping: pathname` 依赖 URL 与旧站逐字一致（末尾斜杠、大小写）。迁移后抽查代表性文章的评论线程是否沿用旧 thread。

### 4.3 内容模型与「渲染等价」硬约束

**允许的自由度**：存量文章与页面**不必沿用 Hugo 的目录、文件名、frontmatter 字段命名或正文来源结构**。可以按新架构统一改写 frontmatter 与 Schema，可以把特殊页面改写为 Astro 组件/页面，可以在 Markdown 与 MDX 之间自由选择或混用。

**不可突破的底线**：

1. **URL 不变**：每篇存量文章的最终 URL 与 §4.0 基线一致（slug/目录结构变化须由迁移脚本映射，保证产物路径一致）。
2. **页面展现形态等价**：存量页面的信息层级、核心内容块与交互保持一致（详见下方检查清单）。允许品牌视觉与新增入口（Projects、Share 导航）按本方案调整，但不得丢失既有功能块。

#### 4.3.1 Frontmatter / Content Schema 规范

`src/content.config.ts` 的 Zod Schema 必须按存量 frontmatter 的**全部实际形态**定义，或由迁移脚本统一改写为新形态：

- `cover` 在现站是对象：`{ image: string, alt?: string, caption?: string, relative?: boolean }`（见 `sse-what-why-how.md` 等）。若改写为字符串/统一结构，迁移脚本必须无损转换，且封面渲染一致。
- `tags`、`categories`、`series` 均为字符串数组；存在空字符串 tag（`mckinsey-structured-thinking.md` 的 `tags` 末尾 `""`），Schema 必须过滤空值。`series` 可为空数组。
- `description` 可能缺失或为 `""`（YAML `null`），统一转换为空串 `""`。
- `draft`、`date`（ISO 带时区）、`author`、`ShowToc`、`TocOpen` 等保留或映射。
- **草稿/未来文章过滤**：Hugo 的 `buildDrafts/buildFuture/buildExpired: false` 必须显式复现——查询层只输出 `draft === false` 且 `date <= now` 的文章，禁止草稿进入列表、RSS、sitemap、搜索索引。
- `content/zh/posts/_index.md` 等 Hugo section 元数据不应作为文章发布；改为新架构的列表页配置（标题、描述）。

#### 4.3.2 Markdown / MDX / 裸 HTML

- 正文含原生 HTML 的存量文章（如 `how-ordinary-people-can-change-their-destiny.md` 的 `<iframe src="//player.bilibili.com/...">`，建议顺手改为 `https://player.bilibili.com/...`；`about.md` 的 `<a href=... target="_blank">`）。
- 若使用 `.mdx`：必须保证裸 HTML 在 MDX 下可编译（必要时改写为 JSX 属性、修复未闭合标签/HTML 注释，或封装为组件），且最终输出的 DOM 行为不变（iframe 可播放、链接新窗口打开）。
- 若保持 `.md`：Astro Markdown 默认保留原生 HTML，可直接渲染。
- 混合使用是允许的；但 CI 构建必须零报错，抽查含 iframe/HTML 的页面渲染结果。

#### 4.3.3 渲染等价检查清单（代表性页面逐项核对，明暗两套主题）

- **首页**（`/`、`/zh/` 别名、`/en/`）：Profile 模式下的头像硬红阴影、标题与副标题、社交图标（含小红书 SVG）、快捷按钮（归档/标签）、近期文章列表；新增项目入口与精选项目。
- **文章列表**（`/posts/`、`/en/posts/`）：卡片信息层级（标题、日期、摘要/阅读时长、封面/缩略图、标签）、分页控件、RSS 入口。
- **文章详情**：标题、日期/作者/阅读时长、封面图、目录（TOC，适用时）、正文排版与中英文混排、代码块高亮（双主题）+ 复制按钮、图片显示、内嵌 iframe 播放、上下篇导航、面包屑、编辑链接（指向新仓库内容路径，如 `https://github.com/genffy/genffy/tree/main/src/content/posts/zh/...`）、Giscus 评论区、RSS 入口。
- **归档**（`/archives/`）：按年/月分组的时间线，条目可点击。
- **标签 / 分类 / 系列**：索引页与聚合列表页（含分页），URL 与基线一致。
- **搜索**（`/search/`）：输入查询返回同源索引结果。
- **片段 / 关于**：正文渲染、原生 HTML 链接、目录行为。
- **404**：自定义 404 页面；随机不存在路径返回 404 且带安全响应头。
- 暗色/亮色切换无闪烁，主题切换后 Giscus 主题联动。

执行 Agent 需在迁移完成后，对上述每类页面在亮/暗两套主题下做截图对比（旧站产物 vs 新站 `wrangler dev`），确认信息块无缺失后再勾选 DoD。

#### 4.3.4 功能削减与移除项（明确不做）

- **微信内分享功能彻底删除**：不移植 `layouts/partials/extend_footer.html` 中的 `jweixin-1.6.0.js` 加载、`wx.config`、`/api/third-auth/wx/config` 调用；不实现该 API；不保留 `res.wx.qq.com` 相关逻辑。
- `public/_headers` 同步清理：`script-src` 移除 `https://res.wx.qq.com`，更新文件顶部注释（去掉微信 JS-SDK 与 PaperMod/Hugo 说明，改为 Astro 时代说明）。
- 保留 **Mermaid 按需加载**逻辑：仅页面包含 Mermaid 代码块时才从 `cdn.jsdelivr.net` 动态 import 渲染；同时兼容 `.language-mermaid` 与 Shiki 输出的 `pre[data-language="mermaid"]`。
- 保留 `_headers` 其余安全响应头（HSTS 不含 `includeSubDomains`、X-Content-Type-Options、X-Frame-Options、Referrer-Policy、Permissions-Policy、CSP、frame-ancestors 等）。

---

## 5. Projects 模块详细设计规格（Bento 橱窗 + 原生预览容器 + 归档表）

为同时解决“重磅作品视觉冲击力”与“小项目/无截图项目/闭源私有项目低成本持续收录”的矛盾，`/projects/`（及 `/en/projects/`）采用**单数据源驱动的双层叙事结构**：

### 5.1 第一层：Featured Bento Showcase（精选代表作，3~6 项）

- **非对称网格布局**：桌面端 2 列或 3 列 Bento Grid，支持跨列横卡（`2x1`）、竖卡（`1x2`）与标准卡（`1x1`），移动端自动折叠为单列。
- **4 类原生预览容器（`PreviewStage.astro`）**：
  1. **`browser`（Web 应用 / 浏览器扩展）**：极简浏览器顶栏（圆点 + 域名栏 + 在线/归档状态点），内部承载高清 WebP 截图；若暂未配图可渲染结构化 UI 示意卡；配置 `video` 字段后支持**鼠标 Hover（或视口聚焦）平滑淡入静音循环短片**（无笨重播放控件条）。
  2. **`architecture`（专为私有 / 闭源 / 后端管线设计）**：无需暴露涉密业务界面，用品牌色（`--gf-red`、`--gf-yellow`、`--gf-blue`）渲染结构化流水线节点图，配合 **`Private · 生产运行中`** 徽章与结果指标（如交付频次、处理规模），让闭源项目同样具备强说服力。
  3. **`terminal`（CLI / 爬虫 / SDK / 脚本）**：深色湿沥青（`--gf-asphalt-deep`）终端外框，展示典型命令行调用与高亮输出日志，免除强行给命令行工具截图的尴尬。
  4. **`video`（硬件 DIY / 具身智能真机实验）**：取景器风格容器，带模式角标、遥测参数胶囊（如 `ESP8266 · PWM 25kHz`）、首帧海报与 Hover 循环微视频预览。
- **点击展开详情抽屉（Interactive Detail Drawer / `<dialog>`）**：
  - 点击任意精选卡片，使用原生 `<dialog>` 滑出详情面板（支持 `Esc` 与遮罩点击关闭，零外部重依赖）：展示多图轮播 / 本地短片或外嵌长视频（Bilibili / YouTube `embedUrl`）、项目背景摘要、3 条核心架构亮点（`highlights`）、完整技术栈标签，以及直达按钮（`Live Demo` / `GitHub Repo` / `关联技术文章`）。

### 5.2 第二层：Compact Archive Table（全量紧凑归档区）

- 位于精选橱窗下方，按年份倒序单行紧凑展示其余所有开源实验、早期作品与小工具：`年份 | 项目名称 + Public/Private 徽章 | 一句话双语简介 | 主要技术栈 | ★ Stars | Demo / Repo / 文章链接`。
- **低维护心智**：以后周末随手写个新脚本或实验仓库，无需做封面图，只需在 `src/data/projects.ts` 追加几行对象即可同时更新中英双语页面。

### 5.3 顶部多维即时筛选器

- 纯原生轻量 JS + `data-domain` / `data-visibility` 属性过滤（0 外部框架体积）：
  - 可见性筛选：`全部 All` / `开源 Public` / `私有 Private`
  - 领域筛选：`具身智能 & AI` / `Crypto & 链上` / `开发工具 & Web` / `硬件 & IoT`
- 筛选按钮使用 `aria-pressed` 表达选中状态；筛选无结果时给出空状态提示。

### 5.4 交互可访问性与性能

- 微视频统一属性：`muted playsinline loop preload="none"`，无音轨；在 `prefers-reduced-motion: reduce` 下不自动播放（仅显示海报）；移动端/触屏不启用 Hover 自动播放。
- `<dialog>` 需实现：打开后焦点移入、`Esc`/遮罩关闭、关闭后焦点回到触发卡片、`aria-labelledby`；抽屉内容（视频 iframe）关闭时停止加载或暂停。
- 微视频/图片懒加载（`loading="lazy"`、微视频在进入视口或 Hover 后才加载）。
- 媒体预算硬校验（`scripts/check-media.mjs`）：`public/media` 单文件 ≤ 1.5 MB（长视频禁止入库）、总量 ≤ 30 MB、总文件数不突破 Workers Files 上限的安全余量（如 < 20,000 校验与告警）；不满足则 CI 失败。

### 5.5 构建期 GitHub 元数据静态同步

- 编写 `scripts/sync-github-projects.mjs`：读取 `src/data/projects.ts` 中的公开仓库清单（不依赖脆弱的正则扫描——推荐把 `repo: 'owner/name'` 清单拆成机器可读的 `src/data/projects.repos.json`，或由 Node 24 动态 import 该模块读取导出数组），通过 GitHub REST API 拉取 `stargazers_count`、`language`、`pushed_at`、`archived` 写入 `src/data/github-cache.json`。
- 构建期静态注入卡片与归档表，**浏览器端零跨域 API 请求**，既不触碰 60 次/小时匿名限流，也无需放宽 `public/_headers` 的 `connect-src 'self'`。
- 健壮性要求：
  - `GITHUB_TOKEN` 可选（CI 中传入 `secrets.GITHUB_TOKEN` 提升限流）；无 token 或 API 失败时**不得失败构建**，直接沿用已提交的 `src/data/github-cache.json`；
  - 私有仓库/404/已改名仓库跳过并保留旧缓存；
  - `package.json` 定义 `"sync:github": "node scripts/sync-github-projects.mjs"`；
  - `github-cache.json` 随部署流程更新（部署前运行 `pnpm sync:github` 失败降级），可另加定时 workflow 刷新缓存并提交，具体策略在实施时二选一并写入注释。

---

## 6. 部署管线与 Wrangler 迁移清单

1. **基线快照与目录切换（顺序不可颠倒）**：
   - 先从现站构建产物生成 `docs/url-baseline.txt`（见 §4.0），再清空旧 `public/`。
   - 先修改 `.gitignore`：移除 `public` 忽略项，新增忽略 `dist/`、`.astro/`；然后才把 `static/*` 迁入 `public/` 并纳入 Git 跟踪。`static/*` 必须包含 `_headers`、`.assetsignore`、`brand/`、`images/`（`.assetsignore` 决定 `.DS_Store` 等不被上传，不可遗漏）。
2. **`wrangler.json` 关键配置**：
   - 保持 `wrangler` 版本锁定 `"4.150.0"`；
   - **⚠️ `compatibility_date` 必须保持 `"2026-10-13"`**（`wrangler@4.150.0` 内置 workerd 上限为该日期，写成更新日期会导致本地 `npx wrangler dev` 启动报错）；
   - `assets.directory` 从 `"./public"` 改为 `"./dist"`；
   - 保留 `env.preview` 与 `package.json` 的 `deploy:preview` 脚本。
3. **清理历史遗留依赖与子模块**：
   - 移除 `themes/PaperMod` Git 子模块（`git rm -f themes/PaperMod` 并删除 `.gitmodules`）；
   - 移除废弃的 `config.yaml`、`.hugo_build.lock`、`archetypes/`、`layouts/`、`assets/`、`content/`（迁移完成后）、`.husky/`（其 pre-commit 仅执行已废弃的 `npm run static`）、`scripts/upload.mjs` 以及 `package.json` 中不再使用的 `ali-oss`、`dotenv`、`fast-glob`、`husky`；同时删除 `package.json` 里的 `hsk` 脚本。
4. **更新 GitHub Actions**：
   - `.github/workflows/deploy-site.yml`（保留 `vars.SITE_DEPLOY_ENABLED == 'true'` 门禁、`environment: site-production`、`concurrency`、最小 `permissions`）：
     - `actions/checkout@v5` 去除 `submodules: recursive`；
     - 移除 `peaceiris/actions-hugo` 步骤；Node.js 使用 `.node-version`（24）；
     - 构建命令由 `hugo --minify` 改为 `pnpm build`（可选前置运行 `GITHUB_TOKEN=${{ secrets.GITHUB_TOKEN }} pnpm sync:github`，失败降级用缓存）；
     - 保留原有 `Check security.txt and security headers` 步骤（含重试逻辑）；
     - 线上 Smoke Check 列表扩充为：`"/" "/sitemap.xml" "/zh/" "/posts/" "/projects/" "/en/projects/"`，并增加 `/non-existent-page` 返回 404 且带安全响应头的检查。
   - `.github/workflows/go.yml`：重命名或改造为 `ci.yml`，在 PR 与 Push `main` 时执行：
     1. `pnpm install --frozen-lockfile`；
     2. `pnpm build`（零报错、零警告）；
     3. `node scripts/check-routes.mjs dist docs/url-baseline.txt`（路由基线校验）；
     4. `node scripts/check-media.mjs`（媒体预算校验）。
   - `.github/workflows/sync-forks.yml` 与 `scripts/fork-sync.sh`：**原样保留不动**。

---

## 7. 执行 Agent 分步落地步骤与验收标准（DoD）

执行 Agent 接手后请严格按以下顺序实施并逐项核验：

- [ ] **Step 0 — URL 基线快照**：从当前 Hugo 构建产物生成 `docs/url-baseline.txt`（含全部 HTML 页面、分类/系列/分页与机器端点），提交后再动其他文件。
- [ ] **Step 1 — 资源与内容搬迁**：
  - 按 §6.1 顺序更新 `.gitignore` → 清空旧 `public/` → 将 `static/*`（含 `_headers`、`.assetsignore`、`brand/`、`images/`）移入 `public/`；
  - 将 `content/{zh,en}/posts` 与 `about.md`、`snippet/index.md` 迁入 `src/content/`，可按新架构改写 frontmatter/正文/MDX，但必须满足 §4.3 的 URL 与渲染等价约束；
  - 将 `00-gf-tokens.css` 迁入 `src/styles/tokens.css`；清理 Hugo 旧目录与 `PaperMod` 子模块。
- [ ] **Step 2 — Astro 底座与品牌样式搭建**：初始化 `package.json`（锁版本）、`.node-version`、`astro.config.mjs`、`tsconfig.json`、`wrangler.json`、`src/content.config.ts`；实现基于 `--gf-*` 品牌变量的全局样式（含顶部 4px 红黄蓝比例条、明暗主题无闪烁切换、响应式公共顶栏）。`public/_headers` 移除 `res.wx.qq.com` 并更新注释。
- [ ] **Step 3 — 存量全部路由与机器端点对齐**：实现首页（`/`、`/zh/` 别名、`/en/`）、文章列表与分页、`[...slug]` 详情、归档、标签/分类/系列索引与聚合（含分页）、搜索（含 `/index.json`、`/en/index.json`）、代码片段、关于、404、RSS（四份，含正文摘要保障 Follow 认证不掉线）、`/sitemap.xml`（含旧语言 sitemap 兼容）、`/robots.txt`、`/.well-known/security.txt`。
- [ ] **Step 4 — Projects Bento 作品集实现**：录入 `src/data/projects.ts` 与 `github-cache.json` + `scripts/sync-github-projects.mjs`；实现 4 种 `PreviewStage` 容器、Hover 微视频预览（含可访问性与 `prefers-reduced-motion`）、原生 `<dialog>` 详情抽屉、多维筛选器与底部紧凑归档表。
- [ ] **Step 5 — 本地全链路构建与 Wrangler Runtime 验收（必须全部通过才算完成）**：
  1. `pnpm build` 零报错、零警告产出 `dist/`；
  2. 检查 `dist/_headers`、`dist/.well-known/security.txt`、`dist/sitemap.xml`、`dist/index.xml`、`dist/posts/index.xml`、`dist/en/index.xml`、`dist/en/posts/index.xml`、`dist/index.json`、`dist/en/index.json`、`dist/404.html` 均存在且非空；
  3. 检查 `dist/index.xml` 中包含 `feedId:76154346478005248`；
  4. 运行 `node scripts/check-routes.mjs dist docs/url-baseline.txt` 全部通过（`categories`/`series`/分页/分类法页均覆盖）；
  5. 运行 `node scripts/check-media.mjs` 通过；
  6. 启动 `npx wrangler dev --port 8787`，使用 `curl -I` / `curl -s` 逐个验证以下路径均返回 `200`：
     - `/`、`/zh/`（别名重定向到 `/` 且最终 200）、`/en/`
     - `/projects/`、`/en/projects/`
     - `/posts/`、`/posts/page/1/`、`/posts/202504/git-multi-account-manage/`、`/posts/sse-what-why-how/`
     - `/en/posts/`、`/en/posts/page/1/`、`/en/posts/202504/git-multi-account-manage/`、`/en/posts/mac-failed-to-install-playwright-chromium/`
     - `/archives/`、`/tags/`、`/tags/git-配置/`、`/categories/`、`/categories/自动化/`、`/series/`、`/series/git/`、`/en/series/web-develop/`、`/search/`、`/snippet/`、`/about/`
     - `/robots.txt`、`/sitemap.xml`、`/index.xml`、`/.well-known/security.txt`
     - 随机不存在路径 `/non-existent-page` 返回 `404` 且附带安全响应头（`Content-Security-Policy`、`Strict-Transport-Security`）；
  7. 校验响应头 CSP 已不含 `res.wx.qq.com`、`cdn.jsdelivr.net`/`giscus.app` 仍保留；源码全局搜索确认无 `jweixin`/`third-auth` 残留；
  8. 按 §4.3.3 渲染等价清单抽查代表性页面（明/暗主题），确认信息块无缺失、iframe 可播放、TOC/代码复制/评论/Giscus 路径与编辑链接均正常。
