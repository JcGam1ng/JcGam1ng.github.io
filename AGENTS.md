# AGENTS.md — JcGam1ng.github.io 项目速览

个人网站（兴趣 / 文章 / 照片画廊）。Astro 静态站，基于 [astro-photo-folio](https://github.com/XD-QIN/astro-photo-folio) 主题（MIT），托管于 GitHub Pages。站点语言英文（站名/导航），用户内容可中文。

## 环境（重要）

- **Node v22.24.0 装在 `C:\Users\23230\nodejs\`，不在 PATH 里**。跑 npm 命令前先执行：
  `export PATH="$USERPROFILE/nodejs:$PATH"`（Git Bash）
- **到 GitHub 的网络不稳定**：系统 SSH 配置把 github.com 路由到 ssh.github.com:443，会超时。push 失败时用直连 22 端口绕过配置（已验证有效）：
  `GIT_SSH_COMMAND="ssh -F /dev/null -o ConnectTimeout=10" git push`
- npm 走国内镜像快：`npm install --registry=https://registry.npmmirror.com`

## 部署（关键）

- **发布命令**：`npm run deploy` = 本地构建（astro build，约 1 分钟）+ 把 dist/ 推到 gh-pages 分支
- GitHub Pages 设置：Settings → Pages → Source = **Deploy from a branch** → `gh-pages` → `/(root)`
- 分支模型：`main` 放源码，`gh-pages` 放构建成品（被 Pages 直接托管，可随意覆盖）
- **GitHub Actions 当前不可用**：账号被 GitHub 风控误锁（报 "account is locked due to a billing issue"，实际无任何订阅/欠款，已提交工单申诉）。`.github/workflows/deploy.yml` 是解锁后可切回的自动部署方案（届时 Pages Source 改回 GitHub Actions 即可）

## 结构速查

| 内容 | 位置 |
|---|---|
| 站名 / 导航 / 社交链接 | `src/config.ts`（社交留空 `''` 自动隐藏图标） |
| 画廊（首页） | 图片丢 `src/assets/gallery/` 即出现；文件名带日期自动识别：`2026-07-15-lake-fog.jpg` → 日期 2026-07-15 + 标题 "Lake fog" |
| 照片的地点/日志描述 | `src/data/gallery.ts` 按文件名加条目（可选） |
| 画廊每页张数 / 筛选逻辑 | `src/components/GalleryGrid.astro`（`PAGE_SIZE`，默认 12；年份筛选+分页为客户端 JS） |
| 博客文章 | Markdown 丢 `src/content/tech/` 或 `src/content/photography/`（frontmatter: title / description / pubDate / tags / cover / draft） |
| About | `src/pages/about.astro`（"digital tombstone" 个人介绍，中→英已润色） |
| Contact | `src/pages/contact.astro`（含真实手机号 tel: 卡片；主题 icons 在 `src/components/Icon.astro`） |
| 图片优化管线 | `src/lib/photos.ts`（WebP，长边上限 MAX_WEB=3840） |

## 约定与备注

- 提交信息：中文一行概述，动词开头（如 `feat: 三画廊合一为 Gallery`）
- 页面中用户可自行修改的位置多带 `TODO` 注释
- 原主题完整英文文档见其仓库 README；本地 `README.md` 是中文速查表
- 仓库当前从 `C:\Users\23230\.zcode\workspace\draft-ddc50f0e-155f-454a-81e2-d51f0bc1cbe9\JcGam1ng.github.io` 迁出管理——整个文件夹（含 .git）拷到任意位置后一切照旧
