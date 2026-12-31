// Pre-build image pipeline (runs via the `prebuild` hook, so `npm run build`
// picks it up automatically).
//
// Policy: EVERY committed source image stays ≤ TARGET (~95KB), so the repo
// grows by only ~95KB per photo — small enough to keep photos IN git (no LFS,
// no external hosting) while the deployed site loads fast.
//
// - src/assets/gallery/** : normalized to WebP. jpg/png sources are converted
//   and their extension RENAMED — filename-derived dates/titles never include
//   the extension, and gallery.ts entries match by stem, so nothing breaks.
//   Resolution ladder starts at MAX_EDGE px; quality is bisected per edge and
//   the first (largest) edge that fits under TARGET wins.
// - src/assets/blog/**    : compressed IN PLACE keeping the extension, because
//   posts reference these files by exact filename (<Photo src>, frontmatter
//   `cover:` import would break on a rename).
// - src/assets/*.png      : theme assets (logo seals) — palette-quantized in
//   place when above TARGET, extension kept.
//
// EXIF orientation is baked in and metadata stripped. Already-compliant WebP
// files are left untouched (no generation loss); a manifest in .astro/
// (gitignored) skips files unchanged since the last run.
import { readdir, readFile, writeFile, rm, stat, mkdir } from 'node:fs/promises';
import { join, extname, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const HERE = dirname(fileURLToPath(import.meta.url));
const ASSETS = join(HERE, '..', 'src', 'assets');
const GALLERY = join(ASSETS, 'gallery');
const BLOG = join(ASSETS, 'blog');
const MANIFEST = join(HERE, '..', '.astro', 'gallery-compress-v2.json');

// 95KB, not 100KB: Astro re-encodes renditions (quality 72) from these sources
// and that re-inflates bytes by up to ~10% — the headroom keeps every deployed
// rendition ≈ ≤ 100KB too, for future photos as well.
const TARGET = 95_000;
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
    return out; // dir may not exist yet (e.g. assets/blog before first post)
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

// Per-format encoders. Gallery always uses WebP; blog / theme assets keep
// their own format (PNG switches to a palette when quantizing helps).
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

let manifest = {};
try {
  manifest = JSON.parse(await readFile(MANIFEST, 'utf8'));
} catch {}

let replaced = 0;
let saved = 0;
let warn = 0;

async function process(file, { toWebp }) {
  const rel = relative(ASSETS, file);
  const info = await stat(file);
  const key = relative(HERE, file);
  const seen = manifest[key];
  const ext = extname(file).toLowerCase();

  if (seen && seen.size === info.size && seen.mtimeMs === info.mtimeMs) return;

  const original = await readFile(file);
  // Already-compliant file — memoize, no rewrite (no generation loss). Gallery
  // must be .webp; blog / theme assets are compliant in any format once small.
  if (original.length <= TARGET && (ext === '.webp' || !toWebp)) {
    manifest[key] = { size: info.size, mtimeMs: info.mtimeMs };
    return;
  }

  const encode = toWebp ? ENCODERS['.webp'] : ENCODERS[ext];
  if (!encode) {
    // In-place formats without an encoder (e.g. .avif in blog/) — skip
    // safely instead of crashing; gallery still handles them via toWebp.
    console.warn(`  ! skip ${rel}: no in-place encoder for ${ext}`);
    manifest[key] = { size: info.size, mtimeMs: info.mtimeMs };
    return;
  }
  const result = await squeeze(original, encode, TARGET);

  // Conversion would grow an already-small file (e.g. a tiny optimized png) —
  // keep the original bytes and format instead.
  if (!result.ok && original.length <= TARGET) {
    manifest[key] = { size: info.size, mtimeMs: info.mtimeMs };
    return;
  }

  const target = toWebp ? file.slice(0, -ext.length) + '.webp' : file;
  await writeFile(target, result.buf);
  if (target !== file) await rm(file);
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

// Gallery: normalize everything to ≤~95KB WebP (renaming extensions).
for (const file of await walk(GALLERY)) await process(file, { toWebp: true });

// Blog: in-place, exact filenames are load-bearing (post references).
for (const file of await walk(BLOG)) await process(file, { toWebp: false });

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
