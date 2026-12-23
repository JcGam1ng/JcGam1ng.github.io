# JcGam1ng.github.io

个人网站：兴趣、文章与照片。基于 [astro-photo-folio](https://github.com/XD-QIN/astro-photo-folio) 主题（Astro），部署在 GitHub Pages。

**线上地址**：https://JcGam1ng.github.io

## 目录怎么用（改内容看这里）

| 想做什么 | 去哪里 |
|---|---|
| 改名字、导航栏标签、社交链接 | `src/config.ts` |
| 往 Digital 画廊放照片 | 图片丢进 `src/assets/digital/`，文件名会自动变成标题（`01-golden-hour.jpg` → "Golden hour"），可加 `01-` 前缀排序 |
| 往 Analog 画廊放照片 | `src/assets/analog/`，同上 |
| 往 Calendar 加每月一图 | 图片放 `src/assets/calendar/`（命名 `2026-12.jpg`），再在 `src/data/calendar.ts` 加一行 |
| 写文章（技术博客） | Markdown 文件放进 `src/content/tech/`，文件名即网址 |
| 写文章（摄影博客） | `src/content/photography/`，同上 |
| 改关于页 | `src/pages/about.astro` |
| 改联系页 | `src/pages/contact.astro` |

文章开头需要 frontmatter：

```yaml
---
title: '标题'
description: '一两句话简介'
pubDate: 2026-12-23
tags: ['标签']            # 可选
cover: '../../assets/blog/xxx.jpg'   # 可选封面
draft: false              # true 则不发布
---
```

## 本地开发

```bash
npm install        # 首次
npm run dev        # 开发预览 http://localhost:4321，改文件自动热更新
npm run build      # 生产构建 → dist/
```

## 部署

推送 `main` 分支后，GitHub Actions（`.github/workflows/deploy.yml`）自动构建并发布，约 1-2 分钟生效。

> 前提：仓库 Settings → Pages → Source 需选择 **GitHub Actions**。

## 致谢

主题来自 [astro-photo-folio](https://github.com/XD-QIN/astro-photo-folio)（MIT），演示站 [xdqin.com](https://xdqin.com/)。
