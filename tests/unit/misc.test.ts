import { describe, expect, it } from 'vitest';
import { parsePrefs, DEFAULT_PREFS } from '@/lib/prefs';
import { validateSubmission, intakeUrl, type Submission } from '@/lib/submissions';
import { pyramidBands } from '@/lib/pyramid';
import { atlasCoverage, reviewQueue } from '@/lib/coverage';
import { ENTITIES } from '@/data/atlas';
import { SOURCES } from '@/data/sources';
import { collectTimeline, groupByEra } from '@/lib/timeline';
import { escapeXml, graphToSvg } from '@/lib/graph-svg';
import { overviewSvg } from '@/data/exports';

describe('preferences', () => {
  it('falls back to defaults on bad input and ignores unknown values', () => {
    expect(parsePrefs(null)).toEqual(DEFAULT_PREFS);
    expect(parsePrefs('{not json')).toEqual(DEFAULT_PREFS);
    expect(parsePrefs(JSON.stringify({ pyramidView: 'evidence', graphEvidence: ['documented', 'bogus'], entitySort: 'x' }))).toEqual({
      ...DEFAULT_PREFS,
      pyramidView: 'evidence',
      graphEvidence: ['documented'],
    });
  });
});

describe('submissions', () => {
  it('validates input', () => {
    expect(validateSubmission({ kind: 'error-report', entityId: null, summary: 'hi', details: '' })).toHaveLength(1);
    expect(validateSubmission({ kind: 'source-suggestion', entityId: 'x', summary: 'A better source', details: '', sourceTitle: 'T', sourceUrl: 'javascript:alert(1)' })).toHaveLength(1);
    expect(validateSubmission({ kind: 'source-suggestion', entityId: 'x', summary: 'A better source', details: '', sourceTitle: 'T', sourceUrl: 'https://example.org' })).toEqual([]);
  });
  it('builds an intake link only when configured', () => {
    const s: Submission = { id: '1', kind: 'error-report', entityId: 'bis', createdAt: '', status: 'pending-review', summary: 'Date wrong', details: 'd' };
    expect(intakeUrl(undefined, s)).toBeNull();
    const u = new URL(intakeUrl('https://example.org/issues/new', s)!);
    expect(u.searchParams.get('title')).toContain('Date wrong');
  });
});

describe('pyramid geometry', () => {
  it('stacks five non-overlapping bands that narrow towards the apex', () => {
    const bands = pyramidBands(['bronze', 'silver', 'gold', 'tektite', 'aether'], 300, 300, 10);
    expect(bands).toHaveLength(5);
    for (let i = 1; i < bands.length; i++) {
      expect(bands[i].yBottom).toBeLessThanOrEqual(bands[i - 1].yTop);
      expect(bands[i].halfBottom).toBeLessThan(bands[i - 1].halfBottom);
    }
  });
});

describe('coverage and review queue', () => {
  it('reports the atlas as incomplete while the label list is missing', () => {
    const c = atlasCoverage(ENTITIES, SOURCES, false);
    expect(c.complete).toBe(false);
    expect(c.incompleteReasons[0]).toMatch(/atlas-data\.json/);
  });
  it('puts sensitive and unresolved records first', () => {
    const q = reviewQueue(ENTITIES);
    expect(q[0].priority).toBe('high');
    const firstLow = q.findIndex((x) => x.priority === 'low');
    expect(q.slice(0, firstLow).every((x) => x.priority !== 'low')).toBe(true);
  });
});

describe('timeline', () => {
  it('sorts events and groups them by era', () => {
    const items = collectTimeline(ENTITIES);
    expect(items.map((i) => i.year)).toEqual([...items.map((i) => i.year)].sort((a, b) => a - b));
    expect(groupByEra(items).reduce((a, g) => a + g.items.length, 0)).toBe(items.length);
    expect(items.some((i) => i.kind === 'claimed')).toBe(true);
  });
});

describe('SVG export', () => {
  it('escapes text and produces a standalone document with attribution', () => {
    expect(escapeXml('<a & "b">')).toBe('&lt;a &amp; &quot;b&quot;&gt;');
    const svg = graphToSvg([], [], { title: 'T <x>', footer: ['© test'] });
    expect(svg).toContain('T &lt;x&gt;');
    const overview = overviewSvg();
    expect(overview.startsWith('<?xml')).toBe(true);
    expect(overview).toContain('Dylan Louis Monroe');
    expect(overview).toContain('not reproduced');
  });
});
