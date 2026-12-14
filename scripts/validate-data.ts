// Automated historical data-validation pipeline.
// Run via `npm run validate:data`. Fails (exit 1) on any hard validation error.
import fs from 'node:fs';
import path from 'node:path';

const DATA_DIR = path.resolve('src/data/historical');

// Known source registry keys, kept in sync with sources.ts
const KNOWN_SOURCES = new Set([
  'asi',
  'asiNalanda',
  'nai',
  'ichr',
  'culture',
  'parliament',
  'constitution',
  'unesco',
  'nationalMuseum',
  'modHistory',
  'indianArmy',
  'indianNavy',
  'indianAirForce',
  'upsc',
  'thapar',
  'sharma',
  'chandra',
  'basham',
  'thaparMaurya',
  'sarkar',
  'bayly',
  'metcalf',
  'majumdar',
  'guha',
  'chandraFreedom',
  'srinivasan',
  'chola',
  'vijayanagara',
  'sikh',
  'maratha',
  'ahom',
  'kashmir',
  'hutchinson',
  'wikiEn',
  'impDocs',
  'indianJournalHistory',
  'epigraphiaIndica',
  'iitkaw',
  'inSA',
  'numismaticSociety',
  'unescoWh',
  'rbi',
  'planningCommission',
  'economicSurvey',
  'census',
  'mee',
  'meaBilateral',
  'un',
  'unescoEdu',
  'ndma',
  'ndrf',
  'pib',
  'icg',
  'bsf',
  'crpf',
  'cisf',
  'itbp',
  'ssb',
  'assamRifles',
  'nsg',
  'archivesNational',
  'britishLibrary',
  'asiReports',
  'harappaCom',
  'romilaThapar',
  'upinderSingh',
  'burtonStein',
  'kulaske',
  'dCoder',
  'jhaChakravarti',
  'althusser',
  'eaton',
  'markovits',
  'roy',
  'goswami',
  'sabyasachiBhattacharya',
  'bRams',
  'ramachandraGuha',
  'mehta',
  'kautilya',
  'sangamTexts',
  'paliCanon',
  'jainaTexts',
  'mughalDocs',
  'marathiSources',
  'rajatarangini',
  'sikhSources',
  'tamilInscriptions',
  'keralaSources',
  'karnatakaSources',
  'andhraSources',
  'odishaLiterature',
  'gujaratSources',
  'rajasthanSources',
  'bengalSources',
  'biharSources',
  'warRoomSources',
  'indianArmyHist',
  'indianNavyHist',
  'indianAirForceHist',
]);

const VALID_REGIONS = new Set(['north', 'south', 'east', 'west', 'central', 'northeast', 'himalaya', 'islands', 'overseas']);
const VALID_STATUS = new Set(['verified', 'documented', 'scholarly-debate', 'traditional', 'approximate', 'disputed']);

interface Issue { file: string; id: string; level: 'error' | 'warn'; message: string }
const issues: Issue[] = [];
const stats: Record<string, { records: number; withSources: number; disputed: number; missingDates: number }> = {};

function loadJson(name: string): { meta: any; records: any[] } {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, name), 'utf8'));
}

const DATASETS = ['dynasties', 'battles', 'operations', 'rulers', 'monuments', 'documents', 'modern', 'civilizations', 'treaties', 'civilisations-deep', 'entity-rulers', 'entity-wars', 'regions', 'military-organizations', 'operations-extra', 'diplomacy', 'economic-history', 'social-history', 'people-network'];

const allIds = new Map<string, string>();

