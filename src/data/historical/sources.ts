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
    kind: 'gazeteer' as never,
  },
} as const;

export type SourceKey = keyof typeof SOURCE_REGISTRY;

export function getSource(key: SourceKey): SourceRef {
  const s = SOURCE_REGISTRY[key];
  return { ...s, kind: (s.kind as SourceRef['kind']) || 'other' } as SourceRef;
}
