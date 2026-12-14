#!/usr/bin/env node
/**
 * Prints the /print views of the static export to PDF with headless Chromium.
 *   npm run build && npm run export:pdf [-- --only atlas,categories,entities]
 * Output: out/exports/pdf/{world-hierarchy-atlas.pdf, categories/*.pdf, entities/*.pdf, manifest.json}
 */
import { spawn } from 'node:child_process';
import { mkdir, readdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright';

const root = resolve('out');
if (!existsSync(join(root, 'print', 'atlas', 'index.html'))) {
  console.error('✖ out/print/atlas/index.html not found. Run `npm run build` first.');
  process.exit(1);
}
const onlyArg = process.argv.indexOf('--only');
const only = new Set(onlyArg >= 0 ? process.argv[onlyArg + 1].split(',') : ['atlas', 'categories', 'entities']);
const port = 4400 + Math.floor(Math.random() * 400);
const base = `http://localhost:${port}`;
const outDir = join(root, 'exports', 'pdf');

const server = spawn(process.execPath, ['scripts/serve-static.mjs', 'out', String(port)], { stdio: ['ignore', 'pipe', 'inherit'] });
await new Promise((ok) => server.stdout.once('data', ok));

const browser = await chromium.launch();
const ctx = await browser.newContext();
const page = await ctx.newPage();
await page.emulateMedia({ media: 'print' });

const footer = `<div style="font: 7.5pt Helvetica, Arial, sans-serif; color: #54493a; width: 100%; padding: 0 16mm; display: flex; justify-content: space-between;">
  <span>World Hierarchy Atlas · independent research companion · source artwork © 2023 Dylan Louis Monroe, not reproduced</span>
  <span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>`;

async function print(path, file) {
  await page.goto(base + path, { waitUntil: 'networkidle', timeout: 120000 });
  await page.evaluate(() => document.fonts.ready);
  await mkdir(join(file, '..'), { recursive: true });
  await page.pdf({
    path: file,
    format: 'A4',
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: '<div></div>',
    footerTemplate: footer,
    margin: { top: '18mm', bottom: '20mm', left: '16mm', right: '16mm' },
    outline: true,
    tagged: true,
    timeout: 300000,
  });
  console.log(`✔ ${path} → ${file.replace(root, 'out')}`);
  return (await page.title()).replace(/ · World Hierarchy Atlas$/, '');
}

const files = [];
try {
  if (only.has('atlas')) {
    await print('/print/atlas/', join(outDir, 'world-hierarchy-atlas.pdf'));
    files.push({ href: '/exports/pdf/world-hierarchy-atlas.pdf', label: 'Complete atlas (PDF)', kind: 'atlas' });
  }
  if (only.has('categories')) {
    for (const slug of (await readdir(join(root, 'print', 'categories'), { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name)) {
      const title = await print(`/print/categories/${slug}/`, join(outDir, 'categories', `${slug}.pdf`));
      files.push({ href: `/exports/pdf/categories/${slug}.pdf`, label: title, kind: 'category' });
    }
  }
  if (only.has('entities')) {
    for (const slug of (await readdir(join(root, 'print', 'entities'), { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name)) {
      const title = await print(`/print/entities/${slug}/`, join(outDir, 'entities', `${slug}.pdf`));
      files.push({ href: `/exports/pdf/entities/${slug}.pdf`, label: title, kind: 'entity' });
    }
  }
  await writeFile(join(outDir, 'manifest.json'), JSON.stringify({ generatedAt: new Date().toISOString(), files }, null, 2));
  console.log(`\n${files.length} PDFs written to out/exports/pdf/`);
} finally {
  await browser.close();
  server.kill();
}
