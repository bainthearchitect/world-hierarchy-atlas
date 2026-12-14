import { defineEntity, ev, fact, link } from '../define';

/* ── Divine and spiritual concepts ───────────────────────────────────────────── */

const DIVINE = [
  defineEntity({
    id: 'the-monad',
    name: 'The Monad',
    aliases: ['Monad', 'The One', 'Invisible Spirit'],
    categories: ['divine-spiritual'],
    entityType: 'theological',
    period: 'ancient',
    regions: ['Non-geographic'],
    shortDescription:
      'In Pythagorean, Platonist and some Gnostic thought, the Monad (“unit”, “one”) names the first, indivisible principle from which everything else derives.',
    historicalBackground:
      'The term derives from Greek monas, “unit”. Neoplatonist philosophers, above all Plotinus in the third century CE, described an absolutely simple first principle — “the One” — from which Intellect and Soul proceed.[^sep-neoplatonism][^sep-plotinus] Several Gnostic texts found at Nag Hammadi, notably the Apocryphon of John, open by describing a transcendent Monad or Invisible Spirit above all other beings.[^nag-hammadi-robinson-1988][^king-2003]',
    purposeAndActivities:
      'As a philosophical concept it explains how multiplicity can arise from unity; in Gnostic myth it is the unknowable source of the divine realm (the pleroma).',
    independentAssessment:
      'Interpretive. The Monad is a concept in the history of philosophy and religion; claims about it are metaphysical, not empirical. Scholars caution that “Gnosticism” groups diverse texts and should not be read as one system.[^williams-1996]',
    evidenceStatus: 'interpretive',
    timeline: [
      ev(260, 'c. 253–270 CE', 'Plotinus writes the treatises later edited by Porphyry as the Enneads.', ['sep-plotinus']),
      ev(1945, 'December 1945', 'Codices including the Apocryphon of John are found near Nag Hammadi, Egypt.', ['nag-hammadi-robinson-1988']),
    ],
  }),
  defineEntity({
    id: 'logos',
    name: 'Logos',
    aliases: ['The Word', 'Divine Reason'],
    categories: ['divine-spiritual'],
    entityType: 'theological',
    period: 'ancient',
    regions: ['Non-geographic'],
    shortDescription:
      'Logos (Greek: “word”, “reason”, “account”) names a rational ordering principle in Greek philosophy and the divine Word of the Gospel of John.',
    historicalBackground:
      'Heraclitus (fl. c. 500 BCE) spoke of a logos common to all things; the Stoics developed it into the rational principle pervading the cosmos.[^sep-heraclitus] The prologue of the Gospel of John identifies the Logos, “the Word”, with God and with Christ (John 1:1–14).[^bible-nrsv]',
    purposeAndActivities: 'A philosophical and theological concept used to explain the intelligible order of the world and divine self-revelation.',
    independentAssessment: 'Interpretive: a concept with a documented intellectual history and many theological interpretations.',
    evidenceStatus: 'interpretive',
    timeline: [ev(-500, 'c. 500 BCE', 'Heraclitus of Ephesus writes of the logos.', ['sep-heraclitus'])],
  }),
  defineEntity({
    id: 'demiurge',
    name: 'Demiurge',
    aliases: ['Yaldabaoth', 'Craftsman'],
    categories: ['divine-spiritual'],
    entityType: 'theological',
    period: 'ancient',
    regions: ['Non-geographic'],
    shortDescription:
      'The Demiurge (Greek dēmiourgos, “craftsman”) is the world-fashioning god of Plato’s Timaeus, recast in some Gnostic texts as an ignorant or hostile creator.',
    historicalBackground:
      'In the Timaeus Plato describes a benevolent craftsman who orders the physical cosmos after an eternal model.[^plato-timaeus-critias] Some Gnostic writings, such as the Apocryphon of John, portray a lower creator named Yaldabaoth who fashions the material world and rules it through subordinate archons.[^nag-hammadi-robinson-1988][^king-2003]',
    purposeAndActivities: 'In myth, the shaper of the material cosmos; in philosophy, a figure explaining the order of nature.',
    independentAssessment: 'Interpretive. The Platonic and Gnostic demiurges are distinct literary and theological figures.',
    evidenceStatus: 'interpretive',
    connections: [
      link('sophia', 'theological-ordering', 'scholarly', 'In the Apocryphon of John the demiurge Yaldabaoth comes into being from Sophia’s unauthorised act.', [
        'nag-hammadi-robinson-1988',
        'king-2003',
      ]),
    ],
  }),
  defineEntity({
    id: 'sophia',
    name: 'Sophia',
    aliases: ['Wisdom', 'Hagia Sophia (concept)'],
    categories: ['divine-spiritual'],
    entityType: 'theological',
    period: 'ancient',
    regions: ['Non-geographic'],
    shortDescription:
      'Sophia (Greek: “wisdom”) is personified Wisdom in biblical wisdom literature and, in some Gnostic myths, a divine being whose fall sets creation in motion.',
    historicalBackground:
      'Proverbs 8 personifies Wisdom as present at creation.[^bible-nrsv] In the Apocryphon of John, Sophia is an aeon of the divine pleroma whose attempt to create without her consort produces the demiurge.[^nag-hammadi-robinson-1988][^king-2003]',
    purposeAndActivities: 'A theological figure expressing divine wisdom; in Gnostic myth, the agent whose error explains the existence of the material world.',
    independentAssessment: 'Interpretive: a religious and literary figure.',
    evidenceStatus: 'interpretive',
    connections: [
      link('pleroma', 'theological-ordering', 'scholarly', 'Sophia is described as one of the aeons that make up the pleroma.', ['nag-hammadi-robinson-1988', 'king-2003']),
    ],
  }),
  defineEntity({
    id: 'pleroma',
    name: 'Pleroma',
    aliases: ['Fullness'],
    categories: ['divine-spiritual'],
    entityType: 'theological',
    period: 'ancient',
    regions: ['Non-geographic'],
    shortDescription: 'Pleroma (Greek: “fullness”) is the totality of divine powers or aeons in Gnostic and early Christian thought.',
    historicalBackground:
      'Paul’s letters use pleroma for the fullness of God dwelling in Christ (Colossians 1:19, 2:9).[^bible-nrsv] Valentinian and Sethian Gnostic texts use it for the realm of aeons emanating from the highest God.[^nag-hammadi-robinson-1988][^pagels-1979]',
    purposeAndActivities: 'A theological concept describing the divine realm.',
    independentAssessment: 'Interpretive.',
    evidenceStatus: 'interpretive',
    connections: [
      link('the-monad', 'theological-ordering', 'scholarly', 'In the Apocryphon of John the aeons of the pleroma proceed from the Monad, or Invisible Spirit.', [
        'nag-hammadi-robinson-1988',
        'king-2003',
      ]),
    ],
  }),
];

