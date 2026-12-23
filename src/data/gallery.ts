// ────────────────────────────────────────────────────────────────────────────
//  Gallery metadata — 每张照片的可选补充信息。
//
//  添加一张照片：把图片丢进 src/assets/gallery/ 就会自动出现。文件名如果以
//  日期开头，日期和标题都会自动识别：
//
//      2026-07-15-lake-fog.jpg   →  日期 "2026-07-15"，标题 "Lake fog"
//
//  本文件全部是可选的覆盖项（按文件名精确匹配）。没有条目的照片照常显示，
//  文件名带来的日期 + 标题就足够了；想加地点或图片日志式的描述，再加条目。
// ────────────────────────────────────────────────────────────────────────────

export interface GalleryItem {
  file: string; // src/assets/gallery/ 里的文件名
  title?: string; // 覆盖文件名识别出的标题
  date?: string; // 覆盖文件名识别出的日期，格式 'YYYY-MM-DD'
  location?: string; // 显示在日期旁：如 "2026-07-15 · Lisbon"
  description?: string; // 图片日志正文，显示在标题下方
}

export const gallery: GalleryItem[] = [
  // 示例条目 —— 随意修改或删除：
  {
    file: '2026-08-10-mountain-ridge.jpg',
    location: 'Xinjiang',
    description: '八月上山的第一天，云刚好漫过垭口。',
  },
  {
    file: '2024-12-24-first-snow.jpg',
    description: '那年冬天的第一场雪，落在旧城墙上。',
  },
];
