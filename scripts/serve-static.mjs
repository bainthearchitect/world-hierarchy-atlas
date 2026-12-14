#!/usr/bin/env node
/**
 * Minimal static file server for the exported site (out/). No dependencies.
 * Usage: node scripts/serve-static.mjs [dir=out] [port=3000]
 */
import { createServer } from 'node:http';
import { stat, readFile } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';

const root = resolve(process.argv[2] ?? 'out');
const port = Number(process.argv[3] ?? process.env.PORT ?? 3000);

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.txt': 'text/plain; charset=utf-8',
  '.pdf': 'application/pdf',
  '.map': 'application/json',
};

async function resolveFile(urlPath) {
  const decoded = decodeURIComponent(urlPath.split('?')[0].split('#')[0]);
  const safe = normalize(decoded).replace(/^([/\\])+/, '');
  const full = join(root, safe);
  if (full !== root && !full.startsWith(root + sep)) return null; // path traversal guard
  try {
    const s = await stat(full);
    if (s.isDirectory()) {
      const idx = join(full, 'index.html');
      await stat(idx);
      return idx;
    }
    return full;
  } catch {
    try {
      const html = `${full}.html`;
      await stat(html);
      return html;
    } catch {
      return null;
    }
  }
}

createServer(async (req, res) => {
  const url = req.url ?? '/';
  // Mirror trailingSlash: true — redirect /foo to /foo/ when /foo/index.html exists.
  const pathOnly = url.split('?')[0];
  if (!pathOnly.endsWith('/') && !extname(pathOnly)) {
    const dirIndex = await resolveFile(`${pathOnly}/`);
    if (dirIndex) {
      res.writeHead(308, { Location: `${pathOnly}/${url.slice(pathOnly.length)}` });
      return res.end();
    }
  }
  const file = await resolveFile(url);
  if (!file) {
    const nf = await resolveFile('/404.html');
    res.writeHead(404, { 'Content-Type': TYPES['.html'] });
    return res.end(nf ? await readFile(nf) : 'Not found');
  }
  res.writeHead(200, {
    'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream',
    'Cache-Control': file.includes(`${sep}_next${sep}static${sep}`) ? 'public, max-age=31536000, immutable' : 'no-cache',
    'X-Content-Type-Options': 'nosniff',
  });
  if (req.method === 'HEAD') return res.end();
  res.end(await readFile(file));
}).listen(port, () => console.log(`Serving ${root} at http://localhost:${port}`));
