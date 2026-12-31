# AGENTS.md — JcGam1ng.github.io 项目速览

个人网站（兴趣 / 文章 / 照片画廊）。Astro 静态站，基于 [astro-photo-folio](https://github.com/XD-QIN/astro-photo-folio) 主题（MIT），托管于 GitHub Pages。

## 环境

- **Node v22.24.0 装在 `C:\Users\23230\nodejs\`，不在 PATH 里**。跑 npm 命令前先执行：
  `export PATH="/c/Users/23230/nodejs:$PATH"`（Git Bash；`$USERPROFILE` 的 Windows 路径格式在 PATH 里不生效）
- npm 走国内镜像快：`npm install --registry=https://registry.npmmirror.com`

## 部署

- **单分支方案**：仓库只有 `main`；构建产物输出到 `docs/`（astro `outDir`），与源码一起提交，Pages 从 main 的 /docs 托管
- **发布流程（git 全程由用户手动执行）**：`npm run build`（压缩源图 + 构建 → docs/）→ 用户 `git add -A && commit && push`
- 指令只负责改（`npm run dev`）和编译（`npm run build`）；没有 deploy 脚本
- GitHub Pages 设置：Settings → Pages → Source = **Deploy from a branch** → `main` → `/docs`；`public/.nojekyll` 关闭 Jekyll（`_astro/` 才能上线）
- **不用 GitHub Actions**（已移除 `.github/workflows/`）

## 结构速查

| 内容                    | 位置                                                                                                                               |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| 站名 / 导航 / 社交链接  | `src/config.ts`（社交留空 `''` 自动隐藏图标）                                                                                      |
| 画廊（首页）            | 图片丢 `src/assets/gallery/` 即出现（jpg/png 构建时自动转 ≤45KB 的 webp，扩展名会被改），支持年份子文件夹（`gallery/2026/` 递归扫描，纯年份文件夹名可兜底无日期照片的年份）；文件名带日期自动识别，三种粒度：`2026-07-15-x.jpg` / `2026-07-x.jpg` / `2026-x.jpg` |
| 照片的地点/日志描述     | `src/data/gallery.ts` 按文件名加条目（可选；匹配忽略扩展名，照片构建时会统一转成 .webp）                                           |
| 画廊每页张数 / 筛选逻辑 | `src/components/GalleryGrid.astro`（`PAGE_SIZE`，默认 12；年份筛选+分页为客户端 JS）                                               |
| 博客文章                | Markdown 丢 `src/content/tech/` 或 `src/content/photography/`（frontmatter: title / description / pubDate / tags / cover / draft） |
| About                   | `src/pages/about.astro`（"digital tombstone" 个人介绍，中→英已润色）                                                               |
| Contact                 | `src/pages/contact.astro`（含真实手机号 tel: 卡片；主题 icons 在 `src/components/Icon.astro`）                                     |
| 图片优化管线            | 源图硬上限 45KB（`prebuild` 跑 `scripts/compress-gallery.mjs`：gallery 统一转 webp 并改扩展名，blog/印章 png 原格式就地压，幂等 manifest 在 `.astro/`），部署 rendition ≤50KB 由 `src/lib/photos.ts` 保证（MAX_WEB=1600，quality 72，Astro 重编码会膨胀 ~10% 所以源图留余量） |

## 约定与备注

- **Git 全部由用户本人管理**：助手不执行任何 git 命令（包括 commit / push / worktree / branch 操作）；构建到 dist/ 即止，推送 gh-pages 由用户按 README 的发布流程手动完成
- 页面中用户可自行修改的位置多带 `TODO` 注释
- 原主题完整英文文档见其仓库 README；本地 `README.md` 是中文速查表
