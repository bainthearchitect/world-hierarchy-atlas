import { describe, expect, it } from 'vitest';
import { extractCitationIds, numberFootnotes, parseCitations, stripCitations } from '@/lib/citations';
import { csvCell, toCsv } from '@/lib/csv';
import { entitiesCsv } from '@/data/exports';
import { ENTITIES } from '@/data/atlas';

describe('citations', () => {
  const t = 'Founded in 1930.[^bis] Expanded later.[^toniolo-2005][^bis]';
  it('extracts ids in order', () => expect(extractCitationIds(t)).toEqual(['bis', 'toniolo-2005', 'bis']));
  it('parses into segments', () => {
    expect(parseCitations(t).map((s) => s.kind)).toEqual(['text', 'cite', 'text', 'cite', 'cite']);
  });
  it('strips markers cleanly', () => expect(stripCitations('A claim [^x]. Next.')).toBe('A claim. Next.'));
  it('numbers footnotes by first appearance, then appends the rest', () => {
    const n = numberFootnotes([t], ['other', 'bis']);
    expect([...n.entries()]).toEqual([
      ['bis', 1],
      ['toniolo-2005', 2],
      ['other', 3],
    ]);
  });
});

describe('CSV export', () => {
  it('quotes commas, quotes and newlines', () => {
    expect(csvCell('a,b')).toBe('"a,b"');
    expect(csvCell('say "hi"')).toBe('"say ""hi"""');
    expect(csvCell(['x', 'y'])).toBe('x; y');
    expect(csvCell(null)).toBe('');
  });
  it('neutralises spreadsheet formula injection', () => {
    expect(csvCell('=HYPERLINK("x")').startsWith("\"'=")).toBe(true);
    expect(csvCell('+1')).toBe("'+1");
  });
  it('builds a header and one row per record', () => {
    expect(toCsv([{ a: 1, b: 'x' }], [{ key: 'a', header: 'A' }, { key: 'b', header: 'B' }])).toBe('A,B\r\n1,x\r\n');
    const csv = entitiesCsv();
    const lines = csv.trim().split('\r\n');
    expect(lines[0].startsWith('id,name,sourceSpelling')).toBe(true);
    expect(csv).not.toContain('[^');
    // Every record id appears at the start of a row.
    for (const e of ENTITIES) expect(csv).toContain(`\r\n${e.id},`);
  });
});
