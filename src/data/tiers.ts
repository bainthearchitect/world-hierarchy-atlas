import type { Tier, TierId } from '@/lib/types';

const PENDING_LETTER =
  'The fuller wording of the source letter for this tier could not be consulted from the build environment; this description is limited to the tier title as transcribed in the project brief and must be checked against the original letter.';

/**
 * The five named tiers of the source map, ordered from the base of the pyramid (1) to the apex (5).
 * Tier titles are the source's; the interpretive notes are the atlas's own and are labelled as such.
 */
export const TIERS: Tier[] = [
  {
    id: 'bronze',
    order: 1,
    name: 'Bronze',
    sourceLabel: 'Bronze: General Population',
    subtitle: 'General Population',
    sourceMapDescription: `The source map's base tier is titled "Bronze: General Population". ${PENDING_LETTER}`,
    interpretiveNote:
      'The metal sequence bronze–silver–gold echoes two classical hierarchies — Hesiod\'s "races" or ages of humanity (golden, silver, bronze, heroic, iron) and the "myth of the metals" in Plato\'s Republic, where rulers have gold, auxiliaries silver, and farmers and craftsmen iron and bronze in their souls. Whether the mapmaker intended either allusion is not established.',
    interpretiveSources: ['hesiod-west-1988', 'plato-republic-grube-1992'],
  },
  {
    id: 'silver',
    order: 2,
    name: 'Silver',
    sourceLabel: 'Silver: Secret Societies & Think Tanks',
    subtitle: 'Secret Societies & Think Tanks',
    sourceMapDescription: `The second tier is titled "Silver: Secret Societies & Think Tanks". ${PENDING_LETTER}`,
    interpretiveNote:
      'The tier groups bodies that differ sharply in kind — publicly registered policy institutes with published membership and finances sit beside fraternal orders with private rituals and alleged groups for which no evidence exists. Grouping them does not establish any shared function or coordination.',
    interpretiveSources: ['plato-republic-grube-1992'],
  },
  {
    id: 'gold',
    order: 3,
    name: 'Gold',
    sourceLabel: 'Gold: Priesthoods & Bloodlines',
    subtitle: 'Priesthoods & Bloodlines',
    sourceMapDescription: `The third tier is titled "Gold: Priesthoods & Bloodlines". ${PENDING_LETTER}`,
    interpretiveNote:
      'Framings of power by "bloodline" have a long history in conspiracy literature, where they have repeatedly been used to target ethnic and religious groups. The atlas documents religious institutions and dynasties as historical institutions and does not treat descent, ethnicity or religion as evidence of control.',
    interpretiveSources: ['barkun-2013', 'hesiod-west-1988'],
  },
  {
    id: 'tektite',
    order: 4,
    name: 'Tektite',
    sourceLabel: 'Tektite: Extraterrestrials / Off-world',
    subtitle: 'Extraterrestrials / Off-world',
    sourceMapDescription: `The fourth tier is titled "Tektite: Extraterrestrials / Off-world". ${PENDING_LETTER}`,
    interpretiveNote:
      'A tektite is a natural glass body formed when a meteorite impact melts and ejects terrestrial material — a material literally produced by an encounter with something from beyond Earth, which may explain the choice of name for an "off-world" tier. No evidence supports the existence of extraterrestrial actors in human affairs.',
    interpretiveSources: ['britannica-tektite'],
  },
  {
    id: 'aether',
    order: 5,
    name: 'Aether',
    sourceLabel: 'Aether: Angelic Realm',
    subtitle: 'Angelic Realm',
    sourceMapDescription: `The apex tier is titled "Aether: Angelic Realm". ${PENDING_LETTER}`,
    interpretiveNote:
      'In Aristotle\'s cosmology aether is the "fifth element", the incorruptible substance of the heavens, distinct from earth, water, air and fire. Placing an angelic realm in an aether tier follows a long tradition of locating spiritual beings in the celestial spheres. This is a theological and philosophical subject, not an empirical one.',
    interpretiveSources: ['aristotle-de-caelo', 'sep-aristotle-natphil'],
  },
];

export const TIER_BY_ID: Record<TierId, Tier> = Object.fromEntries(TIERS.map((t) => [t.id, t])) as Record<TierId, Tier>;

/** Base-to-apex order. */
export const TIER_ORDER: TierId[] = ['bronze', 'silver', 'gold', 'tektite', 'aether'];
