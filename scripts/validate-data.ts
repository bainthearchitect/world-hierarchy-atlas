/* Validates the atlas data. Exits non-zero on any error. Usage: npm run validate:data [-- --json] */
import { ENTITIES } from '../src/data/atlas';
import { SOURCES } from '../src/data/sources';
import { CATEGORIES } from '../src/data/categories';
import { TIERS } from '../src/data/tiers';
import { PAGE_CITED_SOURCE_IDS } from '../src/data/page-citations';
import { validateAtlas } from '../src/lib/validate';

const issues = validateAtlas(ENTITIES, SOURCES, CATEGORIES, PAGE_CITED_SOURCE_IDS);
// Tier interpretive sources must exist too
for (const t of TIERS)
  for (const id of t.interpretiveSources)
    if (!SOURCES.some((s) => s.id === id)) issues.push({ level: 'error', rule: 'tier-source-missing', message: `Tier ${t.id} cites unknown source “${id}”.` });

const errors = issues.filter((i) => i.level === 'error');
const warnings = issues.filter((i) => i.level === 'warning');

if (process.argv.includes('--json')) {
  console.log(JSON.stringify({ entities: ENTITIES.length, sources: SOURCES.length, errors, warnings }, null, 2));
} else {
  for (const i of issues) console.log(`${i.level === 'error' ? '✖' : '⚠'} [${i.rule}] ${i.message}`);
  console.log(`\n${ENTITIES.length} entities · ${SOURCES.length} sources · ${errors.length} errors · ${warnings.length} warnings`);
}
process.exit(errors.length ? 1 : 0);
