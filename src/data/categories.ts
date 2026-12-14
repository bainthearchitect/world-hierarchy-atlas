import type { Category, CategorySlug } from '@/lib/types';

/**
 * Independent category bands. These are the atlas's own editorial grouping and are
 * separate from the source map's five tiers. A band is linked to a tier only where the
 * tier's own title names the band's subject matter ("tier-definition"); otherwise its
 * tier placement is pending verification against the poster.
 */
export const CATEGORIES: Category[] = [
  {
    slug: 'divine-spiritual',
    name: 'Divine and spiritual concepts',
    short: 'Divine & spiritual',
    description:
      'Philosophical and theological concepts of an ultimate source, divine reason, or cosmic intermediaries, drawn chiefly from Platonist, Neoplatonist and Gnostic traditions.',
    tierByDefinition: null,
    tierRationale: 'No tier title names divine concepts; placement on the poster is pending verification.',
    icon: 'Sun',
  },
  {
    slug: 'angelic-hierarchy',
    name: 'Angelic hierarchy',
    short: 'Angelic hierarchy',
    description:
      'The nine "choirs" of angels systematised by Pseudo-Dionysius the Areopagite and discussed by medieval theologians. These are theological classifications, not empirical claims.',
    tierByDefinition: 'aether',
    tierRationale: 'The apex tier is titled "Aether: Angelic Realm".',
    icon: 'Feather',
  },
  {
    slug: 'cosmic-laws',
    name: 'Universal / cosmic laws',
    short: 'Cosmic laws',
    description:
      'Systems of "universal laws" from modern esoteric and New Thought literature. Their status is philosophical or devotional; they are not laws in the scientific sense.',
    tierByDefinition: null,
    tierRationale: 'No tier title names cosmic laws; placement on the poster is pending verification.',
    icon: 'Infinity',
  },
  {
    slug: 'extradimensional',
    name: 'Extradimensional entities',
    short: 'Extradimensional',
    description:
      'Beings described in religious texts or modern conspiracy literature as existing outside ordinary physical reality. Ancient sources are documented as texts; modern claims are unverified.',
    tierByDefinition: null,
    tierRationale: '"Extradimensional" is not the same as "off-world"; placement on the poster is pending verification.',
    icon: 'Orbit',
  },
  {
    slug: 'off-world-mythology',
    name: 'Off-world and ancient mythology',
    short: 'Off-world & mythology',
    description:
      'Ancient deities, lost lands and alleged extraterrestrial groups. The atlas distinguishes what ancient texts say from modern "ancient astronaut" reinterpretations, which specialists reject.',
    tierByDefinition: 'tektite',
    tierRationale:
      'The fourth tier is titled "Tektite: Extraterrestrials / Off-world". Only alleged off-world beings are placed there by definition; terrestrial myths (e.g. Atlantis) remain pending.',
    icon: 'Star',
  },
  {
    slug: 'priesthoods-religious',
    name: 'Priesthoods and religious institutions',
    short: 'Priesthoods & religion',
    description:
      'Religious institutions and orders with documented histories, legal identities and published governance.',
    tierByDefinition: 'gold',
    tierRationale: 'The third tier is titled "Gold: Priesthoods & Bloodlines".',
    icon: 'Church',
  },
  {
    slug: 'bloodlines-monarchy',
    name: 'Bloodlines, monarchy and nobility',
    short: 'Bloodlines & monarchy',
    description:
      'Royal houses, historical dynasties and "bloodline" theses. Dynasties are documented history; claims that families secretly govern the world are unverified and have often been used to target minorities.',
    tierByDefinition: 'gold',
    tierRationale: 'The third tier is titled "Gold: Priesthoods & Bloodlines".',
    icon: 'Crown',
  },
  {
    slug: 'secret-societies',
    name: 'Secret societies and fraternal orders',
    short: 'Secret societies',
    description:
      'Fraternal orders, initiatory societies and alleged secret groups. Many are lawful membership organisations with public headquarters; some existed only briefly; some are hoaxes.',
    tierByDefinition: 'silver',
    tierRationale: 'The second tier is titled "Silver: Secret Societies & Think Tanks".',
    icon: 'KeyRound',
  },
  {
    slug: 'think-tanks',
    name: 'Think tanks and international councils',
    short: 'Think tanks & councils',
    description:
      'Policy institutes, foreign-affairs councils and private conferences. Most publish membership, funding and output; their influence on policy is a subject of legitimate scholarly debate.',
    tierByDefinition: 'silver',
    tierRationale: 'The second tier is titled "Silver: Secret Societies & Think Tanks".',
    icon: 'Brain',
  },
  {
    slug: 'intelligence-military',
    name: 'Intelligence and military organizations',
    short: 'Intelligence & military',
    description:
      'State intelligence services, alliances and defence bodies. Their documented activities — including documented abuses — are recorded from official histories, inquiries and scholarship.',
    tierByDefinition: null,
    tierRationale: 'No tier title names intelligence or military bodies; placement on the poster is pending verification.',
    icon: 'Shield',
  },
  {
    slug: 'international-law',
    name: 'International law and institutions',
    short: 'International law',
    description:
      'Treaty-based international organisations, courts and legal instruments — plus legal concepts that are misused in pseudolegal theories.',
    tierByDefinition: null,
    tierRationale: 'No tier title names international institutions; placement on the poster is pending verification.',
    icon: 'Scale',
  },
  {
    slug: 'finance-central-banking',
    name: 'Finance and central banking',
    short: 'Finance & central banking',
    description:
      'Central banks, international financial institutions, market infrastructure and large asset managers, documented from their founding statutes and published reports.',
    tierByDefinition: null,
    tierRationale: 'No tier title names finance; placement on the poster is pending verification.',
    icon: 'Coins',
  },
  {
    slug: 'corporations-industries',
    name: 'Corporations and industries',
    short: 'Corporations',
    description:
      'Companies and industrial sectors. Public companies file audited reports; size and market power are documented facts and do not by themselves indicate coordination.',
    tierByDefinition: null,
    tierRationale: 'No tier title names corporations; placement on the poster is pending verification.',
    icon: 'Factory',
  },
  {
    slug: 'government-legal-political',
    name: 'Government, legal and political systems',
    short: 'Government & law',
    description:
      'Constitutional concepts, legal institutions and political terms, including contested terms such as "deep state".',
    tierByDefinition: null,
    tierRationale: 'No tier title names government; placement on the poster is pending verification.',
    icon: 'Landmark',
  },
  {
    slug: 'media-education-sports',
    name: 'Media, education, sports and entertainment',
    short: 'Media & culture',
    description:
      'Broadcasters, news agencies, film industry, universities and sporting bodies — including documented government–media relationships and the disputed claims built on them.',
    tierByDefinition: null,
    tierRationale: 'No tier title names media; placement on the poster is pending verification.',
    icon: 'Tv',
  },
  {
    slug: 'population-rhetoric',
    name: 'Population / social influence rhetoric',
    short: 'Influence rhetoric',
    description:
      'Phrases and frameworks about influencing populations — from classical satire to propaganda theory to modern slogans. The atlas traces where each phrase actually comes from.',
    tierByDefinition: null,
    tierRationale:
      'The base tier is titled "Bronze: General Population", but rhetoric about a population is not the population itself; placement is pending verification.',
    icon: 'Users',
  },
  {
    slug: 'scottish-rite-degrees',
    name: 'Scottish Rite degree list (4°–33°)',
    short: 'Scottish Rite 4°–33°',
    description:
      'The thirty degrees conferred by the Ancient and Accepted Scottish Rite of Freemasonry above the three Craft (Blue Lodge) degrees. Titles follow the Southern Jurisdiction (USA) and vary by jurisdiction.',
    tierByDefinition: 'silver',
    tierRationale: 'Degrees of a fraternal order; the second tier is titled "Silver: Secret Societies & Think Tanks".',
    icon: 'ScrollText',
  },
  {
    slug: 'unresolved-labels',
    name: 'Unresolved source-map labels',
    short: 'Unresolved labels',
    description:
      'Labels identified as appearing on the source map whose meaning, referent or evidential basis could not be established. Each record states why it is unresolved; none is filled in with guesses.',
    tierByDefinition: null,
    tierRationale: 'Tier placement for these labels must be read from the poster itself.',
    icon: 'CircleHelp',
  },
];

export const CATEGORY_BY_SLUG: Record<CategorySlug, Category> = Object.fromEntries(
  CATEGORIES.map((c) => [c.slug, c]),
) as Record<CategorySlug, Category>;

export const CATEGORY_SLUGS = CATEGORIES.map((c) => c.slug);