/* ── Angelic hierarchy ───────────────────────────────────────────────────────── */

const CHOIRS: { id: string; name: string; rank: number; triad: 'first' | 'second' | 'third'; scripture: string; note: string }[] = [
  { id: 'seraphim', name: 'Seraphim', rank: 1, triad: 'first', scripture: 'Isaiah 6:2', note: 'six-winged beings who stand above the divine throne in Isaiah’s vision' },
  { id: 'cherubim', name: 'Cherubim', rank: 2, triad: 'first', scripture: 'Genesis 3:24', note: 'guardians of the way to the tree of life after the expulsion from Eden' },
  { id: 'thrones', name: 'Thrones', rank: 3, triad: 'first', scripture: 'Colossians 1:16', note: 'a rank named in a New Testament list of heavenly powers' },
  { id: 'dominions', name: 'Dominions', rank: 4, triad: 'second', scripture: 'Colossians 1:16', note: 'also translated “lordships”' },
  { id: 'virtues', name: 'Virtues', rank: 5, triad: 'second', scripture: 'Ephesians 1:21', note: 'Greek dynameis, also translated “powers” or “might”' },
  { id: 'powers', name: 'Powers', rank: 6, triad: 'second', scripture: 'Colossians 1:16', note: 'Greek exousiai, also translated “authorities”' },
  { id: 'principalities', name: 'Principalities', rank: 7, triad: 'third', scripture: 'Colossians 1:16; Ephesians 1:21', note: 'also translated “rulers”' },
  { id: 'archangels', name: 'Archangels', rank: 8, triad: 'third', scripture: '1 Thessalonians 4:16; Jude 9', note: 'chief angels; Jude names Michael as an archangel' },
  { id: 'angels', name: 'Angels', rank: 9, triad: 'third', scripture: 'throughout the Hebrew Bible and New Testament', note: 'messengers, the rank closest to humanity' },
];
const ORDINAL = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth'];