for (const ds of DATASETS) {
  const { records } = loadJson(ds + '.json');
  const file = ds + '.json';
  const s = { records: records.length, withSources: 0, disputed: 0, missingDates: 0 };
  stats[file] = s;

  for (const r of records) {
    // Unique IDs across all datasets
    if (!r.id) {
      issues.push({ file, id: '(missing)', level: 'error', message: 'record has no id' });
      continue;
    }
    if (allIds.has(r.id)) {
      issues.push({ file, id: r.id, level: 'error', message: `duplicate id also in ${allIds.get(r.id)}` });
    } else {
      allIds.set(r.id, file);
    }

    // Dates
    if (typeof r.startYear !== 'number' || Number.isNaN(r.startYear)) {
      issues.push({ file, id: r.id, level: 'error', message: 'missing/invalid startYear' });
      s.missingDates++;
    } else if (r.startYear < -4000000 || r.startYear > 2100) {
      issues.push({ file, id: r.id, level: 'warn', message: `implausible startYear ${r.startYear}` });
    }
    if (typeof r.endYear === 'number') {
      if (r.endYear < r.startYear) {
        issues.push({ file, id: r.id, level: 'error', message: `endYear ${r.endYear} before startYear ${r.startYear}` });
      }
      if (r.endYear > 2100 || r.startYear < -4000000) {
        issues.push({ file, id: r.id, level: 'warn', message: `implausible date range ${r.startYear}–${r.endYear}` });
      }
    }

    // Region
    if (r.region && !VALID_REGIONS.has(r.region)) {
      issues.push({ file, id: r.id, level: 'warn', message: `unknown region "${r.region}"` });
    }

    // Sources
    if (!Array.isArray(r.sources) || r.sources.length === 0) {
      issues.push({ file, id: r.id, level: 'error', message: 'no sources listed' });
    } else {
      s.withSources++;
      for (const src of r.sources) {
        if (typeof src === 'string' && !KNOWN_SOURCES.has(src)) {
          issues.push({ file, id: r.id, level: 'warn', message: `unknown source key "${src}"` });
        }
      }
    }

    // Status
    if (r.status && !VALID_STATUS.has(r.status)) {
      issues.push({ file, id: r.id, level: 'warn', message: `unknown status "${r.status}"` });
    }
    if (r.status === 'disputed' || r.status === 'scholarly-debate') s.disputed++;

    // lastReviewed
    if (!r.lastReviewed || !/^\d{4}-\d{2}-\d{2}$/.test(r.lastReviewed)) {
      issues.push({ file, id: r.id, level: 'warn', message: 'missing/invalid lastReviewed' });
    }

    // Coordinates
    if (r.location) {
      const { lat, lng } = r.location;
      // Broad box that includes the subcontinent and overseas theatres
      if (typeof lat !== 'number' || typeof lng !== 'number' || Number.isNaN(lat) || Number.isNaN(lng)) {
        issues.push({ file, id: r.id, level: 'error', message: 'invalid location coordinates' });
      } else {
        if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
          issues.push({ file, id: r.id, level: 'error', message: `out-of-range coordinates ${lat},${lng}` });
        } else if (r.region !== 'overseas' && (lat < 5 || lat > 40 || lng < 60 || lng > 100)) {
          // For records tagged to a South Asian region, coordinates should fall inside
          // the subcontinent box. Overseas theatres are exempt.
          issues.push({ file, id: r.id, level: 'warn', message: `coordinates outside South Asia box for region "${r.region}" (${lat},${lng})` });
        }
      }
    }
    if (ds === 'battles' && !r.location) {
      issues.push({ file, id: r.id, level: 'error', message: 'battle record missing location' });
    }
    if (ds === 'monuments' && !r.location) {
      issues.push({ file, id: r.id, level: 'error', message: 'monument record missing location' });
    }

    // URLs
    if (r.sources && Array.isArray(r.sources)) {
      for (const src of r.sources) {
        if (typeof src === 'object' && src.url && !/^https?:\/\//.test(src.url)) {
          issues.push({ file, id: r.id, level: 'error', message: `invalid URL ${src.url}` });
        }
      }
    }
    if (r.accessUrl && !/^https?:\/\//.test(r.accessUrl)) {
      issues.push({ file, id: r.id, level: 'error', message: `invalid accessUrl ${r.accessUrl}` });
    }
  }
}

// Broken cross-references: `related` / `personalities` need not resolve, but
// `related` entries that look like record ids should.
for (const ds of DATASETS) {
  const { records } = loadJson(ds + '.json');
  for (const r of records) {
    if (Array.isArray(r.related)) {
      for (const rel of r.related) {
        if (/^[a-z]+-[a-z0-9-]+$/.test(rel) && !allIds.has(rel)) {
          issues.push({ file: ds + '.json', id: r.id, level: 'warn', message: `related id "${rel}" not found` });
        }
      }
    }
  }
}

const errors = issues.filter((i) => i.level === 'error');
const warns = issues.filter((i) => i.level === 'warn');

console.log('\n═══ BHARAT ITIHAS — DATA VALIDATION ═══\n');
let total = 0;
for (const [file, s] of Object.entries(stats)) {
  total += s.records;
  console.log(
    `${file.padEnd(22)} records=${String(s.records).padStart(3)}  sourced=${String(s.withSources).padStart(3)}  disputed=${String(s.disputed).padStart(2)}  missingDates=${s.missingDates}`
  );
}
console.log(`\nTOTAL RECORDS: ${total}`);
console.log(`ERRORS: ${errors.length}   WARNINGS: ${warns.length}\n`);
for (const i of errors) console.log(`  ✖ [${i.file}] ${i.id}: ${i.message}`);
for (const i of warns.slice(0, 25)) console.log(`  ⚠ [${i.file}] ${i.id}: ${i.message}`);
if (warns.length > 25) console.log(`  … and ${warns.length - 25} more warnings`);
if (errors.length > 0) {
  console.error('\nData validation FAILED.');
  process.exit(1);
}
console.log('\nData validation passed.');


// --- Entity-link validation: every link must resolve to a known record id ---
try {
  const linksFile = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'entity-links.json'), 'utf8'));
  const linkIds = new Set<string>();
  for (const ds of DATASETS) {
    for (const r of loadJson(ds + '.json').records) if (r.id) linkIds.add(r.id);
  }
  let broken = 0;
  for (const l of linksFile.links || []) {
    for (const k of ['from', 'to']) {
      if (!linkIds.has(l[k])) {
        issues.push({ file: 'entity-links.json', id: l[k], level: 'error', message: `link target ${k}="${l[k]}" does not exist` });
        broken++;
      }
    }
  }
  stats['entity-links.json'] = { records: (linksFile.links || []).length, withSources: 0, disputed: 0, missingDates: 0 };
  console.log(`${'entity-links.json'.padEnd(22)} edges=${(linksFile.links || []).length}  broken=${broken}`);
} catch (e) {
  console.error('entity-links validation failed', e);
}


// --- Region keyEvents cross-reference validation ---
try {
  const regions = loadJson('regions.json').records;
  const allIds = new Set<string>();
  for (const ds of DATASETS) for (const r of loadJson(ds + '.json').records) if (r.id) allIds.add(r.id);
  let brokenEvents = 0;
  for (const r of regions) {
    for (const ev of r.keyEvents || []) {
      if (!allIds.has(ev)) {
        issues.push({ file: 'regions.json', id: r.id, level: 'warn', message: `keyEvent "${ev}" not found in any dataset` });
        brokenEvents++;
      }
    }
  }
  console.log(`${'regions.json'.padEnd(22)} regions=${regions.length}  unresolvedKeyEvents=${brokenEvents}`);
} catch (e) {
  console.error('region validation failed', e);
}
