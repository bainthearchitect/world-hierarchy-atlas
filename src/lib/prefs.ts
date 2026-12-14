/**
 * Local, non-sensitive display preferences only. No identifiers, history or submissions are stored here.
 */
import type { EdgeEvidence } from './types';

export const PREFS_KEY = 'wha:prefs:v1';

export interface Prefs {
  pyramidView: 'source-map' | 'evidence';
  graphEvidence: EdgeEvidence[];
  graphShowDegrees: boolean;
  graphHideIsolated: boolean;
  entitySort: 'alpha' | 'chrono' | 'coverage';
}

export const DEFAULT_PREFS: Prefs = {
  pyramidView: 'source-map',
  graphEvidence: ['documented', 'scholarly', 'source-map', 'disputed'],
  graphShowDegrees: false,
  graphHideIsolated: true,
  entitySort: 'alpha',
};

const EDGE_VALUES: EdgeEvidence[] = ['documented', 'scholarly', 'source-map', 'disputed'];

/** Parses stored preferences defensively; unknown or malformed values fall back to defaults. */
export function parsePrefs(raw: string | null): Prefs {
  if (!raw) return { ...DEFAULT_PREFS };
  try {
    const p = JSON.parse(raw) as Partial<Prefs>;
    return {
      pyramidView: p.pyramidView === 'evidence' ? 'evidence' : 'source-map',
      graphEvidence: Array.isArray(p.graphEvidence) ? p.graphEvidence.filter((x): x is EdgeEvidence => EDGE_VALUES.includes(x)) : DEFAULT_PREFS.graphEvidence,
      graphShowDegrees: typeof p.graphShowDegrees === 'boolean' ? p.graphShowDegrees : DEFAULT_PREFS.graphShowDegrees,
      graphHideIsolated: typeof p.graphHideIsolated === 'boolean' ? p.graphHideIsolated : DEFAULT_PREFS.graphHideIsolated,
      entitySort: p.entitySort === 'chrono' || p.entitySort === 'coverage' ? p.entitySort : 'alpha',
    };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function loadPrefs(): Prefs {
  if (typeof window === 'undefined') return { ...DEFAULT_PREFS };
  try {
    return parsePrefs(window.localStorage.getItem(PREFS_KEY));
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function savePrefs(patch: Partial<Prefs>): Prefs {
  const next = { ...loadPrefs(), ...patch };
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable: preferences simply do not persist */
  }
  return next;
}
