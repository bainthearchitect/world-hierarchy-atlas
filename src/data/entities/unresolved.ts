import { defineEntity, type EntityInput } from '../define';

/**
 * Labels named in the project brief as appearing on the source map whose meaning is unresolved.
 * Spelling is transcribed from the brief and is NOT yet verified against the poster.
 * Nothing here is filled in with guesses: candidate readings are listed, none is asserted.
 */
const base = {
  categories: ['unresolved-labels'],
  entityType: 'label',
  period: 'undated',
  regions: ['Non-geographic'],
  sourceMapPresence: 'brief-confirmed',
  sourceSpellingVerified: false,
  evidenceStatus: 'unresolved',
  sources: ['wha-brief', 'dlm-letter-2023'],
  leadership: 'Unknown. No publicly documented person or body is associated with this label.',
  legalStatus: 'Unknown. No registered organisation of this name has been identified.',
  historicalBackground: 'No documented history could be established for this label from the sources available to the project.',
  purposeAndActivities: 'Unknown. The source materials available to the project do not describe any purpose or activity.',
} satisfies Partial<EntityInput>;

const STD_TODOS = [
  'Consult the source letter (dlm-letter-2023) for any definition of this label.',
  'Confirm exact spelling, capitalisation and tier placement against the poster.',
];

const STD_REASON =
  'The label is not defined in any source available to the project, and the source letter could not be consulted from the build environment. No reliable source establishes what it refers to.';

