// Pre-build image pipeline (runs via the `prebuild` hook, so `npm run build`
// picks it up automatically).
//
// Policy: every committed source image stays ≤ TARGET (100KB) so the repo
// grows by ≤ ~100KB per photo — small enough to keep photos IN git (no LFS,
// no external hosting) while the deployed site loads fast. Files already at
// or under TARGET are LEFT ALONE in any format — no re-encode, no format
// conversion, no rename (user policy: nothing under 100KB needs compression).
//
// - src/assets/gallery/** : over-TARGET sources are converted to WebP and
//   their extension RENAMED — filename-derived dates/titles never include
//   the extension, and gallery.ts entries match by stem ignoring extension,
//   so nothing breaks. Resolution ladder starts at MAX_EDGE px; quality is
//   bisected per edge and the first (largest) edge that fits under TARGET
//   wins. Under-TARGET files stay as-is in any format.
// - src/content/blog/<post>/** : post-folder images ("whole folder = one
//   article"; the editor drops them into the assets/ folder beside index.md)
//   get the SAME gallery spec — WebP ≤ TARGET, extension renamed — and the
//   post's markdown refs are rewritten to match. Editor backslash paths are
//   normalized to forward slashes (Astro resolves URLs, not Windows paths).
// - src/assets/*.png      : theme assets (logo seals) — palette-quantized in
//   place when above TARGET, extension kept.
//
// EXIF orientation is baked in and metadata stripped. Already-compliant WebP
// files are left untouched (no generation loss); a manifest in .astro/
// (gitignored) skips files unchanged since the last run.
import { readdir, readFile, writeFile, rm, stat, mkdir } from 'node:fs/promises';
import { join, extname, relative, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const ASSETS = join(ROOT, 'src', 'assets');
const GALLERY = join(ASSETS, 'gallery');
const BLOG_CONTENT = join(ROOT, 'src', 'content', 'blog');
const MANIFEST = join(ROOT, '.astro', 'gallery-compress-v2.json');

const TARGET = 100_000;
const MAX_EDGE = 2048; // keep in sync with MAX_WEB in src/lib/photos.ts
const EDGES = [2048, 1800, 1600, 1400, 1200, 1080, 960, 840, 720, 640, 560, 480];
const Q_MIN = 50;
const Q_MAX = 84;
const EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif']);

async function walk(dir) {
  let out = [];
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return out; // dir may not exist yet (e.g. gallery before any photos)
  }
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out = out.concat(await walk(full));
    else if (EXTS.has(extname(entry.name).toLowerCase())) out.push(full);
  }
  return out;
}

function fit(img, edge) {
  return img.resize({ width: edge, height: edge, fit: 'inside', withoutEnlargement: true });
}

// Markdown files under a directory (the rename/normalization target set).
// Separate from walk(): that one collects images only.
async function walkMds(dir) {
  let out = [];
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out = out.concat(await walkMds(full));
    else if (/\.(md|mdx)$/i.test(entry.name)) out.push(full);
  }
  return out;
}

// Per-format encoders. Over-TARGET gallery / post-folder images become WebP;
// theme assets keep their own format (PNG switches to a palette when
// quantizing helps).
const ENCODERS = {
  '.webp': (img, q) => img.webp({ quality: q, effort: 6, smartSubsample: true }),
  '.jpg': (img, q) => img.jpeg({ quality: q, mozjpeg: true, chromaSubsampling: '4:2:0' }),
  '.jpeg': (img, q) => img.jpeg({ quality: q, mozjpeg: true, chromaSubsampling: '4:2:0' }),
  '.png': (img, q) => img.png({ palette: true, quality: q, compressionLevel: 9, adaptiveFiltering: true }),
};

