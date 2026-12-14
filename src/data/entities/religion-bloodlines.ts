import { defineEntity, ev, fact, link } from '../define';

const PRIESTHOODS = [
  defineEntity({
    id: 'holy-see',
    name: 'Holy See',
    aliases: ['The Vatican', 'Apostolic See', 'Vatican City'],
    categories: ['priesthoods-religious'],
    entityType: 'religious-institution',
    period: 'ancient',
    regions: ['Europe', 'Global'],
    shortDescription:
      'The jurisdiction of the Bishop of Rome (the Pope) and central government of the Catholic Church; a sovereign subject of international law distinct from Vatican City State.',
    historicalBackground:
      'The Roman see traces its tradition to the apostles Peter and Paul. After the Kingdom of Italy took Rome in 1870, the “Roman Question” over the Pope’s status lasted until the Lateran Treaty of 11 February 1929 created the State of Vatican City.[^kertzer-2004][^vaticanstate] The Holy See maintains diplomatic relations with most states and is a permanent observer at the United Nations.[^vatican]',
    headquarters: fact('Vatican City', ['vatican', 'vaticanstate']),
    purposeAndActivities: 'Governs the worldwide Catholic Church, conducts diplomacy and administers Vatican City State.',
    leadership: 'Pope Leo XIV (Robert Francis Prevost), elected on 8 May 2025; the Roman Curia assists in governing the Church.[^vatican]',
    legalStatus: 'A sovereign subject of international law; Vatican City State, created by the Lateran Treaty (1929), is its territorial base.[^vaticanstate]',
    independentAssessment:
      'Documented. Accusations that the papacy secretly seeks world domination have deep roots in anti-Catholic polemic, including in nineteenth-century America; its documented influence is religious, diplomatic and moral.[^hofstadter-1964]',
    evidenceStatus: 'documented',
    timeline: [
      ev(1870, '20 September 1870', 'Italian troops take Rome; the Papal States end.', ['kertzer-2004']),
      ev(1929, '11 February 1929', 'The Lateran Treaty creates Vatican City State.', ['vaticanstate']),
      ev(2025, '8 May 2025', 'Leo XIV is elected pope.', ['vatican']),
    ],
  }),
  defineEntity({
    id: 'society-of-jesus',
    name: 'Society of Jesus',
    aliases: ['Jesuits', 'S.J.', 'Compañía de Jesús'],
    categories: ['priesthoods-religious'],
    entityType: 'religious-order',
    period: 'early-modern',
    regions: ['Europe', 'Global'],
    shortDescription:
      'A Catholic religious order of priests and brothers founded by Ignatius of Loyola and approved by Pope Paul III in 1540, known for education and missions.',
    historicalBackground:
      'Ignatius of Loyola and companions formed the Society in the 1530s; Paul III approved it with the bull Regimini militantis Ecclesiae on 27 September 1540.[^omalley-1993] Jesuits founded schools, universities and missions across Asia, the Americas and Africa. Pope Clement XIV suppressed the order in 1773, and Pius VII restored it in 1814.[^jesuits-global]',
    foundingDate: fact('27 September 1540 (papal approval)', ['omalley-1993'], 1540),
    founder: fact('Ignatius of Loyola and companions', ['omalley-1993']),
    headquarters: fact('General Curia, Rome', ['jesuits-global']),
    purposeAndActivities: 'Education, pastoral ministry, missionary and social work.',
    leadership: 'A Superior General elected by a General Congregation; Arturo Sosa has held the office since 2016.[^jesuits-global]',
    legalStatus: 'A religious institute of pontifical right within the Catholic Church.[^jesuits-global]',
    independentAssessment:
      'Documented. Anti-Jesuit conspiracy theories are old; nineteenth-century American nativists, for example, accused Jesuits of plotting against the republic. Historians treat such accusations as polemic rather than evidence.[^hofstadter-1964]',
    evidenceStatus: 'documented',
    connections: [
      link('holy-see', 'religious-order-within', 'documented', 'A religious order of the Catholic Church whose professed members take a special vow of obedience to the Pope regarding missions.', [
        'omalley-1993',
        'jesuits-global',
      ]),
    ],
    timeline: [
      ev(1540, '27 September 1540', 'Paul III approves the Society.', ['omalley-1993']),
      ev(1773, '1773', 'Clement XIV suppresses the Society.', ['jesuits-global']),
      ev(1814, '1814', 'Pius VII restores the Society.', ['jesuits-global']),
    ],
  }),
  defineEntity({
    id: 'opus-dei',
    name: 'Opus Dei',
    aliases: ['Prelature of the Holy Cross and Opus Dei', 'The Work'],
    categories: ['priesthoods-religious'],
    entityType: 'religious-institution',
    period: 'modern',
    regions: ['Europe', 'Global'],
    shortDescription:
      'A Catholic institution founded in Madrid in 1928 that encourages lay people to seek holiness through ordinary work; a personal prelature since 1982.',
    historicalBackground:
      'Josemaría Escrivá founded Opus Dei in Madrid on 2 October 1928. John Paul II made it a personal prelature in 1982, and Escrivá was canonised in 2002.[^opusdei][^allen-2005] Pope Francis’s 2022 motu proprio Ad charisma tuendum adjusted the institution’s status.[^opusdei]',
    foundingDate: fact('2 October 1928', ['opusdei', 'allen-2005'], 1928),
    founder: fact('Josemaría Escrivá', ['opusdei', 'allen-2005']),
    headquarters: fact('Rome', ['opusdei']),
    purposeAndActivities: 'Spiritual formation of lay members and clergy; operates schools, universities and social projects.',
    leadership: 'Headed by a prelate; Fernando Ocáriz has served since 2017.[^opusdei]',
    legalStatus: 'A personal prelature of the Catholic Church.[^opusdei]',
    independentAssessment:
      'Documented. Its practices and influence have drawn criticism and journalistic scrutiny; claims that it secretly controls governments are unsupported. Allen examines the myths and documented realities.[^allen-2005]',
    evidenceStatus: 'documented',
    connections: [link('holy-see', 'religious-order-within', 'documented', 'A personal prelature of the Catholic Church, subject to the Holy See.', ['opusdei', 'allen-2005'])],
    timeline: [
      ev(1928, '2 October 1928', 'Escrivá founds Opus Dei in Madrid.', ['opusdei']),
      ev(1982, '1982', 'Made a personal prelature.', ['opusdei', 'allen-2005']),
      ev(2022, '2022', 'Ad charisma tuendum adjusts its status.', ['opusdei']),
    ],
  }),
  defineEntity({
    id: 'order-of-malta',
    name: 'Sovereign Military Order of Malta',
    aliases: ['Order of Malta', 'Knights of Malta', 'Knights Hospitaller', 'SMOM'],
    categories: ['priesthoods-religious', 'bloodlines-monarchy'],
    entityType: 'religious-order',
    period: 'medieval',
    regions: ['Europe', 'Global'],
    shortDescription:
      'A Catholic lay religious order, originating in an eleventh-century hospital in Jerusalem, that is today a sovereign subject of international law running medical and humanitarian programmes.',
    historicalBackground:
      'The order grew from a hospital for pilgrims in Jerusalem and received papal recognition from Paschal II in 1113.[^nicholson-2001][^orderofmalta] It ruled Rhodes (1310–1522) and Malta (1530–1798), losing Malta to Napoleon in 1798, and has been based in Rome since 1834.[^nicholson-2001][^orderofmalta] It is a permanent observer at the United Nations and maintains diplomatic relations with more than 100 states.[^orderofmalta]',
    foundingDate: fact('1113 (papal recognition)', ['nicholson-2001', 'orderofmalta'], 1113),
    headquarters: fact('Palazzo Malta, Rome', ['orderofmalta']),
    purposeAndActivities: 'Medical, social and humanitarian work in over 120 countries; religious life of its professed members.',
    leadership: 'Headed by a Grand Master; Fra’ John T. Dunlap was elected in 2023.[^orderofmalta]',
    legalStatus: 'A religious order of the Catholic Church and a sovereign subject of international law without territory.[^orderofmalta]',
    independentAssessment:
      'Documented. Historically, full membership required proof of noble descent, which explains its frequent appearance in “bloodline” narratives; allegations of secret political control are unsupported.[^nicholson-2001]',
    evidenceStatus: 'documented',
    connections: [
      link('holy-see', 'recognised-by', 'documented', 'Recognised as a religious order of the Catholic Church; maintains diplomatic relations with the Holy See.', ['orderofmalta']),
      link('knights-templar', 'received-assets-of', 'documented', 'After the Templars were suppressed, the bull Ad providam (1312) transferred their property to the Hospitallers.', [
        'barber-1994',
        'nicholson-2001',
      ]),
    ],
    timeline: [
      ev(1113, '1113', 'Paschal II recognises the Hospital of St John in Jerusalem.', ['nicholson-2001', 'orderofmalta']),
      ev(1310, '1310', 'The Hospitallers establish themselves on Rhodes.', ['nicholson-2001']),
      ev(1530, '1530', 'The order receives Malta.', ['nicholson-2001']),
      ev(1798, '1798', 'Napoleon takes Malta.', ['orderofmalta']),
      ev(1834, '1834', 'The order settles in Rome.', ['orderofmalta']),
    ],
  }),
  defineEntity({
    id: 'knights-templar',
    name: 'Knights Templar',
    aliases: ['Order of the Temple', 'Templars', 'Poor Fellow-Soldiers of Christ and of the Temple of Solomon'],
    categories: ['priesthoods-religious', 'secret-societies'],
    entityType: 'religious-order',
    period: 'medieval',
    regions: ['Europe', 'Middle East'],
    shortDescription: 'A medieval Catholic military order founded in Jerusalem around 1119–1120 to protect pilgrims, suppressed by the papacy in 1312.',
    historicalBackground:
      'Hugh de Payns and companions formed the order in Jerusalem around 1119–1120; the Council of Troyes approved a rule in 1129 and the bull Omne datum optimum (1139) granted it extensive privileges.[^barber-1994] In 1307 King Philip IV of France had the Templars arrested on charges historians regard as largely fabricated; Pope Clement V suppressed the order in 1312, and the last Grand Master, Jacques de Molay, was burned in 1314.[^barber-1978][^barber-1994]',
    foundingDate: fact('c. 1119–1120', ['barber-1994'], 1120),
    founder: fact('Hugh de Payns and companions', ['barber-1994']),
    purposeAndActivities: 'Historically: military protection of pilgrims and the crusader states, and a Europe-wide network of estates and financial services.',
    leadership: 'Historical. Modern groups using the Templar name have no documented institutional continuity with the medieval order.[^barber-1994]',
    legalStatus: 'Dissolved by papal decree (Vox in excelso, 1312).[^barber-1994]',
    independentAssessment:
      'Documented as a historical order. Legends of Templar survival — through Freemasonry, the “Priory of Sion” or hidden treasure — are not supported by historical evidence.[^barber-1994][^putnam-wood-2003]',
    evidenceStatus: 'documented',
    connections: [
      link('holy-see', 'recognised-by', 'documented', 'Approved at the Council of Troyes (1129) and granted papal privileges in 1139.', ['barber-1994']),
      link('priory-of-sion', 'alleged-origin', 'disputed', 'Documents fabricated by Pierre Plantard claimed the Priory of Sion created the Templars; the claim is a hoax.', [
        'baigent-1982',
        'putnam-wood-2003',
        'miller-2004',
      ]),
    ],
    timeline: [
      ev(1120, 'c. 1119–1120', 'The order is formed in Jerusalem.', ['barber-1994']),
      ev(1129, '1129', 'The Council of Troyes approves the Templar rule.', ['barber-1994']),
      ev(1307, '13 October 1307', 'Philip IV orders the arrest of the Templars in France.', ['barber-1978']),
      ev(1312, '1312', 'Clement V suppresses the order.', ['barber-1994']),
      ev(1314, '1314', 'Jacques de Molay is executed in Paris.', ['barber-1978']),
    ],
  }),
  defineEntity({
    id: 'institute-for-the-works-of-religion',
    name: 'Institute for the Works of Religion',
    aliases: ['IOR', 'Vatican Bank', 'Istituto per le Opere di Religione'],
    categories: ['finance-central-banking', 'priesthoods-religious'],
    entityType: 'religious-institution',
    period: 'modern',
    regions: ['Europe'],
    shortDescription: 'The financial institution of the Holy See, founded in 1942, which holds and manages funds for Catholic religious works.',
    historicalBackground:
      'Pope Pius XII established the IOR in 1942, building on an earlier commission for religious works.[^ior] Since 2013 it has published annual reports as part of reforms to meet international financial-transparency standards.[^ior]',
    foundingDate: fact('1942', ['ior'], 1942),
    headquarters: fact('Vatican City', ['ior']),
    purposeAndActivities: 'Holds deposits and manages assets for religious orders, dioceses, Vatican employees and Catholic charities.',
    leadership: 'Governed under statutes approved by the Pope, with a commission of cardinals and a board of superintendence.[^ior]',
    legalStatus: 'An institution of the Holy See subject to Vatican financial supervision.[^ior]',
    independentAssessment: 'Documented. It has been involved in financial scandals and subsequent reforms; these are matters of public record, not evidence of a hidden financial hierarchy.',
    evidenceStatus: 'documented',
    editorialTodos: ['Add a sourced account of the Banco Ambrosiano affair (1982) and later reforms from scholarly or court sources.'],
    connections: [link('holy-see', 'part-of', 'documented', 'An institution of the Holy See.', ['ior', 'vatican'])],
  }),
];

