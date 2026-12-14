import type { CategorySlug, Entity, EvidenceStatus, TierId, TimelineEvent } from './types';
import { formatYear } from './format';

export interface TimelineItem extends TimelineEvent {
  key: string;
  entityId: string;
  entityName: string;
  entityStatus: EvidenceStatus;
  categories: CategorySlug[];
  tier: TierId | null;
}

export function collectTimeline(entities: Entity[]): TimelineItem[] {
  const items: TimelineItem[] = [];
  for (const e of entities)
    e.timeline.forEach((t, i) =>
      items.push({ ...t, key: `${e.id}-${i}`, entityId: e.id, entityName: e.name, entityStatus: e.evidenceStatus, categories: e.categories, tier: e.tier }),
    );
  return items.sort((a, b) => a.year - b.year || a.entityName.localeCompare(b.entityName));
}

export interface Era {
  id: string;
  label: string;
  from: number;
  to: number;
}

export const ERAS: Era[] = [
  { id: 'ancient', label: 'Antiquity (to 500 CE)', from: -100000, to: 499 },
  { id: 'medieval', label: 'Medieval (500–1499)', from: 500, to: 1499 },
  { id: 'early-modern', label: 'Early modern (1500–1799)', from: 1500, to: 1799 },
  { id: 'nineteenth', label: 'Nineteenth century', from: 1800, to: 1899 },
  { id: 'twentieth-early', label: '1900–1945', from: 1900, to: 1945 },
  { id: 'twentieth-late', label: '1946–1999', from: 1946, to: 1999 },
  { id: 'contemporary', label: '2000–present', from: 2000, to: 9999 },
];

export function eraOf(year: number): Era {
  return ERAS.find((e) => year >= e.from && year <= e.to) ?? ERAS[ERAS.length - 1];
}

export function groupByEra(items: TimelineItem[]): { era: Era; items: TimelineItem[] }[] {
  return ERAS.map((era) => ({ era, items: items.filter((i) => i.year >= era.from && i.year <= era.to) })).filter((g) => g.items.length);
}

export { formatYear };
