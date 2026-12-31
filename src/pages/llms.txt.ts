import type { APIRoute } from 'astro';
import { site as siteInfo, social } from '../config';

// llms.txt — a curated, Markdown index that points AI tools at the most useful
// pages. (Curation, not access control — the crawler stance lives in robots.txt.)
// Spec: https://llmstxt.org/
export const GET: APIRoute = ({ site }) => {
  const url = (path: string) => (site ? new URL(path, site).href : path);

  const body = `# ${siteInfo.name}

> ${siteInfo.description} The site has one photo gallery (a dated photo log with year filtering), a blog, and a short biography. Content may be cited with attribution; please do not use the images or text to train machine-learning models.

## Gallery
- [Gallery](${url('/')}): photographs as a visual log — each photo has a title, date, and optional notes. Newest first.

## Blog
- [Blog](${url('/blog')}): notes on games, films, and whatever else is worth keeping.

## About
- [About](${url('/about')}): a short biography of ${siteInfo.name}.
- [Contact](${url('/contact')}): ways to follow and reach out.

## Elsewhere
- GitHub: ${social.github}
- Gitee: ${social.gitee}
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
