# JcGam1ng.github.io

个人网站（照片画廊 / 博客）：https://JcGam1ng.github.io

## 改内容

| 想做什么 | 去哪里 |
|---|---|
| 加照片 | 丢进 `src/assets/gallery/`，可按年份建子文件夹（如 `2026/`）。文件名 = `日期-小注`，日期三档按需：`2026-07-15-x.jpg` / `2026-07-x.jpg` / `2026-x.jpg`；**日期前缀后面的文字就是小注，原样显示**。文件名没日期的，纯年份文件夹名可兜底年份。注意 Windows 文件名不能用半角冒号和直引号，小注里的 `:` 和 `"` 请写成全角 `：` 和 `“”`。**超过 100KB 的 jpg/png 会在构建时压到 100KB 以内并转成 .webp（扩展名会被改掉），100KB 以内的原样不动；原图请自己另存** |
| 改照片小注 | 重命名图片文件即可（日期前缀后的文字 = 小注）。`src/data/gallery.ts` 只在文件名表达不了时才加覆盖条目（location / 覆盖日期 / 覆盖文字；可选；匹配忽略扩展名，写原扩展名或 .webp 都行） |
| 写文章 | `src/content/blog/` 下**一篇文章一个文件夹**（如 `2025-08-19/index.md`），网址 `/blog/<文件夹名>` |
| 文章配图 | 丢文章文件夹的 `assets/` 子文件夹（编辑器贴图默认行为），markdown 写 `![](assets/图.png)`。超过 100KB 的构建时压到 100KB 以内并转 .webp、md 引用自动改写，100KB 以内原样不动 |
| 站名 / 导航 / 社交链接 | `src/config.ts`（社交留空 `''` 自动隐藏图标） |
| About / Contact 页 | `src/pages/about.astro` / `src/pages/contact.astro` |

文章开头需要 frontmatter：

```yaml
---
title: '标题'
description: '一两句话简介'
pubDate: 2026-12-31
tags: ['标签']                        # 可选
cover: './assets/xxx.jpg'            # 可选封面，放文章自己的 assets/ 里
draft: true                          # true 则不发布，可省略
---
```

## 命令

```bash
npm install        # 首次
npm run dev        # 本地预览 http://localhost:4321，改文件热更新
npm run build      # 压缩源图 + 构建 → docs/
npm run preview    # 本地预览构建成品（docs/）
```

## 发布（自己执行 git）

只有 `main` 一个分支。GitHub Pages 的 Source 指向 **main 的 /docs 文件夹**——`docs/` 里的内容就是网站，随源码一起提交。发布就是普通的 push：

```bash
npm run build         # 压缩源图 + 构建 → docs/
git add -A
git commit -m "..."
git push              # 推上后约 1 分钟线上生效
```

仓库根的 `.nojekyll` 用于关闭 Pages 的 Jekyll 处理（否则 `_astro/` 目录不会上线）。
