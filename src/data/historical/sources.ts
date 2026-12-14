import type { SourceRef } from '../../types/history';

// Canonical source registry. Every historical record's `sources` should refer to
// one of these (or provide an equivalent citation + URL). The registry
// prioritises official, institutional and academic sources.

export const SOURCE_REGISTRY = {
  asi: {
    citation: 'Archaeological Survey of India — site and monument records',
    url: 'https://asi.nic.in/',
    kind: 'archaeological',
  },
  asiNalanda: {
    citation: 'ASI — Nalanda Mahavihara (UNESCO World Heritage, 2016)',
    url: 'https://whc.unesco.org/en/list/1502/',
    kind: 'unesco',
  },
  nai: {
    citation: 'National Archives of India — public records and gazettes',
    url: 'https://nationalarchives.nic.in/',
    kind: 'archival',
  },
  ichr: {
    citation: 'Indian Council of Historical Research — publications',
    url: 'https://ichr.ac.in/',
    kind: 'institutional',
  },
  culture: {
    citation: 'Ministry of Culture, Government of India — heritage records',
    url: 'https://www.indiaculture.gov.in/',
    kind: 'institutional',
  },
  parliament: {
    citation: 'Parliament of India — Debates and committee reports',
    url: 'https://sansad.in/',
    kind: 'parliamentary',
  },
  constitution: {
    citation: 'Constitution of India — official text (Legislative Department)',
    url: 'https://legislative.gov.in/constitution-of-india/',
    kind: 'constitutional',
  },
  unesco: {
    citation: 'UNESCO World Heritage Centre — List and documentation',
    url: 'https://whc.unesco.org/en/list/',
    kind: 'unesco',
  },
  nationalMuseum: {
    citation: 'National Museum, New Delhi — collections',
    url: 'https://www.nationalmuseumindia.gov.in/',
    kind: 'museum',
  },
  modHistory: {
    citation: 'Ministry of Defence, Government of India — history and official releases',
    url: 'https://www.mod.gov.in/',
    kind: 'institutional',
  },
  indianArmy: {
    citation: 'Indian Army — official historical and operation records',
    url: 'https://indianarmy.nic.in/',
    kind: 'institutional',
  },
  indianNavy: {
    citation: 'Indian Navy — official history and operation releases',
    url: 'https://www.indiannavy.nic.in/',
    kind: 'institutional',
  },
  indianAirForce: {
    citation: 'Indian Air Force — official history and operations',
    url: 'https://indianairforce.nic.in/',
    kind: 'institutional',
  },
  upsc: {
    citation: 'NCERT / university textbooks (RS Sharma, Romila Thapar, Satish Chandra, etc.)',
    kind: 'book',
  },
  thapar: {
    citation: "Romila Thapar, The Penguin History of Early India: From the Origins to AD 1300 (2002)",
    kind: 'book',
  },
  sharma: {
    citation: "R.S. Sharma, India's Ancient Past (Oxford University Press, 2005)",
    kind: 'book',
  },
  chandra: {
    citation: "Satish Chandra, History of Medieval India (Orient BlackSwan, 2009)",
    kind: 'book',
  },
  basham: {
    citation: "A.L. Basham, The Wonder That Was India (1954)",
    kind: 'book',
  },
  thaparMaurya: {
    citation: "Romila Thapar, Ashoka and the Decline of the Mauryas (3rd edn, 2012)",
    kind: 'book',
  },
  sarkar: {
    citation: "Jadunath Sarkar, History of Aurangzib (1912–24); Fall of the Mughal Empire (1932–50)",
    kind: 'book',
  },
  bayly: {
    citation: "C.A. Bayly, Indian Society and the Making of the British Empire (Cambridge, 1988)",
    kind: 'university',
  },
  metcalf: {
    citation: "Barbara and Thomas Metcalf, A Concise History of Modern India (Cambridge, 2012)",
    kind: 'university',
  },
  majumdar: {
    citation: "R.C. Majumdar (ed.), The History and Culture of the Indian People (Bharatiya Vidya Bhavan)",
    kind: 'book',
  },
  guha: {
    citation: "Ramachandra Guha, Gandhi Before India (2013) and Gandhi: The Years That Changed the World (2018)",
    kind: 'book',
  },
  chandraFreedom: {
    citation: "Bipan Chandra et al., India's Struggle for Independence (Penguin, 1988)",
    kind: 'book',
  },
  srinivasan: {
    citation: "C.S. Srinivasachari et al., and other standard academic surveys on South Indian dynasties",
    kind: 'university',
  },
  chola: {
    citation: "K.A. Nilakanta Sastri, The Colas (2nd edn, 1955)",
    kind: 'book',
  },
  vijayanagara: {
    citation: "Burton Stein, Vijayanagara (New Cambridge History of India, 1989)",
    kind: 'university',
  },
  sikh: {
    citation: "Khushwant Singh, A History of the Sikhs (2 vols, 1963–66); J.S. Grewal, The Sikhs of the Punjab (1990)",
    kind: 'book',
  },
  maratha: {
    citation: "Stewart Gordon, The Marathas 1600–1818 (New Cambridge History of India, 1993)",
    kind: 'university',
  },
  ahom: {
    citation: "Yasmin Saikia, Fragmented Memories: Struggling to be Tai-Ahom in India (2004); standard Assam history surveys",
    kind: 'university',
  },
  kashmir: {
    citation: "Kalhana, Rajatarangini (12th century); standard Kashmir history scholarship",
    kind: 'book',
  },
  hutchinson: {
    citation: "Encyclopaedia of Indian History / standard institutional historical chronologies",
    kind: 'encyclopaedic',
  },
  wikiEn: {
    citation: 'Wikipedia — supplementary reference only; not used as a sole authority',
    kind: 'encyclopaedic',
  },
  impDocs: {
    citation: 'Imperial Gazetteer of India (1908–31); British Library India Office records',
    kind: 'gazette',
  },
  // --- Added for the 2.0 expansion: institutional, academic and primary-source references ---
  indianJournalHistory: {
    citation: 'Indian Journal of History of Science / Indian Historical Review — peer-reviewed journals',
    kind: 'university',
  },
  epigraphiaIndica: {
    citation: 'Epigraphia Indica and Epigraphia Carnatica — Archaeological Survey of India epigraphic series',
    url: 'https://asi.nic.in/',
    kind: 'epigraphic',
  },
  iitkaw: {
    citation: 'Indian Institute of Technology Kanpur — Indian Institute of Technology / IITK history-of-science and technology research',
    kind: 'university',
  },
  inSA: {
    citation: 'Indian National Science Academy — history of science and mathematics in India',
    url: 'https://www.insaindia.res.in/',
    kind: 'university',
  },
  numismaticSociety: {
    citation: 'Numismatic Society of India / Indian Museum numismatic collections',
    kind: 'numismatic',
  },
  unescoWh: {
    citation: 'UNESCO World Heritage Centre — inscribed sites and tentative lists',
    url: 'https://whc.unesco.org/',
    kind: 'unesco',
  },
  rbi: {
    citation: 'Reserve Bank of India — History of the Reserve Bank of India and statistical publications',
    url: 'https://www.rbi.org.in/',
    kind: 'institutional',
  },
  planningCommission: {
    citation: 'Planning Commission / NITI Aayog — Five Year Plans and economic survey documents',
    url: 'https://www.india.gov.in/',
    kind: 'institutional',
  },
  economicSurvey: {
    citation: 'Ministry of Finance — Economic Survey of India',
    url: 'https://www.indiabudget.gov.in/',
    kind: 'institutional',
  },
  census: {
    citation: 'Census of India — decennial census publications',
    url: 'https://censusindia.gov.in/',
    kind: 'gazette',
  },
  mee: {
    citation: 'Ministry of External Affairs, Government of India — bilateral briefs, joint statements and treaty texts',
    url: 'https://www.mea.gov.in/',
    kind: 'institutional',
  },
  meaBilateral: {
    citation: 'Ministry of External Affairs — country and regional bilateral relations briefs',
    url: 'https://www.mea.gov.in/bilateral-documents.htm',
    kind: 'institutional',
  },
  un: {
    citation: 'United Nations — peacekeeping records, Security Council resolutions and UN documents',
    url: 'https://peacekeeping.un.org/',
    kind: 'institutional',
  },
  unescoEdu: {
    citation: 'UNESCO — education, literacy and cultural heritage statistics',
    url: 'https://www.unesco.org/',
    kind: 'institutional',
  },
  ndma: {
    citation: 'National Disaster Management Authority — disaster response records',
    url: 'https://ndma.gov.in/',
    kind: 'institutional',
  },
  ndrf: {
    citation: 'National Disaster Response Force — public mission records and annual reports',
    url: 'https://ndrf.gov.in/',
    kind: 'institutional',
  },
  pib: {
    citation: 'Press Information Bureau, Government of India — official releases and fact sheets',
    url: 'https://pib.gov.in/',
    kind: 'institutional',
  },
  icg: {
    citation: 'Indian Coast Guard — public institutional history and annual reports',
    url: 'https://www.indiancoastguard.gov.in/',
    kind: 'institutional',
  },
  bsf: {
    citation: 'Border Security Force — official history and public records',
    url: 'https://www.bsf.gov.in/',
    kind: 'institutional',
  },
  crpf: {
    citation: 'Central Reserve Police Force — official history and public records',
    url: 'https://www.crpf.gov.in/',
    kind: 'institutional',
  },
  cisf: {
    citation: 'Central Industrial Security Force — official history and public records',
    url: 'https://www.cisf.gov.in/',
    kind: 'institutional',
  },
  itbp: {
    citation: 'Indo-Tibetan Border Police — official history and public records',
    url: 'https://www.itbpolice.nic.in/',
    kind: 'institutional',
  },
  ssb: {
    citation: 'Sashastra Seema Bal — official history and public records',
    url: 'https://www.ssb.gov.in/',
    kind: 'institutional',
  },
  assamRifles: {
    citation: 'Assam Rifles — official history and public records',
    url: 'https://www.assamrifles.gov.in/',
    kind: 'institutional',
  },
  nsg: {
    citation: 'National Security Guard — public institutional information and official records',
    url: 'https://nsg.gov.in/',
    kind: 'institutional',
  },
  archivesNational: {
    citation: 'National Archives of India — archival holdings, digitised records and reference guides',
    url: 'https://www.nationalarchives.nic.in/',
    kind: 'archival',
  },
  britishLibrary: {
    citation: 'British Library — India Office Records and Private Papers',
    url: 'https://www.bl.uk/collections/india-office-records',
    kind: 'archival',
  },
  asiReports: {
    citation: 'Archaeological Survey of India — annual reports and Indian Archaeology: A Review',
    url: 'https://asi.nic.in/',
    kind: 'archaeological',
  },
  harappaCom: {
    citation: 'Harappa.com — scholarly and archaeological resources on the Indus Civilisation',
    url: 'https://www.harappa.com/',
    kind: 'archaeological',
  },
  romilaThapar: {
    citation: 'Romila Thapar, The Penguin History of Early India (2002); The Past Before Us (2013)',
    kind: 'book',
  },
  upinderSingh: {
    citation: "Upinder Singh, A History of Ancient and Early Medieval India (2008); Political Violence in Ancient India (2017)",
    kind: 'book',
  },
  burtonStein: {
    citation: 'Burton Stein, A History of India (2nd edn) — regional and cultural history',
    kind: 'book',
  },
  kulaske: {
    citation: 'Cynthia Talbot &  others, standard regional histories of medieval and early modern India',
    kind: 'book',
  },
  dCoder: {
    citation: 'D.C. Sircar, Indian Epigraphy; R.S. Sharma, Indian Feudalism and Urban Decay debate',
    kind: 'book',
  },
  jhaChakravarti: {
    citation: 'D.N. Jha and Ranabir Chakravarti — early Indian economy, trade and society scholarship',
    kind: 'book',
  },
  althusser: {
    citation: 'Irfan Habib — An Atlas of the Mughal Empire; The Agrarian System of Mughal India',
    kind: 'book',
  },
  eaton: {
    citation: 'Richard Eaton, A Social History of the Deccan and India in the Persianate Age',
    kind: 'book',
  },
  markovits: {
    citation: 'Claude Markovits, A History of Modern India; Indian Business and Nationalist Politics',
    kind: 'book',
  },
  roy: {
    citation: 'Tirthankar Roy, The Economic History of India — colonial economy and modern growth',
    kind: 'book',
  },
  goswami: {
    citation: 'Standard histories of Assam and the Northeast (Goswami, Guha and others)',
    kind: 'book',
  },
  sabyasachiBhattacharya: {
    citation: 'Sabyasachi Bhattacharya — economic and social history of colonial India',
    kind: 'book',
  },
  bRams: {
    citation: 'B.R. Ambedkar, Annihilation of Caste; social reform primary texts and commentaries',
    kind: 'book',
  },
  ramachandraGuha: {
    citation: 'Ramachandra Guha, India After Gandhi; Gandhi Before India',
    kind: 'book',
  },
  mehta: {
    citation: 'Standard constitutional and political history (Granville Austin, The Indian Constitution: Cornerstone of a Nation)',
    kind: 'book',
  },
  kautilya: {
    citation: 'Kautilya, Arthashastra (critical editions); R.P. Kangle translation',
    kind: 'book',
  },
  sangamTexts: {
    citation: 'Sangam literature (Tolkappiyam, Purananuru, etc.) in standard translations; Sangam society scholarship',
    kind: 'book',
  },
  paliCanon: {
    citation: 'Pali Canon and Ashokan inscriptions in standard translations; Buddhist history scholarship',
    kind: 'book',
  },
  jainaTexts: {
    citation: 'Jaina Agamas and standard Jain history scholarship',
    kind: 'book',
  },
  mughalDocs: {
    citation: 'Mughal official documents — Ain-i-Akbari, Akbarnama, Baburnama (translations)',
    kind: 'book',
  },
  marathiSources: {
    citation: 'Marathi historical sources — bakhar chronicles and Maratha history scholarship (Sarkar, Gordon)',
    kind: 'book',
  },
  rajatarangini: {
    citation: 'Kalhana, Rajatarangini (Stein translation) and Kashmir history scholarship',
    kind: 'book',
  },
  sikhSources: {
    citation: 'Sikh historical sources — standard works on Sikh history (Khushwant Singh, J.S. Grewal)',
    kind: 'book',
  },
  tamilInscriptions: {
    citation: 'Tamil inscriptions (Uttaramerur, Thanjavur) and Chola history scholarship (Noboru Karashima, Burton Stein)',
    kind: 'epigraphic',
  },
  keralaSources: {
    citation: 'Kerala historical sources — standard scholarship on Malabar, Travancore and Cochin history',
    kind: 'book',
  },
  karnatakaSources: {
    citation: 'Karnataka historical scholarship — standard works on the Deccan, Vijayanagara and Mysore',
    kind: 'book',
  },
  andhraSources: {
    citation: 'Andhra and Telangana historical scholarship — standard regional histories',
    kind: 'book',
  },
  odishaLiterature: {
    citation: 'Odisha historical scholarship — standard works on Kalinga and Odia history',
    kind: 'book',
  },
  gujaratSources: {
    citation: 'Gujarat historical scholarship — standard works on Gujarat and western India',
    kind: 'book',
  },
  rajasthanSources: {
    citation: 'Rajasthan historical scholarship — standard works on Rajput states and Rajasthan history',
    kind: 'book',
  },
  bengalSources: {
    citation: 'Bengal historical scholarship — standard works on Bengal before and under colonial rule',
    kind: 'book',
  },
  biharSources: {
    citation: 'Bihar historical scholarship — standard works on Magadha and Bihar history',
    kind: 'book',
  },
  warRoomSources: {
    citation: 'Standard military history scholarship and official war histories (e.g. Official History of the Indian Armed Forces)',
    kind: 'book',
  },
  indianArmyHist: {
    citation: 'Indian Army — official history and public institutional records',
    url: 'https://www.indianarmy.nic.in/',
    kind: 'institutional',
  },
  indianNavyHist: {
    citation: 'Indian Navy — official history and public institutional records',
    url: 'https://www.indiannavy.nic.in/',
    kind: 'institutional',
  },
  indianAirForceHist: {
    citation: 'Indian Air Force — official history and public institutional records',
    url: 'https://indianairforce.nic.in/',
    kind: 'institutional',
  },
} as const;

export type SourceKey = keyof typeof SOURCE_REGISTRY;

export function getSource(key: SourceKey): SourceRef {
  const s = SOURCE_REGISTRY[key];
  return { ...s, kind: (s.kind as SourceRef['kind']) || 'other' } as SourceRef;
}