const ANGELIC = [
  defineEntity({
    id: 'celestial-hierarchy',
    name: 'Celestial Hierarchy (Pseudo-Dionysius)',
    aliases: ['Nine choirs of angels', 'Angelic hierarchy', 'De Coelesti Hierarchia'],
    categories: ['angelic-hierarchy'],
    entityType: 'theological',
    period: 'medieval',
    regions: ['Non-geographic'],
    shortDescription:
      'A treatise by the anonymous author known as Pseudo-Dionysius the Areopagite that orders angels into nine “choirs” grouped in three triads.',
    historicalBackground:
      'Written around the late fifth or early sixth century CE by an author using the name of Dionysius, the Athenian converted by Paul in Acts 17:34, The Celestial Hierarchy arranges angelic names found in scripture into three triads: seraphim, cherubim and thrones; dominions, virtues and powers; principalities, archangels and angels.[^pseudo-dionysius-luibheid-1987] Thomas Aquinas adopted and discussed this ordering in the Summa Theologiae.[^aquinas-st-i-108]',
    purposeAndActivities:
      'The treatise explains how divine illumination passes from God through ordered ranks; it became the standard framework for angelology in both Western and Eastern Christianity.',
    independentAssessment:
      'Interpretive: a theological classification. Its “hierarchy” describes stages of spiritual illumination, not political command. Other traditions order angels differently, and the names of the middle ranks vary between translations.',
    evidenceStatus: 'interpretive',
    timeline: [
      ev(500, 'c. 500 CE', 'The Celestial Hierarchy is composed.', ['pseudo-dionysius-luibheid-1987']),
      ev(1270, 'c. 1265–1274', 'Aquinas discusses the angelic hierarchies in Summa Theologiae I, q. 108.', ['aquinas-st-i-108']),
    ],
  }),
  ...CHOIRS.map((c) =>
    defineEntity({
      id: c.id,
      name: c.name,
      aliases: [`${ORDINAL[c.rank]} choir`.replace(/^./, (x) => x.toUpperCase())],
      categories: ['angelic-hierarchy'],
      entityType: 'theological',
      period: 'medieval',
      regions: ['Non-geographic'],
      shortDescription: `${c.name} are the ${ORDINAL[c.rank]} of the nine angelic choirs in Pseudo-Dionysius’s ordering, in the ${c.triad} triad.[^pseudo-dionysius-luibheid-1987]`,
      historicalBackground: `The name draws on scripture (${c.scripture}) — ${c.note}.[^bible-nrsv] Pseudo-Dionysius placed the ${c.name.toLowerCase()} in the ${c.triad} of three triads of angelic ranks.[^pseudo-dionysius-luibheid-1987] Aquinas discusses the same ordering, noting differences with Gregory the Great’s list.[^aquinas-st-i-108]`,
      purposeAndActivities: 'In Dionysian theology each rank receives divine illumination from the rank above and passes it to the rank below.',
      independentAssessment: 'Interpretive: a category of religious belief and theological classification, not an empirical claim.',
      evidenceStatus: 'interpretive',
      connections: [
        link('celestial-hierarchy', 'theological-ordering', 'scholarly', `Ranked ${ORDINAL[c.rank]} of nine in the Dionysian scheme.`, [
          'pseudo-dionysius-luibheid-1987',
          'aquinas-st-i-108',
        ]),
      ],
    }),
  ),
];

