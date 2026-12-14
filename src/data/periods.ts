// Historical periods for the interactive atlas.
// `coreAreas` are deliberately APPROXIMATE schematic spheres around documented
// political/cultural centres, NOT authoritative territorial borders. Every
// extent shown by the atlas carries this uncertainty label in the legend.
export interface CoreArea {
  name: string;
  lat: number;
  lng: number;
  radiusKm: number;
  note?: string;
}

export interface HistoricalPeriod {
  id: string;
  name: string;
  from: number;
  to: number;
  blurb: string;
  color: string;
  coreAreas: CoreArea[];
  uncertainty: string;
}

export const PERIODS: HistoricalPeriod[] = [
  {
    id: 'indus',
    name: 'Indus Valley Civilisation',
    from: -3300,
    to: -1300,
    blurb:
      'Harappan urban culture across the Indus, Ghaggar-Hakra and Gujarat. Sites such as Harappa, Mohenjo-daro, Dholavira and Lothal share weights, seals and planned cities.',
    color: '#C99A4A',
    coreAreas: [
      { name: 'Harappa', lat: 30.63, lng: 72.86, radiusKm: 90 },
      { name: 'Mohenjo-daro', lat: 27.33, lng: 68.14, radiusKm: 90 },
      { name: 'Dholavira', lat: 23.89, lng: 70.21, radiusKm: 110 },
      { name: 'Rakhigarhi', lat: 29.28, lng: 76.11, radiusKm: 90 },
      { name: 'Lothal', lat: 22.52, lng: 72.25, radiusKm: 100 },
    ],
    uncertainty:
      'These are cultural distribution zones, not a state. Borders were never fixed; the map shows approximate spheres around major excavated sites.',
  },
  {
    id: 'vedic',
    name: 'Vedic Period',
    from: -1500,
    to: -600,
    blurb:
      'From the Rigvedic tribes of the Punjab to the later Vedic kingdoms of the Ganga-Yamuna doab (Kuru, Panchala, Videha).',
    color: '#D9A03C',
    coreAreas: [
      { name: 'Punjab (Rigvedic core)', lat: 31.5, lng: 74.5, radiusKm: 170 },
      { name: 'Kuru-Panchala (doab)', lat: 29.0, lng: 77.5, radiusKm: 160 },
      { name: 'Videha (Mithila)', lat: 26.4, lng: 86.0, radiusKm: 130 },
    ],
    uncertainty:
      'The Vedic corpus describes a cultural and ritual world rather than a single polity. Dates are approximate and debated by scholars.',
  },
  {
    id: 'mahajanapadas',
    name: 'Mahajanapadas',
    from: -600,
    to: -321,
    blurb:
      'Sixteen great states; Magadha rises to dominance as the Buddha and Mahavira teach in the Ganga valley.',
    color: '#C9622E',
    coreAreas: [
      { name: 'Magadha (Rajgir/Pataliputra)', lat: 25.4, lng: 85.4, radiusKm: 130 },
      { name: 'Kosala (Ayodhya)', lat: 26.8, lng: 82.2, radiusKm: 110 },
      { name: 'Vatsa (Kaushambi)', lat: 25.34, lng: 81.39, radiusKm: 90 },
      { name: 'Avanti (Ujjain)', lat: 23.18, lng: 75.78, radiusKm: 100 },
      { name: 'Gandhara (Taxila)', lat: 33.75, lng: 72.79, radiusKm: 110 },
      { name: 'Vajji (Vaishali)', lat: 25.99, lng: 85.13, radiusKm: 70 },
    ],
    uncertainty:
      'The mahajanapadas were overlapping and shifting polities; the spheres indicate approximate cores, not borders.',
  },
  {
    id: 'maurya',
    name: 'Maurya Empire',
    from: -321,
    to: -185,
    blurb:
      'The first pan-Indian empire: from Gandhara to Karnataka, with Ashokan edicts marking its reach.',
    color: '#E0AC4E',
    coreAreas: [
      { name: 'Pataliputra (imperial capital)', lat: 25.6, lng: 85.1, radiusKm: 230 },
      { name: 'Northwest (Gandhara / Taxila)', lat: 33.5, lng: 72.5, radiusKm: 230 },
      { name: 'Kalinga (coastal Odisha)', lat: 20.3, lng: 85.8, radiusKm: 150 },
      { name: 'Deccan (Suvarnagiri / Karnataka)', lat: 15.4, lng: 76.6, radiusKm: 200 },
      { name: 'Gujarat / Saurashtra', lat: 22.2, lng: 71.0, radiusKm: 160 },
    ],
    uncertainty:
      'The Mauryan sphere is better attested than its exact borders; the empire included vassal and frontier zones whose status varied. Spheres are schematic.',
  },
  {
    id: 'post-maurya',
    name: 'Post-Mauryan Kingdoms',
    from: -185,
    to: 320,
    blurb:
      'Shungas, Indo-Greeks, Shakas, Kushanas and Satavahanas; silk-route trade and Gandhara art flourish.',
    color: '#8B6F3A',
    coreAreas: [
      { name: 'Shunga (Vidisha / Pataliputra)', lat: 24.5, lng: 81.0, radiusKm: 190 },
      { name: 'Indo-Greek (Gandhara)', lat: 33.0, lng: 71.5, radiusKm: 180 },
      { name: 'Kushan (Purushapura/Mathura)', lat: 31.5, lng: 73.5, radiusKm: 260 },
      { name: 'Satavahana (Pratishthana)', lat: 19.5, lng: 75.5, radiusKm: 210 },
      { name: 'Shaka (Ujjain)', lat: 23.2, lng: 75.8, radiusKm: 160 },
    ],
    uncertainty:
      'This period contained many competing and overlapping kingdoms; spheres show influence zones, not a single state.',
  },
  {
    id: 'gupta',
    name: 'Gupta Empire',
    from: 320,
    to: 550,
    blurb:
      'The classical age of Sanskrit literature, mathematics and temple architecture, centred on Magadha and Malwa.',
    color: '#3FA08A',
    coreAreas: [
      { name: 'Magadha / Pataliputra', lat: 25.6, lng: 85.1, radiusKm: 210 },
      { name: 'Malwa / Ujjain', lat: 23.2, lng: 75.8, radiusKm: 190 },
      { name: 'Gangetic plain (Kannauj)', lat: 27.0, lng: 79.9, radiusKm: 170 },
      { name: 'Bengal (Pundravardhana)', lat: 24.9, lng: 88.5, radiusKm: 150 },
    ],
    uncertainty:
      'Gupta control varied from direct rule to tributary and frontier relationships. Spheres are approximate.',
  },
  {
    id: 'early-medieval',
    name: 'Early Medieval Kingdoms',
    from: 550,
    to: 1206,
    blurb:
      'Chalukyas, Pallavas, Rashtrakutas, Palas, Gurjara-Pratiharas and Cholas — a multipolar age of temple-building and regional states.',
    color: '#9B7BE0',
    coreAreas: [
      { name: 'Chalukya / Rashtrakuta (Badami–Manyakheta)', lat: 16.2, lng: 76.0, radiusKm: 200 },
      { name: 'Pallava (Kanchipuram)', lat: 12.83, lng: 79.7, radiusKm: 130 },
      { name: 'Chola (Thanjavur)', lat: 10.78, lng: 79.13, radiusKm: 170 },
      { name: 'Pala (Bengal / Bihar)', lat: 25.0, lng: 87.5, radiusKm: 200 },
      { name: 'Gurjara-Pratihara (Kannauj)', lat: 27.0, lng: 79.9, radiusKm: 200 },
    ],
    uncertainty:
      'Regional powers overlapped in time and territory; the map shows approximate cores rather than borders.',
  },
  {
    id: 'sultanate',
    name: 'Delhi Sultanate',
    from: 1206,
    to: 1526,
    blurb:
      'Five dynasties rule from Delhi; Indo-Islamic architecture and centralised administration spread across north India, with Deccan campaigns.',
    color: '#5A8A6E',
    coreAreas: [
      { name: 'Delhi', lat: 28.61, lng: 77.21, radiusKm: 190 },
      { name: 'Gangetic plain (Jaunpur / Bihar)', lat: 25.8, lng: 82.5, radiusKm: 200 },
      { name: 'Bengal (Lakhnauti)', lat: 24.9, lng: 88.1, radiusKm: 160 },
      { name: 'Gujarat (Anhilwad Patan)', lat: 23.85, lng: 72.13, radiusKm: 160 },
      { name: 'Deccan (Daulatabad)', lat: 19.94, lng: 75.21, radiusKm: 180 },
    ],
    uncertainty:
      'Sultanate authority fluctuated and was often indirect. The spheres are approximate influence zones.',
  },
  {
    id: 'vijayanagara',
    name: 'Vijayanagara & Deccan Sultanates',
    from: 1336,
    to: 1646,
    blurb:
      'Vijayanagara rules the south from Hampi while the Bahmani and Deccan sultanates control the Deccan; their rivalry ends at Talikota (1565).',
    color: '#E05C42',
    coreAreas: [
      { name: 'Vijayanagara (Hampi)', lat: 15.34, lng: 76.46, radiusKm: 220 },
      { name: 'Bahmani / Deccan sultanates (Gulbarga–Bidar)', lat: 17.3, lng: 77.2, radiusKm: 200 },
      { name: 'Golconda', lat: 17.38, lng: 78.4, radiusKm: 150 },
      { name: 'Tamil country (Madurai / Thanjavur)', lat: 10.0, lng: 78.5, radiusKm: 190 },
    ],
    uncertainty:
      'Vijayanagara and the Deccan sultanates were contemporary rivals; spheres overlap to reflect contested frontiers.',
  },
  {
    id: 'mughal',
    name: 'Mughal Empire',
    from: 1526,
    to: 1757,
    blurb:
      'From Babur to Aurangzeb: Kabul to the Deccan, with the imperial capitals at Agra, Delhi and Fatehpur Sikri.',
    color: '#E0AC4E',
    coreAreas: [
      { name: 'Delhi–Agra imperial core', lat: 27.9, lng: 77.8, radiusKm: 220 },
      { name: 'Lahore / Punjab', lat: 31.5, lng: 74.3, radiusKm: 190 },
      { name: 'Kashmir', lat: 34.08, lng: 74.8, radiusKm: 130 },
      { name: 'Bengal (Dhaka / Murshidabad)', lat: 24.0, lng: 88.5, radiusKm: 190 },
      { name: 'Gujarat / Malwa', lat: 23.5, lng: 74.5, radiusKm: 200 },
      { name: 'Deccan (Aurangabad–Hyderabad)', lat: 19.5, lng: 76.5, radiusKm: 220 },
    ],
    uncertainty:
      'Mughal control ranged from direct administration to jagirdari and tributary arrangements. Spheres are approximate.',
  },
  {
    id: 'maratha',
    name: 'Maratha Confederacy & Regional Powers',
    from: 1674,
    to: 1818,
    blurb:
      'The Marathas dominate the 18th century alongside Mysore, the Nizam, Awadh, Bengal and the Sikhs, while the British expand from Bengal.',
    color: '#C9622E',
    coreAreas: [
      { name: 'Maratha core (Pune / Raigad)', lat: 18.5, lng: 73.9, radiusKm: 200 },
      { name: 'Maratha north (Gwalior / Indore)', lat: 24.5, lng: 77.5, radiusKm: 190 },
      { name: 'Mysore (Srirangapatna)', lat: 12.42, lng: 76.69, radiusKm: 170 },
      { name: 'Nizam (Hyderabad)', lat: 17.38, lng: 78.48, radiusKm: 180 },
      { name: 'Awadh (Lucknow)', lat: 26.85, lng: 80.95, radiusKm: 160 },
      { name: 'Bengal (British Calcutta)', lat: 22.57, lng: 88.36, radiusKm: 170 },
      { name: 'Sikh (Lahore)', lat: 31.55, lng: 74.34, radiusKm: 170 },
    ],
    uncertainty:
      'A patchwork of confederacies and successor states; the spheres intentionally overlap.',
  },
  {
    id: 'colonial',
    name: 'Colonial India',
    from: 1757,
    to: 1947,
    blurb:
      'Company and Crown rule: presidencies at Bengal, Madras and Bombay, the 1857 Revolt and the freedom struggle.',
    color: '#6B7A8C',
    coreAreas: [
      { name: 'Bengal Presidency (Calcutta)', lat: 22.57, lng: 88.36, radiusKm: 230 },
      { name: 'Bombay Presidency', lat: 18.92, lng: 72.83, radiusKm: 210 },
      { name: 'Madras Presidency', lat: 13.08, lng: 80.27, radiusKm: 220 },
      { name: 'Imperial Delhi', lat: 28.61, lng: 77.21, radiusKm: 150 },
    ],
    uncertainty:
      'British India coexisted with hundreds of princely states under paramountcy; this layer shows presidency cores only.',
  },
  {
    id: 'independent',
    name: 'Independent India',
    from: 1947,
    to: 2026,
    blurb:
      'The Republic of India: integration of princely states, the Constitution of 1950, development and global engagement.',
    color: '#2EC4B6',
    coreAreas: [{ name: 'New Delhi (national capital)', lat: 28.61, lng: 77.21, radiusKm: 160 }],
    uncertainty:
      'Shown for context. Modern administrative boundaries are the present-day states layer, not historical borders.',
  },
];
