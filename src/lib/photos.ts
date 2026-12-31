import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';

// Serve web-optimized images only — never the full-resolution original.
// The repo-size policy keeps every SOURCE image ≤ ~95KB / MAX_WEB px long edge
// (enforced by scripts/compress-gallery.mjs at build time — that's what lets
// the whole photo collection live in git at ~95KB per photo), so renditions
// can simply mirror the source: every rendition is WebP at ≤ MAX_WEB px, the
// largest one doubles as the lightbox image, and originals Astro emits while
// transforming are stripped after the build by strip-unreferenced-assets.mjs.
// Raise MAX_WEB (and the prebuild script's MAX_EDGE) together for sharper
// lightboxes — at the cost of repo size per photo.
export const MAX_WEB = 2048;
const WIDTHS = [640, 1080, 1600, 2048];

// Responsive `sizes` for the 2-column 3:2 galleries. Desktop reserves the 300px
// sidebar; tablet and mobile are full width. This lets the browser fetch a
// rendition matched to each tile — sharp where needed, lean elsewhere — instead
// of over-fetching from a loose vw estimate.
//   desktop (>=1024): (100vw - sidebar 300 - padding 88 - gap 16) / 2  = 50vw - 202px
//   tablet  (>=641):  (100vw - padding ~56 - gap ~16) / 2              = 50vw - 36px
//   mobile  (1 col):   100vw - padding ~40                             = 100vw - 40px
export const GRID_SIZES =
  '(min-width: 1024px) calc(50vw - 202px), (min-width: 641px) calc(50vw - 36px), calc(100vw - 40px)';

// Blog posts render photos through the same pipeline as the galleries, but the
// content sits in a readable ~64ch column rather than the full-width gallery.
//   POST_SIZES       — a single in-post <Photo> spans the whole column (~680px).
//   POST_GRID_SIZES  — a <Gallery> is two columns within that same width.
export const POST_SIZES = '(min-width: 1024px) 680px, calc(100vw - 40px)';
export const POST_GRID_SIZES =
  '(min-width: 1024px) 332px, (min-width: 641px) calc(50vw - 40px), calc(100vw - 40px)';

export interface RenderedPhoto {
  src: string;
  srcset: string;
  full: string;
}

// Turn a filename into a readable caption: "01-snowy-harbor.jpg" -> "Snowy harbor".
// Shared by the blog <Photo>/<Gallery> components (the galleries inline their own
// copy). Strips a leading order prefix and the extension.
export function captionFromFilename(name: string, fallbackIndex = 0): string {
  const baseName = name.split('/').pop() ?? name;
  const stem = baseName.replace(/\.[^.]+$/, '');
  const words = stem.replace(/^[\s\d_-]+/, '').replace(/[-_]+/g, ' ').trim();
  if (!words) return `Photograph ${fallbackIndex + 1}`;
  return words.charAt(0).toUpperCase() + words.slice(1);
}

// Build a responsive WebP srcset from explicit per-width renditions, so no image
// larger than the cap is ever generated. The largest rendition is reused as the
// lightbox image.
export async function renderPhoto(src: ImageMetadata): Promise<RenderedPhoto> {
  const cap = Math.min(MAX_WEB, src.width || MAX_WEB);
  const widths = WIDTHS.filter((w) => w <= cap);
  if (!widths.includes(cap)) widths.push(cap);
  widths.sort((a, b) => a - b);

  // Quality 72: sources are pre-squeezed to 95KB (scripts/compress-gallery.mjs
  // leaves ~5% headroom) exactly because this re-encode re-inflates bytes —
  // at 72 the largest rendition stays ≈ ≤ 100KB, with no visible loss on
  // already-compressed input.
  const renditions = await Promise.all(
    widths.map((w) => getImage({ src, width: w, format: 'webp', quality: 72 }))
  );
  const srcset = renditions.map((r) => `${r.src} ${r.attributes.width}w`).join(', ');
  const largest = renditions[renditions.length - 1];

  return { src: largest.src, srcset, full: largest.src };
}