/* ── Universal / cosmic laws ─────────────────────────────────────────────────── */

const COSMIC = [
  defineEntity({
    id: 'hermetic-principles',
    name: 'Seven Hermetic Principles (The Kybalion)',
    aliases: ['The Kybalion', 'Hermetic laws', 'Seven Universal Laws'],
    categories: ['cosmic-laws'],
    entityType: 'concept',
    period: 'modern',
    regions: ['North America'],
    shortDescription:
      'Seven “principles” — Mentalism, Correspondence, Vibration, Polarity, Rhythm, Cause and Effect, and Gender — set out in The Kybalion (1908).',
    historicalBackground:
      'The Kybalion was published in Chicago in 1908 under the pseudonym “Three Initiates” and presents its principles as ancient Hermetic teaching.[^kybalion-1908] Historians attribute it to the New Thought writer William Walker Atkinson and read it as a product of early-twentieth-century American New Thought rather than of the ancient Hermetic texts.[^deslippe-2011][^hanegraaff-1996]',
    foundingDate: fact('1908 (publication)', ['kybalion-1908'], 1908),
    purposeAndActivities: 'A self-development philosophy that presents mind as the fundamental reality; widely reprinted in esoteric and self-help circles.',
    independentAssessment:
      'Interpretive. The principles are philosophical and devotional statements, not physical laws, and the claim of ancient Egyptian origin is not supported by scholarship.[^deslippe-2011]',
    evidenceStatus: 'interpretive',
    connections: [
      link(
        'law-of-attraction',
        'scholarly-comparison',
        'scholarly',
        'Both emerged from American New Thought; Atkinson, the attributed author of The Kybalion, also published on a “law of attraction”.',
        ['deslippe-2011', 'horowitz-2014'],
      ),
    ],
    timeline: [ev(1908, '1908', 'The Kybalion is published by the Yogi Publication Society, Chicago.', ['kybalion-1908'])],
  }),
  defineEntity({
    id: 'law-of-one',
    name: 'Law of One (Ra Material)',
    aliases: ['The Law of One', 'Ra Material'],
    categories: ['cosmic-laws'],
    entityType: 'concept',
    period: 'contemporary',
    regions: ['North America'],
    shortDescription:
      'A body of channelled texts, recorded 1981–1984, presented as communications from a non-human “social memory complex” called Ra.',
    historicalBackground:
      'Don Elkins, Carla Rueckert and James Allen McCarty recorded the sessions in Louisville, Kentucky, and published them as The Ra Material and later volumes.[^ra-material-1984][^llresearch] Their organisation, L/L Research, continues to publish the material.[^llresearch]',
    purposeAndActivities: 'A spiritual philosophy centred on the unity of all things and on spiritual evolution through “densities”.',
    leadership: 'L/L Research, a non-profit publisher, maintains the texts.[^llresearch]',
    legalStatus: 'The texts are published works; L/L Research is a non-profit organisation.[^llresearch]',
    independentAssessment:
      'Interpretive. The texts are documented as publications; their claimed extraterrestrial origin is a matter of belief with no independent evidence. Scholars of new religious movements study channelled literature as a religious phenomenon.[^hanegraaff-1996]',
    evidenceStatus: 'interpretive',
    timeline: [
      ev(1981, '1981–1984', 'Channelling sessions are recorded.', ['llresearch']),
      ev(1984, '1984', 'The Ra Material is published.', ['ra-material-1984']),
    ],
  }),
  defineEntity({
    id: 'law-of-attraction',
    name: 'Law of Attraction',
    aliases: ['LOA', 'Manifestation'],
    categories: ['cosmic-laws'],
    entityType: 'concept',
    period: 'modern',
    regions: ['North America', 'Global'],
    shortDescription: 'The New Thought belief that thoughts attract corresponding experiences, popularised in twenty-first-century self-help media.',
    historicalBackground:
      'The idea developed in nineteenth- and early-twentieth-century American New Thought writing, including works by William Walker Atkinson, and reached mass audiences through later self-help literature and media.[^horowitz-2014][^hanegraaff-1996]',
    purposeAndActivities: 'A self-help practice of visualisation and positive thinking.',
    independentAssessment: 'Interpretive. The “law” is a metaphysical claim; it is not a law in the scientific sense.',
    evidenceStatus: 'interpretive',
  }),
];

