import { describe, expect, it } from 'vitest';
import { ENTITIES, ENTITY_BY_ID } from '@/data/atlas';
import { SOURCE_BY_ID } from '@/data/sources';
import { BRIEF_UNCERTAIN_IDS } from '@/lib/validate';
import { EVIDENCE_STATUS, EVIDENCE_STATUS_ORDER, EDGE_EVIDENCE } from '@/lib/evidence';

describe('evidence classification', () => {
  it('defines a label, description and statement kind for every status', () => {
    for (const s of EVIDENCE_STATUS_ORDER) {
      expect(EVIDENCE_STATUS[s].label).toBeTruthy();
      expect(EVIDENCE_STATUS[s].description.length).toBeGreaterThan(20);
    }
    expect(EVIDENCE_STATUS.unresolved.statementKind).toBe('unknown');
  });

  it('matches the brief’s edge styles', () => {
    expect(EDGE_EVIDENCE.documented.dash).toBeUndefined();
    expect(EDGE_EVIDENCE.scholarly.dash).toBeDefined();
    expect(EDGE_EVIDENCE['source-map'].dash).toBeDefined();
    expect(EDGE_EVIDENCE.disputed.outline).toBe(true);
  });

  it.each(BRIEF_UNCERTAIN_IDS)('keeps the uncertain term %s unresolved, with a reason and its source spelling', (id) => {
    const e = ENTITY_BY_ID[id];
    expect(e).toBeDefined();
    expect(e.evidenceStatus).toBe('unresolved');
    expect(e.unresolvedReason?.length).toBeGreaterThan(20);
    expect(e.sourceSpelling).toBeTruthy();
    expect(e.foundingDate).toBeUndefined();
    expect(e.founder).toBeUndefined();
    expect(e.headquarters).toBeUndefined();
  });

  it('preserves source spellings exactly (no silent correction)', () => {
    expect(ENTITY_BY_ID['gfol'].sourceSpelling).toBe('G.F.O.L.');
    expect(ENTITY_BY_ID['giza-intelligence-group'].sourceSpelling).toBe('GIZA Intelligence Group');
  });

  it('never marks presence on the poster as verified without poster data', () => {
    for (const e of ENTITIES) {
      if (e.sourceMapPresence === 'unverified') expect(e.sourceSpellingVerified).toBe(false);
      if (e.sourceMapPresence !== 'source-data') expect(e.tierBasis).not.toBe('source-data');
    }
  });

  it('gives unverified-presence records an explicit research TODO', () => {
    for (const e of ENTITIES.filter((x) => x.sourceMapPresence === 'unverified')) {
      expect(e.editorialTodos.some((t) => t.startsWith('Verify presence'))).toBe(true);
    }
  });

  it('backs every documented record with at least one evidence-grade source', () => {
    const grade = new Set(['primary', 'official', 'legal', 'academic', 'reference', 'journalism']);
    for (const e of ENTITIES.filter((x) => x.evidenceStatus === 'documented')) {
      expect(e.sources.some((id) => grade.has(SOURCE_BY_ID[id].type)), e.id).toBe(true);
    }
  });

  it('attaches a context note to records on sensitive subjects', () => {
    for (const id of ['mothers-of-darkness', 'grand-zion', 'reptilian-thesis', 'thirteen-bloodlines', 'mossad']) {
      expect(ENTITY_BY_ID[id]?.sensitivityNote ?? ENTITY_BY_ID[id]?.independentAssessment, id).toBeTruthy();
    }
    expect(ENTITY_BY_ID['grand-zion'].sensitivityNote).toMatch(/Jewish|Zion/);
  });
});
