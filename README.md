# JcGam1ng.github.io

个人网站：兴趣、文章与照片。基于 [astro-photo-folio](https://github.com/XD-QIN/astro-photo-folio) 主题（Astro），部署在 GitHub Pages。

**线上地址**：https://JcGam1ng.github.io

## 目录怎么用（改内容看这里）

| 想做什么 | 去哪里 |
|---|---|
| 改名字、导航栏标签、社交链接 | `src/config.ts` |
| 往 Gallery 加照片 | 图片丢进 `src/assets/gallery/` 即自动出现。**文件名带日期则自动识别**：`2026-07-15-lake-fog.jpg` → 日期 2026-07-15 + 标题 "Lake fog"。支持 jpg/png/webp |
| 给照片加地点/日志描述 | 在 `src/data/gallery.ts` 里按文件名加一条（可选） |
| 调整 Gallery 每页张数 | `src/components/GalleryGrid.astro` 里的 `PAGE_SIZE`（默认 12） |
| 写文章（技术博客） | Markdown 文件放进 `src/content/tech/`，文件名即网址 |
| 写文章（摄影博客） | `src/content/photography/`，同上 |
| 改关于页 | `src/pages/about.astro` |
| 改联系页 | `src/pages/contact.astro` |

**Gallery 说明**：顶部年份标签可按年份筛选（无日期的照片归入 "Undated"），底部 Prev/Next 分页。照片按日期从新到旧排列，无日期的排最后。点照片有全屏灯箱（方向键翻页，只翻当前筛选出的照片）。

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

```bash
npm run deploy     # 本地构建 + 把 dist/ 发布到 gh-pages 分支，约 1 分钟后线上生效
```

GitHub Pages 从 `gh-pages` 分支托管（Settings → Pages → Source: Deploy from a branch → gh-pages / root）。

> 仓库里保留的 `.github/workflows/deploy.yml` 是 GitHub Actions 自动部署的备用方案（当前账号 Actions 被误锁，解锁后可切换回去）。

## 致谢

主题来自 [astro-photo-folio](https://github.com/XD-QIN/astro-photo-folio)（MIT），演示站 [xdqin.com](https://xdqin.com/)。