/* ── Extradimensional entities ───────────────────────────────────────────────── */

const EXTRADIMENSIONAL = [
  defineEntity({
    id: 'archons',
    name: 'Archons',
    aliases: ['Archon', 'Rulers'],
    categories: ['extradimensional'],
    entityType: 'theological',
    period: 'ancient',
    regions: ['Non-geographic'],
    shortDescription:
      'Archons (Greek: “rulers”) are the hostile cosmic powers that, in several Gnostic texts, govern the material world on behalf of the demiurge.',
    historicalBackground:
      'Texts from the Nag Hammadi codices, including the Hypostasis of the Archons and the Apocryphon of John, describe archons as rulers of the planetary spheres who keep souls ignorant of their divine origin.[^nag-hammadi-robinson-1988][^king-2003] Modern conspiracy writing has reused the term for alleged non-human controllers of humanity; that later usage is not part of the ancient texts and is unsupported by evidence.',
    purposeAndActivities: 'In Gnostic myth, jailers of souls within the material cosmos.',
    independentAssessment: 'Interpretive for the ancient texts; the modern conspiracy usage is unverified.',
    evidenceStatus: 'interpretive',
    editorialTodos: ['Cite a primary source for the modern conspiracy usage of “archons”.'],
    connections: [
      link('demiurge', 'theological-ordering', 'scholarly', 'In the Apocryphon of John the archons are created by, and serve, the demiurge Yaldabaoth.', [
        'nag-hammadi-robinson-1988',
        'king-2003',
      ]),
    ],
  }),
  defineEntity({
    id: 'nephilim',
    name: 'Nephilim',
    aliases: ['Watchers’ offspring', 'Giants (Genesis 6)'],
    categories: ['extradimensional'],
    entityType: 'mythological',
    period: 'ancient',
    regions: ['Middle East'],
    shortDescription:
      'The Nephilim are beings mentioned in Genesis 6:1–4 and Numbers 13:33, later interpreted as the giant offspring of rebellious angels in 1 Enoch.',
    historicalBackground:
      'Genesis 6:1–4 briefly mentions the Nephilim in connection with the “sons of God” and “daughters of humans”.[^bible-nrsv] The Book of the Watchers (1 Enoch 1–36), composed by the third century BCE, expands this into a narrative of fallen angels whose offspring are giants.[^nickelsburg-2001] Zecharia Sitchin later identified the Nephilim with his ancient-astronaut reading of the Anunnaki, an identification rejected by specialists.[^sitchin-1976][^feder-1990]',
    purposeAndActivities: 'Figures in ancient Jewish scripture and later apocalyptic literature.',
    independentAssessment: 'Interpretive for the ancient texts; the ancient-astronaut identification is disputed and unsupported.',
    evidenceStatus: 'interpretive',
    connections: [
      link(
        'anunnaki',
        'alleged-origin',
        'disputed',
        'Sitchin identified the biblical Nephilim with Anunnaki whom he claimed came from another planet. Specialists reject the identification.',
        ['sitchin-1976', 'feder-1990'],
      ),
    ],
    timeline: [ev(-250, 'by the 3rd century BCE', 'The Book of the Watchers (1 Enoch 1–36) is composed.', ['nickelsburg-2001'])],
  }),
  defineEntity({
    id: 'reptilian-thesis',
    name: 'Reptilian thesis',
    aliases: ['Reptilians', 'Reptoids', 'Reptilian elite'],
    categories: ['extradimensional', 'off-world-mythology'],
    entityType: 'concept',
    period: 'contemporary',
    regions: ['Global'],
    shortDescription: 'The claim, popularised by David Icke from the late 1990s, that shape-shifting reptilian beings secretly rule humanity.',
    historicalBackground:
      'Icke set out the thesis in The Biggest Secret (1999) and later books.[^icke-1999] Political scientist Michael Barkun documents it as a “superconspiracy” that fuses UFO lore with older conspiracy traditions, and notes that Icke has drawn on the Protocols of the Elders of Zion — a forged antisemitic text — while denying that his reptilians stand for Jews.[^barkun-2013]',
    sensitivityNote:
      'Reptilian narratives have repeatedly drawn on antisemitic sources, including the forged Protocols of the Elders of Zion. The atlas documents the claim without endorsing it.[^barkun-2013]',
    purposeAndActivities: 'A conspiracy narrative; it has no organisational existence.',
    independentAssessment:
      'Unverified. No evidence supports the existence of reptilian beings or their control of human affairs. Scholars analyse the thesis as a cultural phenomenon.[^barkun-2013]',
    evidenceStatus: 'unverified',
    connections: [
      link('anunnaki', 'reinterpretation-of', 'scholarly', 'Barkun documents that the reptilian thesis draws on Zecharia Sitchin’s ancient-astronaut reading of the Anunnaki.', [
        'barkun-2013',
        'sitchin-1976',
      ]),
      link('british-monarchy', 'alleged-control', 'disputed', 'Icke alleges that royal and political elites are reptilian “hybrids”. The allegation is unsupported.', [
        'icke-1999',
        'barkun-2013',
      ]),
    ],
    timeline: [ev(1999, '1999', 'Icke publishes The Biggest Secret.', ['icke-1999'])],
  }),
];

