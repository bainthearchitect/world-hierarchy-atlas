import type { Source, SourceType } from '@/lib/types';

/**
 * Shared bibliography. Every entity, connection, timeline event and verified fact cites
 * sources by id from this registry.
 *
 * Editorial rules:
 *  - `accessed` is null until an editor has opened the URL; it is never back-filled with a guess.
 *  - Print sources may have no URL. Do not invent catalogue or deep links.
 *  - Publication details that need confirmation are flagged in `notes`.
 *  - Run `npm run check:links` from a network that can reach these hosts to record link status.
 */
function s(
  id: string,
  type: SourceType,
  author: string,
  title: string,
  date: string,
  extra: Partial<Pick<Source, 'publisher' | 'url' | 'notes'>> = {},
): Source {
  return { id, type, author, title, date, accessed: null, ...extra };
}

export const SOURCES: Source[] = [
  // ── Source map & project provenance ───────────────────────────────────────────
  s('dlm-letter-2023', 'creator', 'Dylan Louis Monroe', 'World Hierarchy Letter (3.15.23)', '2023', {
    url: 'https://magicfose.net/wp-content/uploads/2025/01/World-Hierarchy-Letter-3.15.23-2.pdf',
    notes:
      'Explanatory letter accompanying the 2023 World Hierarchy pyramid (file name indicates 15 March 2023). Could not be retrieved from the build environment (host not on the network allowlist). Tier titles are transcribed from the project brief and must be checked against this document.',
  }),
  s('dlm-dsmp', 'creator', 'Dylan Louis Monroe', 'Deep State Mapping Project', 'n.d.', {
    url: 'https://www.dylanlouismonroe.com/deep-state-mapping-project.html',
    notes: "Creator's project page. Not retrievable from the build environment; consult directly for attribution and licensing.",
  }),
  s('wha-brief', 'editorial', 'World Hierarchy Atlas editorial team', 'Commissioning brief for the World Hierarchy Atlas', '2026', {
    notes:
      'Internal specification that transcribes the five tier titles and names several poster labels. Provenance only: a secondary transcription that does not substitute for the poster or letter.',
  }),

  // ── Conspiracy-culture scholarship ───────────────────────────────────────────
  s('barkun-2013', 'academic', 'Michael Barkun', 'A Culture of Conspiracy: Apocalyptic Visions in Contemporary America (2nd ed.)', '2013', {
    publisher: 'University of California Press',
    notes: 'Standard scholarly study of "superconspiracy" theories, New World Order narratives and the reptilian thesis.',
  }),
  s('hofstadter-1964', 'academic', 'Richard Hofstadter', 'The Paranoid Style in American Politics', '1964-11', {
    publisher: "Harper's Magazine",
    url: 'https://harpers.org/archive/1964/11/the-paranoid-style-in-american-politics/',
  }),
  s('uscinski-parent-2014', 'academic', 'Joseph E. Uscinski and Joseph M. Parent', 'American Conspiracy Theories', '2014', {
    publisher: 'Oxford University Press',
  }),
  s('olmsted-2009', 'academic', 'Kathryn S. Olmsted', 'Real Enemies: Conspiracy Theories and American Democracy, World War I to 9/11', '2009', {
    publisher: 'Oxford University Press',
  }),

  // ── Classical, philosophical and theological texts ───────────────────────────
  s('hesiod-west-1988', 'primary', 'Hesiod (trans. M. L. West)', 'Theogony and Works and Days', '1988', {
    publisher: "Oxford University Press (Oxford World's Classics)",
    notes: 'Ages of humanity: Works and Days, lines 109–201.',
  }),
  s('plato-republic-grube-1992', 'primary', 'Plato (trans. G. M. A. Grube, rev. C. D. C. Reeve)', 'Republic', '1992', {
    publisher: 'Hackett',
    notes: 'Myth of the metals: Republic 414b–415d.',
  }),
  s('plato-timaeus-critias', 'primary', 'Plato', 'Timaeus and Critias', 'c. 360 BCE', {
    url: 'https://www.perseus.tufts.edu/',
    notes: 'Atlantis narrative: Timaeus 24e–25d; Critias 108e–121c. Greek text and translations in the Perseus Digital Library.',
  }),
  s('aristotle-de-caelo', 'primary', 'Aristotle (trans. J. L. Stocks; ed. Jonathan Barnes)', 'On the Heavens (De Caelo), in The Complete Works of Aristotle', '1984', {
    publisher: 'Princeton University Press',
    notes: 'The "first body" of the heavens: De Caelo I.2–3.',
  }),
  s('sep-aristotle-natphil', 'reference', 'Stanford Encyclopedia of Philosophy', "Aristotle's Natural Philosophy", 'n.d.', {
    url: 'https://plato.stanford.edu/entries/aristotle-natphil/',
    notes: 'Revised periodically; record revision date when accessed.',
  }),
  s('sep-neoplatonism', 'reference', 'Stanford Encyclopedia of Philosophy', 'Neoplatonism', 'n.d.', {
    url: 'https://plato.stanford.edu/entries/neoplatonism/',
    notes: 'Revised periodically; record author and revision date when accessed.',
  }),
  s('sep-plotinus', 'reference', 'Stanford Encyclopedia of Philosophy', 'Plotinus', 'n.d.', {
    url: 'https://plato.stanford.edu/entries/plotinus/',
  }),
  s('sep-heraclitus', 'reference', 'Stanford Encyclopedia of Philosophy', 'Heraclitus', 'n.d.', {
    url: 'https://plato.stanford.edu/entries/heraclitus/',
  }),
  s('nag-hammadi-robinson-1988', 'primary', 'James M. Robinson (ed.)', 'The Nag Hammadi Library in English (3rd rev. ed.)', '1988', {
    publisher: 'HarperSanFrancisco',
    notes: 'Includes the Apocryphon of John and the Hypostasis of the Archons.',
  }),
  s('king-2003', 'academic', 'Karen L. King', 'What Is Gnosticism?', '2003', { publisher: 'Harvard University Press' }),
  s('williams-1996', 'academic', 'Michael Allen Williams', 'Rethinking "Gnosticism": An Argument for Dismantling a Dubious Category', '1996', {
    publisher: 'Princeton University Press',
  }),
  s('pagels-1979', 'academic', 'Elaine Pagels', 'The Gnostic Gospels', '1979', { publisher: 'Random House' }),
  s('pseudo-dionysius-luibheid-1987', 'primary', 'Pseudo-Dionysius the Areopagite (trans. Colm Luibheid)', 'The Celestial Hierarchy, in Pseudo-Dionysius: The Complete Works', '1987', {
    publisher: 'Paulist Press',
    notes: 'Composed c. late 5th–early 6th century CE. The nine orders in three triads: Celestial Hierarchy ch. 6–9.',
  }),
  s('aquinas-st-i-108', 'primary', 'Thomas Aquinas', 'Summa Theologiae I, q. 108: The ordering of the angels according to hierarchies and orders', 'c. 1265–1274', {
    url: 'https://www.newadvent.org/summa/1108.htm',
  }),
  s('bible-nrsv', 'primary', 'National Council of the Churches of Christ in the USA', 'The Holy Bible, New Revised Standard Version', '1989', {
    notes:
      'Passages cited: Genesis 3:24 and 6:1–4; Numbers 13:33; Proverbs 8; Isaiah 6:2; John 1:1–14; Ephesians 1:21; Colossians 1:16, 1:19 and 2:9; 1 Thessalonians 4:16; Jude 9.',
  }),
  s('nickelsburg-2001', 'academic', 'George W. E. Nickelsburg', '1 Enoch 1: A Commentary on the Book of 1 Enoch, Chapters 1–36; 81–108 (Hermeneia)', '2001', {
    publisher: 'Fortress Press',
  }),
  s('juvenal-braund-2004', 'primary', 'Juvenal (ed. and trans. Susanna Morton Braund)', 'Juvenal and Persius (Loeb Classical Library 91)', '2004', {
    publisher: 'Harvard University Press',
    notes: '"Panem et circenses": Satire 10, lines 77–81 (early 2nd century CE).',
  }),
  s('mueller-1958', 'academic', 'Gustav E. Mueller', 'The Hegel Legend of "Thesis-Antithesis-Synthesis"', '1958', {
    publisher: 'Journal of the History of Ideas 19, no. 3',
  }),

  // ── Esotericism, New Thought, new religious movements ───────────────────────
  s('kybalion-1908', 'primary', 'Three Initiates', 'The Kybalion: A Study of the Hermetic Philosophy of Ancient Egypt and Greece', '1908', {
    publisher: 'Yogi Publication Society, Chicago',
  }),
  s('deslippe-2011', 'academic', 'Philip Deslippe', 'Introduction to The Kybalion: The Definitive Edition', '2011', {
    publisher: 'Jeremy P. Tarcher/Penguin',
    notes: 'Documents the attribution of The Kybalion to William Walker Atkinson.',
  }),
  s('hanegraaff-1996', 'academic', 'Wouter J. Hanegraaff', 'New Age Religion and Western Culture: Esotericism in the Mirror of Secular Thought', '1996', {
    publisher: 'Brill',
  }),
  s('ra-material-1984', 'claimant', 'Don Elkins, Carla Rueckert and James Allen McCarty', 'The Ra Material: An Ancient Astronaut Speaks', '1984', {
    publisher: 'The Donning Company',
    notes: 'Primary text of the "Law of One" channelled material. Publisher details to be confirmed against a catalogue record.',
  }),
  s('llresearch', 'official', 'L/L Research', 'L/L Research (official website)', 'n.d.', { url: 'https://www.llresearch.org' }),
  s('horowitz-2014', 'academic', 'Mitch Horowitz', 'One Simple Idea: How Positive Thinking Reshaped Modern Life', '2014', { publisher: 'Crown' }),
  s('yates-1972', 'academic', 'Frances A. Yates', 'The Rosicrucian Enlightenment', '1972', { publisher: 'Routledge & Kegan Paul' }),
  s('howe-1972', 'academic', 'Ellic Howe', 'The Magicians of the Golden Dawn: A Documentary History of a Magical Order, 1887–1923', '1972', {
    publisher: 'Routledge & Kegan Paul',
  }),
  s('urban-2006', 'academic', 'Hugh B. Urban', 'Magia Sexualis: Sex, Magic, and Liberation in Modern Western Esotericism', '2006', {
    publisher: 'University of California Press',
  }),
  s('goodrick-clarke-1985', 'academic', 'Nicholas Goodrick-Clarke', 'The Occult Roots of Nazism: Secret Aryan Cults and Their Influence on Nazi Ideology', '1985', {
    publisher: 'Aquarian Press (later I.B. Tauris / NYU Press editions)',
    notes: 'First-edition publisher to be confirmed against a catalogue record.',
  }),
  s('partridge-2003', 'academic', 'Christopher Partridge (ed.)', 'UFO Religions', '2003', { publisher: 'Routledge' }),
  s('lewis-1995', 'academic', 'James R. Lewis (ed.)', 'The Gods Have Landed: New Religions from Other Worlds', '1995', { publisher: 'SUNY Press' }),
  s('denzler-2001', 'academic', 'Brenda Denzler', 'The Lure of the Edge: Scientific Passions, Religious Beliefs, and the Pursuit of UFOs', '2001', {
    publisher: 'University of California Press',
  }),
  s('fuller-1966', 'journalism', 'John G. Fuller', 'The Interrupted Journey: Two Lost Hours "Aboard a Flying Saucer"', '1966', { publisher: 'Dial Press' }),
  s('icke-1999', 'claimant', 'David Icke', 'The Biggest Secret', '1999', { publisher: 'Bridge of Love Publications' }),
  s('sitchin-1976', 'claimant', 'Zecharia Sitchin', 'The 12th Planet', '1976', { publisher: 'Stein and Day' }),
  s('springmeier-1995', 'claimant', 'Fritz Springmeier', 'Bloodlines of the Illuminati', '1995', {
    notes: 'First circulated in 1995; later editions exist. Edition details to be confirmed against a catalogue record.',
  }),
  s('coleman-1992', 'claimant', 'John Coleman', "Conspirators' Hierarchy: The Story of the Committee of 300", '1992', {
    publisher: 'America West Publishers',
    notes: 'Publisher details to be confirmed against a catalogue record.',
  }),
  s('baigent-1982', 'claimant', 'Michael Baigent, Richard Leigh and Henry Lincoln', 'The Holy Blood and the Holy Grail', '1982', { publisher: 'Jonathan Cape' }),
  s('robison-1797', 'claimant', 'John Robison', 'Proofs of a Conspiracy Against All the Religions and Governments of Europe', '1797', {
    publisher: 'Edinburgh',
  }),
  s('barruel-1797', 'claimant', 'Augustin Barruel', 'Mémoires pour servir à l’histoire du Jacobinisme', '1797', {
    notes: 'Published in four volumes, 1797–1798.',
  }),

  // ── Mesopotamia, myth and lost lands ────────────────────────────────────────
  s('etcsl', 'academic', 'Faculty of Oriental Studies, University of Oxford', 'The Electronic Text Corpus of Sumerian Literature', 'n.d.', {
    url: 'https://etcsl.orinst.ox.ac.uk/',
  }),
  s('black-green-1992', 'reference', 'Jeremy Black and Anthony Green', 'Gods, Demons and Symbols of Ancient Mesopotamia: An Illustrated Dictionary', '1992', {
    publisher: 'British Museum Press',
  }),
  s('lambert-2013', 'academic', 'W. G. Lambert', 'Babylonian Creation Myths', '2013', { publisher: 'Eisenbrauns' }),
  s('ramaswamy-2004', 'academic', 'Sumathi Ramaswamy', 'The Lost Land of Lemuria: Fabulous Geographies, Catastrophic Histories', '2004', {
    publisher: 'University of California Press',
  }),
  s('britannica-tektite', 'reference', 'Encyclopaedia Britannica', 'Tektite', 'n.d.', { url: 'https://www.britannica.com/science/tektite' }),

  // ── Freemasonry & fraternal orders ──────────────────────────────────────────
  s('ugle', 'official', 'United Grand Lodge of England', 'United Grand Lodge of England (official website)', 'n.d.', { url: 'https://www.ugle.org.uk' }),
  s('stevenson-1988', 'academic', 'David Stevenson', "The Origins of Freemasonry: Scotland's Century, 1590–1710", '1988', {
    publisher: 'Cambridge University Press',
  }),
  s('jacob-1991', 'academic', 'Margaret C. Jacob', 'Living the Enlightenment: Freemasonry and Politics in Eighteenth-Century Europe', '1991', {
    publisher: 'Oxford University Press',
  }),
  s('scottishrite-sj', 'official', 'Supreme Council, 33°, Ancient and Accepted Scottish Rite, Southern Jurisdiction, USA', 'Scottish Rite of Freemasonry, S.J. (official website)', 'n.d.', {
    url: 'https://scottishrite.org',
    notes: 'Source for the Southern Jurisdiction degree titles used in the 4°–33° list. Confirm each title against the current published list when accessed.',
  }),
  s('scottishrite-nmj', 'official', 'Supreme Council, Ancient Accepted Scottish Rite, Northern Masonic Jurisdiction', 'Scottish Rite NMJ (official website)', 'n.d.', {
    url: 'https://scottishritenmj.org',
  }),
  s('pike-1871', 'primary', 'Albert Pike', 'Morals and Dogma of the Ancient and Accepted Scottish Rite of Freemasonry', '1871', {
    publisher: 'Supreme Council of the Southern Jurisdiction, Charleston',
  }),
  s('shriners', 'official', 'Shriners International', 'Shriners International (official website)', 'n.d.', { url: 'https://www.shrinersinternational.org' }),
  s('oes', 'official', 'General Grand Chapter, Order of the Eastern Star', 'Order of the Eastern Star (official website)', 'n.d.', { url: 'https://easternstar.org' }),
  s('kofc', 'official', 'Knights of Columbus', 'Knights of Columbus (official website)', 'n.d.', { url: 'https://www.kofc.org' }),
  s('amorc', 'official', 'Ancient Mystical Order Rosae Crucis', 'Rosicrucian Order AMORC (official website)', 'n.d.', { url: 'https://www.rosicrucian.org' }),
  s('oto', 'official', 'Ordo Templi Orientis', 'Ordo Templi Orientis (official website)', 'n.d.', { url: 'https://oto.org' }),
  s('le-forestier-1914', 'academic', 'René Le Forestier', 'Les Illuminés de Bavière et la franc-maçonnerie allemande', '1914', { publisher: 'Hachette' }),
  s('robbins-2002', 'journalism', 'Alexandra Robbins', 'Secrets of the Tomb: Skull and Bones, the Ivy League, and the Hidden Paths of Power', '2002', {
    publisher: 'Little, Brown',
  }),
  s('domhoff-1974', 'academic', 'G. William Domhoff', 'The Bohemian Grove and Other Retreats: A Study in Ruling-Class Cohesiveness', '1974', {
    publisher: 'Harper & Row',
  }),
  s('barber-1994', 'academic', 'Malcolm Barber', 'The New Knighthood: A History of the Order of the Temple', '1994', { publisher: 'Cambridge University Press' }),
  s('barber-1978', 'academic', 'Malcolm Barber', 'The Trial of the Templars', '1978', { publisher: 'Cambridge University Press' }),
  s('nicholson-2001', 'academic', 'Helen Nicholson', 'The Knights Hospitaller', '2001', { publisher: 'Boydell Press' }),
  s('putnam-wood-2003', 'academic', 'Bill Putnam and John Edwin Wood', 'The Treasure of Rennes-le-Château: A Mystery Solved', '2003', { publisher: 'Sutton Publishing' }),
  s('miller-2004', 'journalism', 'Laura Miller', 'The Last Word: The Da Vinci Con', '2004-02-22', {
    publisher: 'The New York Times Book Review',
    url: 'https://www.nytimes.com/2004/02/22/books/the-last-word-the-da-vinci-con.html',
  }),

  // ── Religious institutions ──────────────────────────────────────────────────
  s('vatican', 'official', 'The Holy See', 'The Holy See (official website)', 'n.d.', { url: 'https://www.vatican.va' }),
  s('vaticanstate', 'official', 'Governorate of Vatican City State', 'Vatican City State (official website)', 'n.d.', { url: 'https://www.vaticanstate.va' }),
  s('kertzer-2004', 'academic', 'David I. Kertzer', 'Prisoner of the Vatican: The Popes’ Secret Plot to Capture Rome from the New Italian State', '2004', {
    publisher: 'Houghton Mifflin',
  }),
  s('jesuits-global', 'official', 'General Curia of the Society of Jesus', 'Society of Jesus (official website)', 'n.d.', { url: 'https://www.jesuits.global' }),
  s('omalley-1993', 'academic', "John W. O'Malley", 'The First Jesuits', '1993', { publisher: 'Harvard University Press' }),
  s('opusdei', 'official', 'Prelature of Opus Dei', 'Opus Dei (official website)', 'n.d.', { url: 'https://opusdei.org' }),
  s('allen-2005', 'journalism', 'John L. Allen Jr.', 'Opus Dei: An Objective Look Behind the Myths and Reality of the Most Controversial Force in the Catholic Church', '2005', {
    publisher: 'Doubleday',
  }),
  s('orderofmalta', 'official', 'Sovereign Military Order of Malta', 'Order of Malta (official website)', 'n.d.', { url: 'https://www.orderofmalta.int' }),
  s('ior', 'official', 'Istituto per le Opere di Religione', 'IOR (official website)', 'n.d.', { url: 'https://www.ior.va' }),

  // ── Dynasties ───────────────────────────────────────────────────────────────
  s('royal-uk', 'official', 'The Royal Household', 'The Royal Family (official website)', 'n.d.', { url: 'https://www.royal.uk' }),
  s('bogdanor-1995', 'academic', 'Vernon Bogdanor', 'The Monarchy and the Constitution', '1995', { publisher: 'Clarendon Press' }),
  s('rady-2020', 'academic', 'Martyn Rady', 'The Habsburgs: To Rule the World', '2020', { publisher: 'Basic Books' }),
  s('judson-2016', 'academic', 'Pieter M. Judson', 'The Habsburg Empire: A New History', '2016', { publisher: 'Harvard University Press' }),
  s('wood-1994', 'academic', 'Ian Wood', 'The Merovingian Kingdoms, 450–751', '1994', { publisher: 'Longman' }),

  // ── Think tanks & councils ──────────────────────────────────────────────────
  s('cfr', 'official', 'Council on Foreign Relations', 'Council on Foreign Relations (official website)', 'n.d.', { url: 'https://www.cfr.org' }),
  s('grose-1996', 'official', 'Peter Grose', 'Continuing the Inquiry: The Council on Foreign Relations from 1921 to 1996', '1996', {
    publisher: 'Council on Foreign Relations',
    notes: 'Institutional history commissioned by the Council.',
  }),
  s('shoup-minter-1977', 'academic', 'Laurence H. Shoup and William Minter', 'Imperial Brain Trust: The Council on Foreign Relations and United States Foreign Policy', '1977', {
    publisher: 'Monthly Review Press',
    notes: 'Critical, left-structuralist account; useful as a documented critique distinct from conspiracy claims.',
  }),
  s('chathamhouse', 'official', 'Royal Institute of International Affairs', 'Chatham House (official website)', 'n.d.', { url: 'https://www.chathamhouse.org' }),
  s('trilateral', 'official', 'The Trilateral Commission', 'Trilateral Commission (official website)', 'n.d.', { url: 'https://www.trilateral.org' }),
  s('gill-1990', 'academic', 'Stephen Gill', 'American Hegemony and the Trilateral Commission', '1990', { publisher: 'Cambridge University Press' }),
  s('bilderberg', 'official', 'Bilderberg Meetings', 'Bilderberg Meetings (official website)', 'n.d.', { url: 'https://www.bilderbergmeetings.org' }),
  s('richardson-2011', 'academic', 'Ian N. Richardson, Andrew P. Kakabadse and Nada K. Kakabadse', 'Bilderberg People: Elite Power and Consensus in World Affairs', '2011', {
    publisher: 'Routledge',
  }),
  s('clubofrome', 'official', 'The Club of Rome', 'The Club of Rome (official website)', 'n.d.', { url: 'https://www.clubofrome.org' }),
  s('meadows-1972', 'primary', 'Donella H. Meadows, Dennis L. Meadows, Jørgen Randers and William W. Behrens III', 'The Limits to Growth', '1972', {
    publisher: 'Universe Books',
  }),
  s('wef', 'official', 'World Economic Forum', 'World Economic Forum (official website)', 'n.d.', { url: 'https://www.weforum.org' }),
  s('schwab-malleret-2020', 'primary', 'Klaus Schwab and Thierry Malleret', 'COVID-19: The Great Reset', '2020', { publisher: 'Forum Publishing' }),
  s('brookings', 'official', 'Brookings Institution', 'Brookings Institution (official website)', 'n.d.', { url: 'https://www.brookings.edu' }),
  s('rand', 'official', 'RAND Corporation', 'RAND Corporation (official website)', 'n.d.', { url: 'https://www.rand.org' }),
  s('tavistock', 'official', 'Tavistock Institute of Human Relations', 'Tavistock Institute (official website)', 'n.d.', { url: 'https://www.tavinstitute.org' }),
  s('quigley-1966', 'academic', 'Carroll Quigley', 'Tragedy and Hope: A History of the World in Our Time', '1966', { publisher: 'Macmillan' }),
  s('quigley-1981', 'academic', 'Carroll Quigley', 'The Anglo-American Establishment: From Rhodes to Cliveden', '1981', { publisher: 'Books in Focus' }),

  // ── Intelligence & military ─────────────────────────────────────────────────
  s('cia', 'official', 'Central Intelligence Agency', 'About CIA', 'n.d.', { url: 'https://www.cia.gov/about/' }),
  s('nsa', 'official', 'National Security Agency', 'National Security Agency (official website)', 'n.d.', { url: 'https://www.nsa.gov' }),
  s('sis', 'official', 'Secret Intelligence Service', 'SIS (official website)', 'n.d.', { url: 'https://www.sis.gov.uk' }),
  s('mi5', 'official', 'Security Service', 'MI5 (official website)', 'n.d.', { url: 'https://www.mi5.gov.uk' }),
  s('gchq', 'official', 'Government Communications Headquarters', 'GCHQ (official website)', 'n.d.', { url: 'https://www.gchq.gov.uk' }),
  s('mossad', 'official', 'Mossad', 'Mossad (official website)', 'n.d.', { url: 'https://www.mossad.gov.il' }),
  s('fsb', 'official', 'Federal Security Service of the Russian Federation', 'FSB (official website)', 'n.d.', { url: 'http://www.fsb.ru' }),
  s('nato', 'official', 'North Atlantic Treaty Organization', 'NATO (official website)', 'n.d.', { url: 'https://www.nato.int' }),
  s('darpa', 'official', 'Defense Advanced Research Projects Agency', 'DARPA (official website)', 'n.d.', { url: 'https://www.darpa.mil' }),
  s('defense-gov', 'official', 'U.S. Department of Defense', 'U.S. Department of Defense (official website)', 'n.d.', { url: 'https://www.defense.gov' }),
  s('jeffery-2010', 'academic', 'Keith Jeffery', 'MI6: The History of the Secret Intelligence Service, 1909–1949', '2010', { publisher: 'Bloomsbury' }),
  s('andrew-2009', 'academic', 'Christopher Andrew', 'The Defence of the Realm: The Authorized History of MI5', '2009', { publisher: 'Allen Lane' }),
  s('aldrich-2010', 'academic', 'Richard J. Aldrich', "GCHQ: The Uncensored Story of Britain's Most Secret Intelligence Agency", '2010', { publisher: 'HarperPress' }),
  s('andrew-mitrokhin-1999', 'academic', 'Christopher Andrew and Vasili Mitrokhin', 'The Sword and the Shield: The Mitrokhin Archive and the Secret History of the KGB', '1999', {
    publisher: 'Basic Books',
  }),
  s('soldatov-borogan-2010', 'journalism', 'Andrei Soldatov and Irina Borogan', 'The New Nobility: The Restoration of Russia’s Security State and the Enduring Legacy of the KGB', '2010', {
    publisher: 'PublicAffairs',
  }),
  s('bergman-2018', 'journalism', 'Ronen Bergman', "Rise and Kill First: The Secret History of Israel's Targeted Assassinations", '2018', { publisher: 'Random House' }),
  s('church-committee-1976', 'primary', 'U.S. Senate Select Committee to Study Governmental Operations with Respect to Intelligence Activities', 'Final Report (Church Committee)', '1976', {
    url: 'https://www.senate.gov/about/powers-procedures/investigations/church-committee.htm',
  }),
  s('nsarchive-family-jewels-2007', 'primary', 'National Security Archive, George Washington University', 'The CIA’s Family Jewels (Electronic Briefing Book No. 222)', '2007-06-21', {
    url: 'https://nsarchive2.gwu.edu/NSAEBB/NSAEBB222/',
    notes: 'Publishes the declassified 1973 CIA compilation known as the "Family Jewels".',
  }),
  s('davis-1979', 'journalism', 'Deborah Davis', 'Katharine the Great: Katharine Graham and the Washington Post', '1979', { publisher: 'Harcourt Brace Jovanovich' }),
  s('bernstein-1977', 'journalism', 'Carl Bernstein', 'The CIA and the Media', '1977-10-20', { publisher: 'Rolling Stone' }),
  s('jenkins-2012', 'academic', 'Tricia Jenkins', 'The CIA in Hollywood: How the Agency Shapes Film and Television', '2012', { publisher: 'University of Texas Press' }),
  s('eisenhower-1961', 'primary', 'Dwight D. Eisenhower', 'Farewell Address', '1961-01-17', {
    publisher: 'U.S. National Archives',
    url: 'https://www.archives.gov/milestone-documents/president-dwight-d-eisenhowers-farewell-address',
  }),
  s('rohde-2020', 'journalism', 'David Rohde', 'In Deep: The FBI, the CIA, and the Truth about America’s "Deep State"', '2020', { publisher: 'W. W. Norton' }),

  // ── International institutions & law ────────────────────────────────────────
  s('un-charter', 'primary', 'United Nations', 'Charter of the United Nations', '1945-06-26', { url: 'https://www.un.org/en/about-us/un-charter' }),
  s('icc', 'official', 'International Criminal Court', 'International Criminal Court (official website)', 'n.d.', { url: 'https://www.icc-cpi.int' }),
  s('icj', 'official', 'International Court of Justice', 'International Court of Justice (official website)', 'n.d.', { url: 'https://www.icj-cij.org' }),
  s('who', 'official', 'World Health Organization', 'World Health Organization (official website)', 'n.d.', { url: 'https://www.who.int' }),
  s('wto', 'official', 'World Trade Organization', 'World Trade Organization (official website)', 'n.d.', { url: 'https://www.wto.org' }),
  s('unesco', 'official', 'UNESCO', 'UNESCO (official website)', 'n.d.', { url: 'https://www.unesco.org' }),
  s('eu', 'official', 'European Union', 'European Union (official website)', 'n.d.', { url: 'https://european-union.europa.eu' }),
  s('codex', 'official', 'FAO/WHO Codex Alimentarius Commission', 'Codex Alimentarius (official website)', 'n.d.', { url: 'https://www.fao.org/fao-who-codexalimentarius' }),
  s('un-agenda21', 'primary', 'United Nations Conference on Environment and Development', 'Agenda 21', '1992', {
    url: 'https://sustainabledevelopment.un.org/content/documents/Agenda21.pdf',
  }),
  s('un-agenda2030', 'primary', 'United Nations General Assembly', 'Transforming our world: the 2030 Agenda for Sustainable Development (A/RES/70/1)', '2015-09-25', {
    url: 'https://sdgs.un.org/2030agenda',
  }),
  s('meads-2012', 'legal', 'Court of Queen’s Bench of Alberta (Rooke A.C.J.)', 'Meads v. Meads, 2012 ABQB 571', '2012-09-18', {
    url: 'https://www.canlii.org/en/ab/abqb/doc/2012/2012abqb571/2012abqb571.html',
    notes: 'Leading judicial analysis of "Organized Pseudolegal Commercial Arguments", including admiralty-law and "strawman" theories.',
  }),
  s('cestui-1666', 'primary', 'Parliament of England', 'Cestui que Vie Act 1666 (18 & 19 Cha. 2 c. 11)', '1666', {
    url: 'https://www.legislation.gov.uk/aep/Cha2/18-19/11',
  }),
  s('fbi-leb-2011', 'primary', 'FBI Counterterrorism Analysis Section', 'Sovereign Citizens: A Growing Domestic Threat to Law Enforcement', '2011-09', {
    publisher: 'FBI Law Enforcement Bulletin',
  }),
  s('inner-temple', 'official', 'The Honourable Society of the Inner Temple', 'Inner Temple (official website)', 'n.d.', { url: 'https://www.innertemple.org.uk' }),
  s('middle-temple', 'official', 'The Honourable Society of the Middle Temple', 'Middle Temple (official website)', 'n.d.', { url: 'https://www.middletemple.org.uk' }),

  // ── Finance ─────────────────────────────────────────────────────────────────
  s('bis', 'official', 'Bank for International Settlements', 'About BIS', 'n.d.', { url: 'https://www.bis.org/about/index.htm' }),
  s('toniolo-2005', 'academic', 'Gianni Toniolo (with Piet Clement)', 'Central Bank Cooperation at the Bank for International Settlements, 1930–1973', '2005', {
    publisher: 'Cambridge University Press',
  }),
  s('fed', 'official', 'Board of Governors of the Federal Reserve System', 'About the Fed', 'n.d.', { url: 'https://www.federalreserve.gov/aboutthefed.htm' }),
  s('fed-act', 'primary', 'U.S. Congress', 'Federal Reserve Act', '1913-12-23', { url: 'https://www.federalreserve.gov/aboutthefed/fract.htm' }),
  s('boe', 'official', 'Bank of England', 'Bank of England (official website)', 'n.d.', { url: 'https://www.bankofengland.co.uk' }),
  s('ecb', 'official', 'European Central Bank', 'European Central Bank (official website)', 'n.d.', { url: 'https://www.ecb.europa.eu' }),
  s('imf', 'official', 'International Monetary Fund', 'About the IMF', 'n.d.', { url: 'https://www.imf.org/en/About' }),
  s('worldbank', 'official', 'World Bank Group', 'Who We Are', 'n.d.', { url: 'https://www.worldbank.org/en/who-we-are' }),
  s('steil-2013', 'academic', 'Benn Steil', 'The Battle of Bretton Woods', '2013', { publisher: 'Princeton University Press' }),
  s('cityoflondon', 'official', 'City of London Corporation', 'City of London Corporation (official website)', 'n.d.', { url: 'https://www.cityoflondon.gov.uk' }),
  s('swift', 'official', 'SWIFT', 'Swift (official website)', 'n.d.', { url: 'https://www.swift.com' }),
  s('fsb-board', 'official', 'Financial Stability Board', 'Financial Stability Board (official website)', 'n.d.', { url: 'https://www.fsb.org' }),
  s('blackrock', 'official', 'BlackRock, Inc.', 'BlackRock (official website)', 'n.d.', { url: 'https://www.blackrock.com' }),
  s('vanguard', 'official', 'The Vanguard Group', 'Vanguard (official website)', 'n.d.', { url: 'https://investor.vanguard.com' }),
  s('goldman', 'official', 'The Goldman Sachs Group, Inc.', 'Goldman Sachs (official website)', 'n.d.', { url: 'https://www.goldmansachs.com' }),
  s('jpmc', 'official', 'JPMorgan Chase & Co.', 'JPMorgan Chase (official website)', 'n.d.', { url: 'https://www.jpmorganchase.com' }),
  s('chernow-1990', 'academic', 'Ron Chernow', 'The House of Morgan: An American Banking Dynasty and the Rise of Modern Finance', '1990', {
    publisher: 'Atlantic Monthly Press',
  }),

  // ── Corporations ────────────────────────────────────────────────────────────
  s('dalrymple-2019', 'academic', 'William Dalrymple', 'The Anarchy: The Relentless Rise of the East India Company', '2019', { publisher: 'Bloomsbury' }),
  s('stern-2011', 'academic', 'Philip J. Stern', 'The Company-State: Corporate Sovereignty and the Early Modern Foundations of the British Empire in India', '2011', {
    publisher: 'Oxford University Press',
  }),
  s('lockheed', 'official', 'Lockheed Martin Corporation', 'Lockheed Martin (official website)', 'n.d.', { url: 'https://www.lockheedmartin.com' }),
  s('pfizer', 'official', 'Pfizer Inc.', 'Pfizer (official website)', 'n.d.', { url: 'https://www.pfizer.com' }),
  s('bayer', 'official', 'Bayer AG', 'Bayer (official website)', 'n.d.', { url: 'https://www.bayer.com' }),
  s('alphabet', 'official', 'Alphabet Inc.', 'Alphabet (official website)', 'n.d.', { url: 'https://abc.xyz' }),
  s('microsoft', 'official', 'Microsoft Corporation', 'Microsoft (official website)', 'n.d.', { url: 'https://www.microsoft.com' }),
  s('meta', 'official', 'Meta Platforms, Inc.', 'Meta (official website)', 'n.d.', { url: 'https://about.meta.com' }),

  // ── Media, sport, rhetoric ──────────────────────────────────────────────────
  s('bbc', 'official', 'British Broadcasting Corporation', 'About the BBC', 'n.d.', { url: 'https://www.bbc.co.uk/aboutthebbc' }),
  s('reuters', 'official', 'Thomson Reuters', 'Thomson Reuters (official website)', 'n.d.', { url: 'https://www.thomsonreuters.com' }),
  s('ivyleague', 'official', 'The Ivy League', 'The Ivy League (official athletics website)', 'n.d.', { url: 'https://ivyleague.com' }),
  s('ioc', 'official', 'International Olympic Committee', 'International Olympic Committee (official website)', 'n.d.', { url: 'https://www.olympics.com/ioc' }),
  s('fifa', 'official', 'FIFA', 'FIFA (official website)', 'n.d.', { url: 'https://www.fifa.com' }),
  s('schatz-1988', 'academic', 'Thomas Schatz', 'The Genius of the System: Hollywood Filmmaking in the Studio Era', '1988', { publisher: 'Pantheon' }),
  s('lippmann-1922', 'primary', 'Walter Lippmann', 'Public Opinion', '1922', { publisher: 'Harcourt, Brace and Company' }),
  s('herman-chomsky-1988', 'academic', 'Edward S. Herman and Noam Chomsky', 'Manufacturing Consent: The Political Economy of the Mass Media', '1988', {
    publisher: 'Pantheon',
  }),
  s('bernays-1928', 'primary', 'Edward L. Bernays', 'Propaganda', '1928', { publisher: 'Horace Liveright' }),
  s('bush-1990', 'primary', 'George H. W. Bush', 'Address Before a Joint Session of the Congress on the Persian Gulf Crisis and the Federal Budget Deficit', '1990-09-11', {
    notes: 'Published in the Public Papers of the Presidents of the United States.',
  }),
  // ── Additional scholarship ──────────────────────────────────────────────────
  s('britannica-pindar', 'reference', 'Encyclopaedia Britannica', 'Pindar', 'n.d.', { url: 'https://www.britannica.com/biography/Pindar' }),
  s('la-fontaine-1994', 'primary', 'Jean La Fontaine', 'The Extent and Nature of Organised and Ritual Abuse: Research Findings', '1994', {
    publisher: 'HMSO (report commissioned by the UK Department of Health)',
  }),
  s('la-fontaine-1998', 'academic', 'J. S. La Fontaine', 'Speak of the Devil: Tales of Satanic Abuse in Contemporary England', '1998', {
    publisher: 'Cambridge University Press',
  }),
  s('lanning-1992', 'primary', 'Kenneth V. Lanning', 'Investigator’s Guide to Allegations of "Ritual" Child Abuse', '1992', {
    publisher: 'FBI National Center for the Analysis of Violent Crime',
  }),
  s('feder-1990', 'academic', 'Kenneth L. Feder', 'Frauds, Myths, and Mysteries: Science and Pseudoscience in Archaeology', '1990', {
    publisher: 'Mayfield (1st ed.; many later editions)',
    notes: 'Cite the specific edition consulted when accessed; covers ancient-astronaut theories and Atlantis.',
  }),
  s('fichtner-2017', 'academic', 'Jan Fichtner, Eelke M. Heemskerk and Javier Garcia-Bernardo', 'Hidden power of the Big Three? Passive index funds, re-concentration of corporate ownership, and new financial risk', '2017', {
    publisher: 'Business and Politics 19, no. 2',
  }),
  s('greenwald-2014', 'journalism', 'Glenn Greenwald', 'No Place to Hide: Edward Snowden, the NSA, and the U.S. Surveillance State', '2014', {
    publisher: 'Metropolitan Books',
  }),
];

export const SOURCE_BY_ID: Record<string, Source> = Object.fromEntries(SOURCES.map((x) => [x.id, x]));
