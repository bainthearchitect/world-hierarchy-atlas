#!/usr/bin/env node
/**
 * Checks every internal link and in-page anchor in the static export.
 *   node scripts/check-internal-links.mjs [out]
 * Exits non-zero if any href or src points to a missing file or a missing #fragment.
 */
import { readdir, readFile, stat } from 'node:fs/promises';
import { join, resolve, relative, sep } from 'node:path';

const root = resolve(process.argv[2] ?? 'out');

async function walk(dir) {
  const out = [];
  for (const d of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, d.name);
    if (d.isDirectory()) out.push(...(await walk(p)));
    else if (d.name.endsWith('.html')) out.push(p);
  }
  return out;
}

const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&#39;/g, "'");

async function exists(p) {
  try {
    return await stat(p);
  } catch {
    return null;
  }
}

/** Maps a site path (no query) to the file that would serve it. */
async function fileFor(pathname) {
  const clean = decodeURIComponent(pathname).replace(/^\/+/, '');
  const full = join(root, clean);
  const s = await exists(full);
  if (s?.isFile()) return full;
  if (s?.isDirectory()) {
    const idx = join(full, 'index.html');
    if (await exists(idx)) return idx;
  }
  if (await exists(`${full}.html`)) return `${full}.html`;
  return null;
}

const idCache = new Map();
async function idsIn(file) {
  if (!idCache.has(file)) {
    const html = await readFile(file, 'utf8');
    idCache.set(file, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => decode(m[1]))));
  }
  return idCache.get(file);
}

const pages = await walk(root);
const broken = [];
let checked = 0;
for (const page of pages) {
  const html = await readFile(page, 'utf8');
  const sitePath = '/' + relative(root, page).split(sep).join('/').replace(/index\.html$/, '');
  for (const m of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const raw = decode(m[1]);
    if (/^(https?:|mailto:|tel:|data:|javascript:|blob:)/i.test(raw) || raw.startsWith('//')) continue;
    checked++;
    const [beforeHash, hash] = raw.split('#');
    const pathPart = beforeHash.split('?')[0];
    let target = page;
    if (pathPart) {
      const abs = pathPart.startsWith('/') ? pathPart : new URL(pathPart, `http://x${sitePath}`).pathname;
      target = await fileFor(abs);
      if (!target) {
        broken.push({ page: sitePath, link: raw, reason: 'missing target' });
        continue;
      }
    }
    if (hash && target.endsWith('.html')) {
      const ids = await idsIn(target);
      if (!ids.has(decodeURIComponent(hash))) broken.push({ page: sitePath, link: raw, reason: 'missing anchor' });
    }
  }
}

for (const b of broken.slice(0, 200)) console.log(`✖ ${b.page} → ${b.link} (${b.reason})`);
console.log(`${pages.length} pages · ${checked} internal links checked · ${broken.length} broken`);
process.exit(broken.length ? 1 : 0);
