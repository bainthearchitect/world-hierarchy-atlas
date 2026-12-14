import { defineEntity, link } from '../define';

/**
 * Degrees 4°–33° of the Ancient and Accepted Scottish Rite.
 * Titles follow the Southern Jurisdiction (USA) as recorded by the editors; titles differ in the
 * Northern Masonic Jurisdiction and in other countries. Each title must be confirmed against the
 * current published list, and against the poster's own spelling once atlas-data.json is available.
 */
type BodyKey = 'perfection' | 'rosecroix' | 'kadosh' | 'consistory' | 'supreme';

const BODIES: Record<BodyKey, { name: string; range: string }> = {
  perfection: { name: 'Lodge of Perfection', range: '4°–14°' },
  rosecroix: { name: 'Chapter of Rose Croix', range: '15°–18°' },
  kadosh: { name: 'Council of Kadosh', range: '19°–30°' },
  consistory: { name: 'Consistory', range: '31°–32°' },
  supreme: { name: 'Supreme Council', range: '33°' },
};

const DEGREES: [number, string, BodyKey, string[]][] = [
  [4, 'Secret Master', 'perfection', []],
  [5, 'Perfect Master', 'perfection', []],
  [6, 'Intimate Secretary', 'perfection', []],
  [7, 'Provost and Judge', 'perfection', []],
  [8, 'Intendant of the Building', 'perfection', []],
  [9, 'Elu of the Nine', 'perfection', ['Elect of the Nine']],
  [10, 'Elu of the Fifteen', 'perfection', ['Elect of the Fifteen']],
  [11, 'Elu of the Twelve', 'perfection', ['Elect of the Twelve']],
  [12, 'Master Architect', 'perfection', []],
  [13, 'Royal Arch of Solomon', 'perfection', []],
  [14, 'Perfect Elu', 'perfection', ['Grand Elect, Perfect and Sublime Mason']],
  [15, 'Knight of the East', 'rosecroix', ['Knight of the Sword', 'Knight of the East, of the Sword, or of the Eagle']],
  [16, 'Prince of Jerusalem', 'rosecroix', []],
  [17, 'Knight of the East and West', 'rosecroix', []],
  [18, 'Knight Rose Croix', 'rosecroix', ['Rose Croix']],
  [19, 'Pontiff', 'kadosh', ['Grand Pontiff']],
  [20, 'Master of the Symbolic Lodge', 'kadosh', []],
  [21, 'Noachite, or Prussian Knight', 'kadosh', ['Noachite', 'Prussian Knight']],
  [22, 'Knight of the Royal Axe, or Prince of Libanus', 'kadosh', ['Prince of Libanus', 'Knight of the Royal Axe']],
  [23, 'Chief of the Tabernacle', 'kadosh', []],
  [24, 'Prince of the Tabernacle', 'kadosh', []],
  [25, 'Knight of the Brazen Serpent', 'kadosh', []],
  [26, 'Prince of Mercy, or Scottish Trinitarian', 'kadosh', ['Prince of Mercy', 'Scottish Trinitarian']],
  [27, 'Knight Commander of the Temple', 'kadosh', []],
  [28, 'Knight of the Sun, or Prince Adept', 'kadosh', ['Knight of the Sun', 'Prince Adept']],
  [29, 'Scottish Knight of Saint Andrew', 'kadosh', ['Knight of St. Andrew']],
  [30, 'Knight Kadosh, or Knight of the White and Black Eagle', 'kadosh', ['Knight Kadosh']],
  [31, 'Inspector Inquisitor', 'consistory', []],
  [32, 'Master of the Royal Secret', 'consistory', ['Sublime Prince of the Royal Secret']],
  [33, 'Inspector General', 'supreme', ['Sovereign Grand Inspector General', 'Inspector General Honorary']],
];

function ordinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

export const SCOTTISH_RITE_DEGREES = DEGREES.map(([n, title, bodyKey, aliases]) => {
  const body = BODIES[bodyKey];
  const is33 = n === 33;
  return defineEntity({
    id: `scottish-rite-${n}`,
    name: `${n}° ${title}`,
    canonicalName: title,
    aliases: [title, `${n}°`, `${ordinal(n)} degree`, ...aliases],
    categories: ['scottish-rite-degrees', 'secret-societies'],
    entityType: 'degree',
    period: 'modern',
    regions: ['North America', 'Global'],
    shortDescription: `The ${ordinal(n)} degree of the Ancient and Accepted Scottish Rite, conferred ${is33 ? 'by the Supreme Council' : `in the ${body.name} (${body.range})`} in the Southern Jurisdiction, USA.[^scottishrite-sj]`,
    historicalBackground: is33
      ? 'The 33° is conferred by the Supreme Council on a limited number of members in recognition of service; active members of the Supreme Council hold the title Sovereign Grand Inspector General.[^scottishrite-sj] Albert Pike, who led the Southern Jurisdiction from 1859 to 1891, shaped the Rite’s rituals and published lectures on its degrees in Morals and Dogma (1871).[^pike-1871]'
      : `In the Southern Jurisdiction the Rite confers its degrees through four bodies; the ${body.name} confers ${body.range}.[^scottishrite-sj] Albert Pike extensively revised the degree rituals in the mid-nineteenth century, and his Morals and Dogma (1871) contains a lecture keyed to each degree.[^pike-1871]`,
    purposeAndActivities:
      'Degrees are allegorical dramas and lectures intended to teach moral and philosophical lessons. They confer no authority outside the Rite.',
    leadership: 'Conferred under the authority of the Supreme Council of the relevant jurisdiction.[^scottishrite-sj]',
    legalStatus: 'A ritual and honorific status within a lawful fraternal organisation; not a legal office.',
    independentAssessment:
      'Documented: the degree exists within the Rite’s published system. Higher numbers denote ritual progression, not command over lower-degree members, Craft lodges or outside institutions.',
    evidenceStatus: 'documented',
    connections: [
      link('scottish-rite', 'degree-of', 'documented', `The ${ordinal(n)} degree is conferred under the Scottish Rite’s ${body.name}.`, ['scottishrite-sj', 'pike-1871']),
    ],
    editorialTodos: [
      'Confirm the degree title against the current Southern Jurisdiction list; record the Northern Masonic Jurisdiction title separately if the poster uses it.',
    ],
  });
});
