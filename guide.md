# dev guide

Personal site [genffy.com](https://genffy.com): Astro 7 (static) + Cloudflare Workers Static Assets, 严格 0 成本。
路由回归基线见 `docs/url-baseline.txt`。

## requirement

- Node.js `24`（`.node-version`，mise 自动读取）+ pnpm（版本在 `package.json` 的 `packageManager`）

```shell
pnpm install
pnpm dev          # http://localhost:4321
pnpm build        # 产出 dist/
pnpm preview      # wrangler dev，用线上同款运行时（含 _headers）预览 dist/
```

## 常用脚本

| 命令 | 作用 |
| --- | --- |
| `pnpm check:routes` | 把 `dist/` 与 `docs/url-baseline.txt` 逐条比对，缺一条即失败（CI 必跑） |
| `pnpm check:media` | 校验 `public/media/` 体积/数量预算与全站文件数 |
| `pnpm verify` | `check:routes` + `check:media` |

## new post

中英文文章各自独立，分别放在 `src/content/posts/zh/` 与 `src/content/posts/en/`，文件路径即 URL：

```text
src/content/posts/zh/my-post.md          -> https://genffy.com/posts/my-post/
src/content/posts/zh/202504/my-post.md   -> https://genffy.com/posts/202504/my-post/
src/content/posts/en/my-post.md          -> https://genffy.com/en/posts/my-post/
```

frontmatter 保持原有形态（`title` / `date` / `draft` / `description` / `tags` / `categories` / `series` / `cover` / `ShowToc` / `TocOpen`），
schema 在 `src/content.config.ts`。`draft: true` 或 `date` 在未来的文章不会进入列表、RSS、sitemap 与搜索索引。
正文用 `.md`：裸 HTML（iframe、`<img>` 等）按原样输出。

Tag / 分类 / 系列的 URL 规则：`trim().toLowerCase()`，空白替换为 `-`（`git 配置` → `/tags/git-配置/`）。

## new project

项目数据全部静态维护在 `src/data/projects.ts`（单数据源同时驱动 `/projects/` 与 `/en/projects/`，不拉取外部 API）：

- **网格编排 (`layout`)**：12 列 Bento 网格，按数组顺序渲染；`span` 支持 `'wide'`(7) + `'narrow'`(5)、`'half'`(6) + `'half'`(6)、`'full'`(12)；`surface` 支持 `'light' | 'dark'`；`accent` 控制品牌硬阴影与点缀色（`'red' | 'yellow' | 'blue'`）。
- **媒体形态 (`media`)**：
  - `image`：横屏截图/照片（WebP/AVIF 50–300 KB 放 `public/media/`），可选 `video`（悬停播放的无声微视频，5–8 秒 ≤ 1.5 MB）；
  - `phone`：暗色居中竖屏手机/硬件界面，可选角落状态 `pill`；
  - `blueprint`：无公开截图的工作/闭源项目脱敏三节点架构图；
  - `terminal`：深色 CLI 终端会话视图。
- **详情抽屉 (`gallery` / `note` / `links`)**：点击卡片在右侧抽屉展示背景、角色、核心结果、最多 3 条亮点与完整技术栈；`gallery` 支持多图、本地短片及 Bilibili / YouTube `embed`。
- **隐私红线**：本仓库为公开库，`public/` 与 `src/` 下的内容都会进入公开构建产物，工作或闭源项目仅写脱敏后的定位、架构与公开链接。

## deploy

push `main` 触发 `.github/workflows/deploy-site.yml`（`vars.SITE_DEPLOY_ENABLED == 'true'` 时生效）：
`pnpm build` → 路由 / 媒体校验 → `wrangler deploy` → 线上冒烟 + 安全头检查。
手动预览环境：`pnpm deploy:preview`。
