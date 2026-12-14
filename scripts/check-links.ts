/**
 * Checks every source URL and writes reports/link-check-<date>.json.
 *   npm run check:links [-- --strict]
 * Results are advisory: a reachable URL still has to be opened and read by an editor before
 * an access date is recorded in src/data/sources.ts.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { SOURCES } from '../src/data/sources';
import { isWellFormedUrl } from '../src/lib/validate';

type Result = { id: string; url: string; status: number | null; ok: boolean; finalUrl?: string; error?: string; ms: number };

const UA = 'WorldHierarchyAtlas-LinkCheck/1.0 (+static research site; link validation)';
const TIMEOUT = 15000;

async function check(id: string, url: string): Promise<Result> {
  const t0 = Date.now();
  const attempt = async (method: 'HEAD' | 'GET') => {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT);
    try {
      return await fetch(url, { method, redirect: 'follow', signal: ctrl.signal, headers: { 'User-Agent': UA } });
    } finally {
      clearTimeout(timer);
    }
  };
  try {
    let res = await attempt('HEAD');
    if (res.status === 405 || res.status === 403 || res.status === 501) res = await attempt('GET');
    return { id, url, status: res.status, ok: res.ok, finalUrl: res.url !== url ? res.url : undefined, ms: Date.now() - t0 };
  } catch (e) {
    return { id, url, status: null, ok: false, error: (e as Error).message, ms: Date.now() - t0 };
  }
}

async function main() {
  const targets = SOURCES.filter((s) => s.url).map((s) => ({ id: s.id, url: s.url! }));
  const malformed = targets.filter((t) => !isWellFormedUrl(t.url));
  const results: Result[] = [];
  const queue = targets.filter((t) => isWellFormedUrl(t.url));
  const workers = Array.from({ length: 6 }, async () => {
    for (let t = queue.shift(); t; t = queue.shift()) {
      const r = await check(t.id, t.url);
      results.push(r);
      console.log(`${r.ok ? '✔' : '✖'} ${String(r.status ?? '---').padEnd(3)} ${r.id} ${r.url}${r.error ? ` (${r.error})` : ''}`);
    }
  });
  await Promise.all(workers);
  results.sort((a, b) => a.id.localeCompare(b.id));
  const date = new Date().toISOString().slice(0, 10);
  mkdirSync('reports', { recursive: true });
  const file = `reports/link-check-${date}.json`;
  writeFileSync(file, JSON.stringify({ checkedAt: new Date().toISOString(), malformed, results }, null, 2));
  const bad = results.filter((r) => !r.ok);
  console.log(`\n${results.length} checked · ${results.length - bad.length} reachable · ${bad.length} failed · ${malformed.length} malformed → ${file}`);
  if (process.argv.includes('--strict') && (bad.length || malformed.length)) process.exit(1);
}

main();