export const UNRESOLVED_ENTITIES = [
  defineEntity({
    ...base,
    id: 'pindar',
    name: 'Pindar',
    sourceSpelling: 'Pindar',
    shortDescription: 'A source-map label whose intended referent is not explained in the materials available to this project.',
    candidateReadings: [
      'Pindar (c. 518–438 BCE), the ancient Greek lyric poet.[^britannica-pindar] Nothing in the available material indicates the poet is meant.',
      'A figure called “Pindar” that, according to online conspiracy material, heads a reptilian hierarchy. The primary text for this usage has not been located, so the attribution is unconfirmed.',
    ],
    unresolvedReason: `${STD_REASON} The two candidate readings cannot be distinguished without the letter.`,
    independentAssessment:
      'Unresolved. No evidence establishes that any person, office or group operates under this name. The atlas records only that the label appears on the map.',
    editorialTodos: [...STD_TODOS, 'Locate and cite the primary text for the reptilian-hierarchy usage of “Pindar”, if one exists.'],
  }),
  defineEntity({
    ...base,
    id: 'navi',
    name: 'Navi',
    sourceSpelling: 'Navi',
    shortDescription: 'A source-map label with no established meaning.',
    candidateReadings: [
      'Hebrew nāvî, “prophet”, a biblical term. There is no evidence the label refers to it, and the atlas does not treat Hebrew vocabulary as evidence of any group’s role.',
      'Na’vi, the fictional humanoid people of the film Avatar (2009).',
      'An acronym (e.g. N.A.V.I.) — no expansion has been found.',
    ],
    unresolvedReason: STD_REASON,
    independentAssessment: 'Unresolved. None of the candidate readings is supported by the available sources.',
    editorialTodos: STD_TODOS,
  }),
  defineEntity({
    ...base,
    id: 'gfol',
    name: 'G.F.O.L.',
    sourceSpelling: 'G.F.O.L.',
    aliases: ['GFOL'],
    shortDescription: 'An unexpanded acronym on the source map.',
    candidateReadings: [
      '“Galactic Federation of Light”, a term used in New Age channelled literature for an alleged alliance of benevolent extraterrestrials. This is the most frequently suggested expansion but is not confirmed as the mapmaker’s meaning.',
    ],
    unresolvedReason: `${STD_REASON} The acronym is not expanded in any available source.`,
    independentAssessment:
      'Unresolved. Even if the suggested expansion is correct, there is no evidence that such a federation exists; it would be classed as an unverified belief.',
    editorialTodos: [...STD_TODOS, 'Cite a scholarly description of “Galactic Federation” channelling literature if the expansion is confirmed.'],
  }),
  defineEntity({
    ...base,
    id: 'giza-intelligence-group',
    name: 'GIZA Intelligence Group',
    sourceSpelling: 'GIZA Intelligence Group',
    shortDescription: 'A source-map label naming an apparent intelligence organisation that could not be identified.',
    candidateReadings: [
      'Giza is the Egyptian city whose plateau holds the Great Pyramid. No organisation called “GIZA Intelligence Group” has been identified in official registers, scholarship or journalism available to the project.',
    ],
    unresolvedReason: `${STD_REASON} No organisation of this name could be found.`,
    independentAssessment: 'Unresolved. The atlas found no evidence that an organisation of this name exists.',
    editorialTodos: STD_TODOS,
  }),
  defineEntity({
    ...base,
    id: 'council-of-13',
    name: 'Council of 13',
    sourceSpelling: 'Council of 13',
    aliases: ['Council of Thirteen'],
    shortDescription: 'A source-map label naming an alleged ruling council of thirteen.',
    candidateReadings: [
      'Fritz Springmeier’s thesis of thirteen “Illuminati bloodlines”.[^springmeier-1995] Whether the label alludes to it is unconfirmed.',
      'Councils “of thirteen” appear in several unrelated conspiracy narratives; no single referent is established.',
    ],
    unresolvedReason: STD_REASON,
    independentAssessment:
      'Unresolved. No evidence establishes the existence of a ruling council of thirteen. If the label refers to a bloodline thesis, that thesis is itself unverified (see the Thirteen Bloodlines entry).',
    editorialTodos: STD_TODOS,
  }),
  defineEntity({
    ...base,
    id: 'mothers-of-darkness',
    name: 'Mothers of Darkness',
    sourceSpelling: 'Mothers of Darkness',
    shortDescription: 'A source-map label associated, in online conspiracy material, with allegations of organised ritual abuse.',
    sensitivityNote:
      'This label is associated online with allegations of organised ritual child abuse. Official and scholarly investigations of similar allegations in the 1980s–1990s found no evidence of organised satanic ritual abuse.[^la-fontaine-1994][^lanning-1992][^la-fontaine-1998] The atlas does not repeat locations or names attached to these allegations: no credible evidence supports them, and repeating them could direct harassment at private people and property.',
    candidateReadings: [
      'An alleged secret group or site named in late-twentieth-century ritual-abuse conspiracy literature. The primary text has not yet been identified.',
    ],
    unresolvedReason: `${STD_REASON} The allegations associated with the label are unsupported.`,
    independentAssessment:
      'Unresolved and unsupported. The pattern of such allegations has been studied as a social phenomenon; investigations did not substantiate organised ritual abuse.[^la-fontaine-1998]',
    editorialTodos: [...STD_TODOS, 'Identify the primary conspiracy text for this label without repeating private names or addresses.'],
  }),
  defineEntity({
    ...base,
    id: 'hexagon-group',
    name: 'Hexagon Group',
    sourceSpelling: 'Hexagon Group',
    shortDescription: 'A source-map label naming an apparent group that could not be identified.',
    unresolvedReason: `${STD_REASON} No group of this name could be found in the available sources.`,
    independentAssessment: 'Unresolved. The atlas found no evidence that a group of this name exists.',
    editorialTodos: STD_TODOS,
  }),
  defineEntity({
    ...base,
    id: 'octagon-group',
    name: 'Octagon Group',
    sourceSpelling: 'Octagon Group',
    shortDescription: 'A source-map label naming an apparent group that could not be identified.',
    unresolvedReason: `${STD_REASON} No group of this name could be found in the available sources.`,
    independentAssessment: 'Unresolved. The atlas found no evidence that a group of this name exists.',
    editorialTodos: STD_TODOS,
  }),
  defineEntity({
    ...base,
    id: 'genesis-matrix',
    name: 'Genesis Matrix',
    sourceSpelling: 'Genesis Matrix',
    shortDescription: 'A source-map label naming an apparent concept or programme whose meaning is not established.',
    unresolvedReason: `${STD_REASON} The phrase is not defined in any source consulted.`,
    independentAssessment: 'Unresolved. No referent has been identified.',
    editorialTodos: STD_TODOS,
  }),
  defineEntity({
    ...base,
    id: 'grand-zion',
    name: 'Grand Zion',
    sourceSpelling: 'Grand Zion',
    shortDescription: 'A source-map label whose referent is not established.',
    sensitivityNote:
      '“Zion” is a biblical name for Jerusalem used in Jewish, Christian, Rastafari and Latter-day Saint traditions and in popular culture. The atlas does not treat Jewish identity, Zionism (a political movement), the State of Israel or any religious usage of “Zion” as interchangeable, and none of them is established as the referent of this label.',
    unresolvedReason: `${STD_REASON} No organisation or concept named “Grand Zion” could be identified.`,
    independentAssessment:
      'Unresolved. The atlas found no evidence of a body or office called “Grand Zion”, and draws no inference from the word “Zion”.',
    editorialTodos: STD_TODOS,
  }),
];