const BLOODLINES = [
  defineEntity({
    id: 'british-monarchy',
    name: 'British monarchy',
    aliases: ['House of Windsor', 'The Royal Family', 'Monarchy of the United Kingdom'],
    categories: ['bloodlines-monarchy'],
    entityType: 'dynasty',
    period: 'medieval',
    regions: ['Europe'],
    shortDescription:
      'The constitutional monarchy of the United Kingdom and other Commonwealth realms, descended from the English and Scottish crowns; the reigning house has been called Windsor since 1917.',
    historicalBackground:
      'George V adopted the name Windsor in 1917, replacing Saxe-Coburg and Gotha amid anti-German sentiment during the First World War.[^royal-uk] The monarch is head of state but, by constitutional convention, acts on ministerial advice in almost all matters.[^bogdanor-1995] Charles III acceded on 8 September 2022 and was crowned on 6 May 2023.[^royal-uk]',
    purposeAndActivities: 'Ceremonial and constitutional functions as head of state; patronage of charities.',
    leadership: 'King Charles III (since 8 September 2022).[^royal-uk]',
    legalStatus: 'A hereditary constitutional monarchy; succession is governed by statute, notably the Act of Settlement 1701 and later succession legislation.[^bogdanor-1995][^royal-uk]',
    independentAssessment:
      'Documented. Claims that the royal family belongs to a secret ruling “bloodline” — including David Icke’s reptilian allegations — are unsupported.[^barkun-2013]',
    evidenceStatus: 'documented',
    connections: [
      link('the-crown', 'scholarly-comparison', 'scholarly', 'Constitutional scholars distinguish the Crown — the state’s legal personality and executive authority — from the person of the monarch.', [
        'bogdanor-1995',
      ]),
    ],
    timeline: [
      ev(1917, '17 July 1917', 'George V adopts the name Windsor.', ['royal-uk']),
      ev(2022, '8 September 2022', 'Charles III accedes.', ['royal-uk']),
      ev(2023, '6 May 2023', 'Coronation of Charles III.', ['royal-uk']),
    ],
  }),
  defineEntity({
    id: 'house-of-habsburg',
    name: 'House of Habsburg',
    aliases: ['Habsburgs', 'House of Austria', 'Habsburg-Lorraine'],
    categories: ['bloodlines-monarchy'],
    entityType: 'dynasty',
    period: 'medieval',
    regions: ['Europe'],
    shortDescription:
      'A European dynasty that ruled the Holy Roman Empire, Spain and the Austrian (later Austro-Hungarian) monarchy at various times from the thirteenth century until 1918.',
    historicalBackground:
      'Rudolf I became King of the Romans in 1273, the first Habsburg to do so. Through marriage and inheritance the family came to rule territories from Spain and the Netherlands to Central Europe; the Spanish line ended in 1700 and the Austro-Hungarian monarchy fell in 1918.[^rady-2020][^judson-2016]',
    purposeAndActivities: 'Historical ruling dynasty.',
    leadership: 'No reigning role since 1918; descendants are private citizens.[^rady-2020]',
    legalStatus: 'A historical dynasty with no constitutional role.[^judson-2016]',
    independentAssessment: 'Documented history. Its former power is a matter of record; there is no evidence of continuing hidden rule.',
    evidenceStatus: 'documented',
    timeline: [
      ev(1273, '1273', 'Rudolf I is elected King of the Romans.', ['rady-2020']),
      ev(1700, '1700', 'The Spanish Habsburg line ends.', ['rady-2020']),
      ev(1918, '1918', 'The Austro-Hungarian monarchy collapses.', ['judson-2016']),
    ],
  }),
  defineEntity({
    id: 'merovingian-dynasty',
    name: 'Merovingian dynasty',
    aliases: ['Merovingians'],
    categories: ['bloodlines-monarchy'],
    entityType: 'dynasty',
    period: 'medieval',
    regions: ['Europe'],
    shortDescription: 'The Frankish royal dynasty that ruled much of Gaul from the late fifth century until 751.',
    historicalBackground:
      'Clovis I (r. c. 481–511) united most of the Franks and converted to Catholic Christianity. The dynasty was displaced in 751, when Pippin III was made king with papal approval.[^wood-1994] In 1982 The Holy Blood and the Holy Grail claimed the Merovingians descended from Jesus and that a secret society protected their line; the claim rests on documents forged by Pierre Plantard.[^baigent-1982][^putnam-wood-2003]',
    purposeAndActivities: 'Historical ruling dynasty.',
    leadership: 'Historical; extinct as a ruling house since 751.[^wood-1994]',
    legalStatus: 'A historical dynasty.',
    independentAssessment:
      'Documented as an early medieval dynasty. The “sacred bloodline” thesis is a modern claim based on forged documents.[^putnam-wood-2003][^miller-2004]',
    evidenceStatus: 'documented',
    timeline: [
      ev(481, 'c. 481', 'Clovis I becomes king of the Salian Franks.', ['wood-1994']),
      ev(751, '751', 'Pippin III replaces the last Merovingian king.', ['wood-1994']),
    ],
  }),
  defineEntity({
    id: 'black-nobility',
    name: 'Black Nobility',
    aliases: ['Black aristocracy', 'Nobiltà nera', 'Aristocrazia nera'],
    categories: ['bloodlines-monarchy'],
    entityType: 'concept',
    period: 'modern',
    regions: ['Europe'],
    shortDescription:
      'An Italian term for Roman aristocratic families that remained loyal to the papacy after the Kingdom of Italy took Rome in 1870; conspiracy writers later used it for an alleged hidden European elite.',
    historicalBackground:
      'After Italian troops entered Rome in 1870, Pope Pius IX refused to recognise the Italian state, and part of the Roman aristocracy sided with the papacy in the “Roman Question”, which lasted until 1929.[^kertzer-2004] These loyalist families are referred to in Italian as the nobiltà nera. In later conspiracy literature the term was repurposed to describe an alleged network of old European families directing world affairs.',
    purposeAndActivities: 'Describes a historical social grouping; it is not an organisation.',
    independentAssessment:
      'Disputed. A historical social grouping is documented; claims that a “Black Nobility” secretly directs global politics are unsupported.',
    evidenceStatus: 'disputed',
    editorialTodos: [
      'Cite a scholarly source for the Italian usage and etymology of nobiltà nera.',
      'Identify the primary conspiracy texts that repurposed the term.',
    ],
    connections: [
      link('holy-see', 'historically-aligned-with', 'scholarly', 'Roman aristocratic families supported the papacy’s position in the Roman Question (1870–1929).', ['kertzer-2004']),
    ],
  }),
  defineEntity({
    id: 'thirteen-bloodlines',
    name: 'Thirteen Bloodlines thesis',
    aliases: ['13 Illuminati bloodlines', 'Bloodlines of the Illuminati'],
    categories: ['bloodlines-monarchy'],
    entityType: 'concept',
    period: 'contemporary',
    regions: ['Global'],
    shortDescription: 'The claim, set out by Fritz Springmeier in the 1990s, that thirteen families form a hidden “Illuminati” elite.',
    historicalBackground:
      'Springmeier’s Bloodlines of the Illuminati (first circulated in 1995) names thirteen families — including real business and political dynasties — and alleges they control world events through occult networks.[^springmeier-1995] Barkun places such bloodline theories within the “superconspiracy” genre that grew in the 1990s.[^barkun-2013]',
    sensitivityNote:
      'Theories of secret family rule accuse named private families and have historically drawn on antisemitic tropes of hidden financial power. The atlas does not reproduce the family list.[^barkun-2013]',
    purposeAndActivities: 'A conspiracy thesis; no organisation exists.',
    independentAssessment: 'Unverified. No evidence supports a coordinated thirteen-family hierarchy; descent and wealth are not evidence of secret control.',
    evidenceStatus: 'unverified',
    connections: [
      link(
        'bavarian-illuminati',
        'alleged-control',
        'disputed',
        'Springmeier identifies his families with “the Illuminati”. The documented Bavarian Illuminati dissolved in the 1780s; no continuity is established.',
        ['springmeier-1995', 'le-forestier-1914'],
      ),
    ],
    timeline: [ev(1995, '1995', 'Springmeier’s Bloodlines of the Illuminati first circulates.', ['springmeier-1995'])],
  }),
];

export const RELIGION_BLOODLINE_ENTITIES = [...PRIESTHOODS, ...BLOODLINES];