/* ── Off-world and ancient mythology ─────────────────────────────────────────── */

const OFFWORLD = [
  defineEntity({
    id: 'anunnaki',
    name: 'Anunnaki',
    aliases: ['Anunna', 'Annunaki'],
    categories: ['off-world-mythology'],
    entityType: 'mythological',
    period: 'ancient',
    regions: ['Middle East'],
    shortDescription:
      'The Anunnaki (Sumerian Anunna) are a group of deities in ancient Mesopotamian literature; modern “ancient astronaut” writers recast them as extraterrestrials.',
    historicalBackground:
      'In Sumerian and Akkadian texts the Anunna or Anunnaki are gods associated with the sky god An, often acting as a divine assembly or as gods of the earth and underworld.[^black-green-1992][^etcsl] In The 12th Planet (1976) Zecharia Sitchin argued that they were astronauts from a planet he called Nibiru who engineered humanity; specialists in the ancient Near East and archaeology reject ancient-astronaut readings of this kind.[^sitchin-1976][^feder-1990]',
    purposeAndActivities: 'Deities in Mesopotamian religion and myth.',
    independentAssessment:
      'Interpretive for the ancient religion, which is well documented; the extraterrestrial reinterpretation is unsupported.[^feder-1990]',
    evidenceStatus: 'interpretive',
    connections: [
      link('nibiru', 'alleged-origin', 'disputed', 'Sitchin claimed the Anunnaki came from a planet called Nibiru; there is no astronomical evidence for such a planet.', [
        'sitchin-1976',
        'feder-1990',
      ]),
    ],
    timeline: [
      ev(-1800, 'c. 2000–1600 BCE', 'Most surviving manuscripts of Sumerian literature, many mentioning the Anunna, date from this period.', ['etcsl']),
      ev(1976, '1976', 'Sitchin publishes The 12th Planet.', ['sitchin-1976']),
    ],
  }),
  defineEntity({
    id: 'nibiru',
    name: 'Nibiru',
    aliases: ['Planet X (Nibiru)', 'Twelfth Planet'],
    categories: ['off-world-mythology'],
    entityType: 'mythological',
    period: 'ancient',
    regions: ['Middle East', 'Non-geographic'],
    shortDescription: 'Nibiru is a Babylonian astronomical term associated with the god Marduk; modern writers recast it as a hidden planet.',
    historicalBackground:
      'In the Babylonian creation epic Enūma eliš, Nibiru is one of the names of Marduk and is linked to a celestial position or body.[^lambert-2013] Sitchin reinterpreted Nibiru as an undiscovered planet on a 3,600-year orbit, home of the Anunnaki.[^sitchin-1976] Predicted collisions with “Nibiru”, including several dated to 2012, did not occur.',
    purposeAndActivities: 'In Babylonian texts, an astral name of Marduk; in modern claims, an alleged planet.',
    independentAssessment: 'Disputed. The ancient term is documented; the hidden-planet claim has no astronomical basis.',
    evidenceStatus: 'disputed',
  }),
  defineEntity({
    id: 'draconians',
    name: 'Draconians',
    aliases: ['Draco', 'Draco reptilians', 'Dracos'],
    categories: ['off-world-mythology'],
    entityType: 'alleged-group',
    period: 'contemporary',
    regions: ['Non-geographic'],
    shortDescription: 'Alleged reptilian extraterrestrials from the constellation Draco, a fixture of reptilian conspiracy narratives.',
    historicalBackground:
      'Draco is a real northern-sky constellation. In conspiracy literature popularised by David Icke, “Draco” reptilians are said to be the original reptilian race behind a hidden hierarchy on Earth.[^icke-1999][^barkun-2013]',
    purposeAndActivities: 'None documented.',
    independentAssessment: 'Unverified: no evidence supports the existence of such beings.',
    evidenceStatus: 'unverified',
    connections: [
      link('reptilian-thesis', 'part-of', 'scholarly', 'Draconian beings are a component of the reptilian narrative documented by Barkun.', ['barkun-2013', 'icke-1999']),
    ],
  }),
  defineEntity({
    id: 'greys',
    name: 'Greys (Zeta Reticuli)',
    aliases: ['Grays', 'Grey aliens', 'Zeta Reticulans'],
    categories: ['off-world-mythology'],
    entityType: 'alleged-group',
    period: 'contemporary',
    regions: ['Non-geographic'],
    shortDescription: 'Small grey-skinned humanoids with large dark eyes, the most common image of an alien in post-1960s abduction narratives.',
    historicalBackground:
      'The 1961 abduction account of Betty and Barney Hill, popularised by John G. Fuller’s The Interrupted Journey (1966), helped fix the image.[^fuller-1966] Later enthusiasts connected a star map Betty Hill drew to the Zeta Reticuli system; the identification is contested. Abduction narratives have been studied as a social and religious phenomenon.[^denzler-2001]',
    purposeAndActivities: 'None documented.',
    independentAssessment: 'Unverified: there is no confirmed physical evidence of extraterrestrial visitors.',
    evidenceStatus: 'unverified',
    editorialTodos: ['Cite a source for the Zeta Reticuli star-map interpretation.'],
    timeline: [
      ev(1961, 'September 1961', 'Betty and Barney Hill report an abduction experience in New Hampshire.', ['fuller-1966']),
      ev(1966, '1966', 'Fuller publishes The Interrupted Journey.', ['fuller-1966']),
    ],
  }),
  defineEntity({
    id: 'pleiadians',
    name: 'Pleiadians',
    aliases: ['Plejarans', 'Nordics'],
    categories: ['off-world-mythology'],
    entityType: 'alleged-group',
    period: 'contemporary',
    regions: ['Non-geographic'],
    shortDescription: 'Human-like extraterrestrials said to come from the Pleiades star cluster, central to several contact and channelling movements.',
    historicalBackground:
      'From the 1970s the Swiss contactee Eduard “Billy” Meier claimed contact with beings from the Pleiades, and channelled “Pleiadian” messages spread through New Age literature from the 1980s.[^partridge-2003][^lewis-1995]',
    purposeAndActivities: 'In belief systems, benevolent teachers of humanity.',
    independentAssessment: 'Unverified: claims of contact are matters of belief without independent evidence.',
    evidenceStatus: 'unverified',
  }),
  defineEntity({
    id: 'atlantis',
    name: 'Atlantis',
    aliases: ['Lost continent of Atlantis'],
    categories: ['off-world-mythology'],
    tierBasis: 'pending',
    entityType: 'mythological',
    period: 'mythic',
    regions: ['Non-geographic'],
    shortDescription: 'An island power described in Plato’s dialogues Timaeus and Critias, which sank “in a single day and night”.',
    historicalBackground:
      'Plato presents Atlantis as a story passed from Egyptian priests to Solon, describing a naval empire that attacked Athens and was destroyed by earthquakes and floods.[^plato-timaeus-critias] Archaeologists treat the story as Plato’s literary invention; nineteenth-century writers and later Theosophists turned it into a literal lost civilisation.[^feder-1990][^ramaswamy-2004]',
    purposeAndActivities: 'A philosophical myth illustrating Plato’s ideal state and the dangers of hubris.',
    independentAssessment: 'Interpretive. No archaeological evidence supports a historical Atlantis as Plato describes it.[^feder-1990]',
    evidenceStatus: 'interpretive',
    timeline: [ev(-360, 'c. 360 BCE', 'Plato writes the Timaeus and Critias.', ['plato-timaeus-critias'])],
  }),
  defineEntity({
    id: 'lemuria',
    name: 'Lemuria',
    aliases: ['Mu (conflated)', 'Kumari Kandam (Tamil revivalist usage)'],
    categories: ['off-world-mythology'],
    tierBasis: 'pending',
    entityType: 'mythological',
    period: 'modern',
    regions: ['Non-geographic', 'Asia'],
    shortDescription:
      'A hypothetical sunken continent proposed by nineteenth-century zoologists to explain lemur distribution, later adopted by Theosophy and Tamil revivalism.',
    historicalBackground:
      'In 1864 the zoologist Philip Sclater proposed a lost land bridge, “Lemuria”, across the Indian Ocean; plate tectonics later made the hypothesis unnecessary. Theosophists recast Lemuria as the home of an earlier “root race”, and Tamil revivalists identified it with a lost homeland, Kumari Kandam.[^ramaswamy-2004]',
    purposeAndActivities: 'A historical scientific hypothesis turned into an esoteric and nationalist myth.',
    independentAssessment: 'Interpretive. Lemuria has no geological basis; its history is documented as a history of ideas.[^ramaswamy-2004]',
    evidenceStatus: 'interpretive',
    connections: [link('atlantis', 'scholarly-comparison', 'scholarly', 'Theosophical writings paired Lemuria with Atlantis as successive lost civilisations.', ['ramaswamy-2004'])],
    timeline: [ev(1864, '1864', 'Philip Sclater proposes the name “Lemuria”.', ['ramaswamy-2004'])],
  }),
];

export const SPIRITUAL_ENTITIES = [...DIVINE, ...ANGELIC, ...COSMIC, ...EXTRADIMENSIONAL, ...OFFWORLD];