// Largest quality whose output fits `target` at this edge, or null if even
// Q_MIN overshoots (bisect — webp/jpeg size is monotonic enough in practice).
async function bestUnder(original, edge, encode, target) {
  const smallest = await encode(fit(sharp(original), edge), Q_MIN).toBuffer();
  if (smallest.length > target) return null;
  let lo = Q_MIN;
  let hi = Q_MAX;
  let best = { buf: smallest, q: Q_MIN };
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const buf = await encode(fit(sharp(original), edge), mid).toBuffer();
    if (buf.length <= target) {
      best = { buf, q: mid };
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return best;
}

// Walk the edge ladder; first edge with a quality that fits wins, else the
// smallest edge at Q_MIN (flagged by the caller).
async function squeeze(original, encode, target) {
  for (const edge of EDGES) {
    const found = await bestUnder(original, edge, encode, target);
    if (found) return { ...found, edge, ok: true };
  }
  const buf = await encode(fit(sharp(original), EDGES[EDGES.length - 1]), Q_MIN).toBuffer();
  return { buf, q: Q_MIN, edge: EDGES[EDGES.length - 1], ok: false };
}

const fmt = (n) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)}MB` : `${Math.round(n / 1024)}KB`);

// Normalize editor-dropped backslash paths inside markdown links/images
// (`assets\img.png` → `assets/img.png`). Astro resolves these as URLs, which
// never carry backslashes. Scoped to `](...)` blocks so prose is untouched.
function normalizeBackslashes(content) {
  return content.replace(/\]\(([^)]+)\)/g, (m, p) => `](${p.replace(/\\+/g, '/')})`);
}

// After a rename (image.png → image.webp), point the post's markdown at the
// new filename. Plain string split/join — no regex, so filenames with regex
// metacharacters stay safe.
async function rewriteRefs(dir, fromName, toName) {
  for (const mdPath of await walkMds(dir)) {
    const content = await readFile(mdPath, 'utf8');
    if (!content.includes(fromName)) continue;
    await writeFile(mdPath, normalizeBackslashes(content).split(fromName).join(toName));
    console.log(`    refs in ${basename(mdPath)}: ${fromName} → ${toName}`);
  }
}

let manifest = {};
try {
  manifest = JSON.parse(await readFile(MANIFEST, 'utf8'));
} catch {}

let replaced = 0;
let saved = 0;
let warn = 0;

async function process(file, { toWebp, rewriteRefs: refs = false, refDir } = {}) {
  const rel = relative(ROOT, file);
  const info = await stat(file);
  const key = relative(HERE, file);
  const seen = manifest[key];
  const ext = extname(file).toLowerCase();

  if (seen && seen.size === info.size && seen.mtimeMs === info.mtimeMs) return;

  const original = await readFile(file);
  // At or under TARGET: memoize, untouched — any format. No re-encode, no
  // conversion, no rename (user policy: under 100KB needs no compression).
  if (original.length <= TARGET) {
    manifest[key] = { size: info.size, mtimeMs: info.mtimeMs };
    return;
  }

  const encode = toWebp ? ENCODERS['.webp'] : ENCODERS[ext];
  if (!encode) {
    // Formats without an encoder for in-place work (e.g. a .avif theme asset)
    // — skip safely instead of crashing; gallery/post folders use WebP anyway.
    console.warn(`  ! skip ${rel}: no in-place encoder for ${ext}`);
    manifest[key] = { size: info.size, mtimeMs: info.mtimeMs };
    return;
  }
  const result = await squeeze(original, encode, TARGET);

  const target = toWebp ? file.slice(0, -ext.length) + '.webp' : file;
  await writeFile(target, result.buf);
  if (target !== file) {
    await rm(file);
    if (refs) await rewriteRefs(refDir || dirname(file), basename(file), basename(target));
  }
  replaced++;
  saved += original.length - result.buf.length;
  const flag = result.ok ? '' : '  (! still over target)';
  if (!result.ok) warn++;
  console.log(
    `  ${rel}${target !== file ? ` → ${relative(ASSETS, target)}` : ''}: ` +
      `${fmt(original.length)} → ${fmt(result.buf.length)} (${result.edge}px, q${result.q})${flag}`
  );
  delete manifest[key];
  // Record the ON-DISK mtime (not Date.now()) — the write stamps a slightly
  // later time, and an ms mismatch here would reprocess the file every build.
  const written = await stat(target);
  manifest[relative(HERE, target)] = { size: written.size, mtimeMs: written.mtimeMs };
}

// Gallery: over-TARGET sources → WebP under TARGET (renaming extensions).
for (const file of await walk(GALLERY)) await process(file, { toWebp: true });

// Blog post folders: same spec (over-TARGET → WebP + rename). The editor
// drops images into the post's assets/ folder beside index.md, so refs live
// in the markdown one level up — rewrite there.
for (const file of await walk(BLOG_CONTENT)) {
  const dir = dirname(file);
  const refDir = basename(dir).toLowerCase() === 'assets' ? dirname(dir) : dir;
  await process(file, { toWebp: true, rewriteRefs: true, refDir });
}

// Normalize editor backslash paths in every post's markdown, independent of
// image processing (an already-compliant image never converts, but its
// `assets\img.webp` ref still needs fixing).
for (const mdPath of await walkMds(BLOG_CONTENT)) {
  const content = await readFile(mdPath, 'utf8');
  const next = normalizeBackslashes(content);
  if (next !== content) {
    await writeFile(mdPath, next);
    console.log(`    refs normalized in ${relative(BLOG_CONTENT, mdPath)}`);
  }
}

// Theme assets directly under src/assets (logo seals): in-place png.
for (const file of await walk(ASSETS)) {
  const rel = relative(ASSETS, file);
  if (!rel.includes('/') && extname(file).toLowerCase() === '.png') {
    await process(file, { toWebp: false });
  }
}

await mkdir(join(MANIFEST, '..'), { recursive: true });
await writeFile(MANIFEST, JSON.stringify(manifest, null, 2));

console.log(
  `compress-gallery: ${replaced} replaced (${(saved / 1048576).toFixed(1)}MB saved)` +
    (warn ? `, ${warn} over the ${Math.round(TARGET / 1000)}KB target` : '') + '.'
);
