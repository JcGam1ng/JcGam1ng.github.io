// ────────────────────────────────────────────────────────────────────────────
//  Site configuration — edit these values to make the template your own.
//  Almost everything visitor-facing (titles, the brand, SEO, JSON-LD, llms.txt)
//  is derived from this file, so start here.
// ────────────────────────────────────────────────────────────────────────────

export interface NavItem {
  label: string;
  href: string;
}

export const site = {
  name: 'JcGam1ng',
  // Optional second-script name (e.g. a Chinese 中文名) shown under the brand and
  // in a couple of prose pages. Leave it '' to hide it everywhere. See the README
  // for how to self-host a font subset so it renders identically on every device.
  nameZh: '',
  title: 'JcGam1ng',
  description:
    'JcGam1ng 的个人网站 — 兴趣、文章与照片。写博客，也把喜欢的照片放进画廊。',
};

// Left-hand navigation. "Digital" is the home page and shows by default.
// TODO: 想改分区名字（如 "Analog" → "胶片"）直接改这里的 label 即可。
export const nav: NavItem[] = [
  { label: 'Digital', href: '/' },
  { label: 'Analog', href: '/analog' },
  { label: 'Calendar', href: '/calendar' },
  { label: 'Tech Blog', href: '/blog/tech' },
  { label: 'Photo Blog', href: '/blog/photography' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
  { label: 'License', href: '/license' },
];

// Social / external links shown in the sidebar and on the contact page.
// 留空（''）的项会自动隐藏（Sidebar.astro / contact.astro 里做了条件渲染）。
export const social = {
  instagram: '',
  linkedin: '',
  github: 'https://github.com/JcGam1ng',
};
