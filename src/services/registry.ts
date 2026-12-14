// Unified local historical registry — loads all curated datasets and exposes
// typed lookup, search and relationship traversal. This is the FIRST source
// used by the new discovery engine; Wikipedia is supplementary enrichment only.
import type {
  BattleRecord,
  DynastyRecord,
  RulerRecord,
  MonumentRecord,
  DocumentRecord,
  HistoryRecordBase,
  SourceRef,
} from '../types/history';
import { SOURCE_REGISTRY } from '../data/historical/sources';

import dynastiesRaw from '../data/historical/dynasties.json';
import battlesRaw from '../data/historical/battles.json';
import operationsRaw from '../data/historical/operations.json';
import rulersRaw from '../data/historical/rulers.json';
import monumentsRaw from '../data/historical/monuments.json';
import documentsRaw from '../data/historical/documents.json';
import modernRaw from '../data/historical/modern.json';
import civilizationsRaw from '../data/historical/civilizations.json';
import treatiesRaw from '../data/historical/treaties.json';
import civilisationsDeepRaw from '../data/historical/civilisations-deep.json';
import regionsRaw from '../data/historical/regions.json';
import milOrgsRaw from '../data/historical/military-organizations.json';
import opsExtraRaw from '../data/historical/operations-extra.json';
import diplomacyRaw from '../data/historical/diplomacy.json';
import econRaw from '../data/historical/economic-history.json';
import socialRaw from '../data/historical/social-history.json';
import peopleRaw from '../data/historical/people-network.json';

export interface Dataset<T = HistoryRecordBase> {
  meta: { id: string; title: string; description: string; version: string; lastReviewed: string };
  records: T[];
}

export const dynasties = dynastiesRaw as unknown as Dataset<DynastyRecord>;
export const battles = battlesRaw as unknown as Dataset<BattleRecord>;
export const operations = operationsRaw as unknown as Dataset<any>;
export const rulers = rulersRaw as unknown as Dataset<RulerRecord>;
export const monuments = monumentsRaw as unknown as Dataset<MonumentRecord>;
export const documents = documentsRaw as unknown as Dataset<DocumentRecord>;
export const modern = modernRaw as unknown as Dataset<any>;
export const civilizations = civilizationsRaw as unknown as Dataset<any>;
export const treaties = treatiesRaw as unknown as Dataset<any>;
export const civilisationsDeep = civilisationsDeepRaw as unknown as Dataset<any>;
export const regions = regionsRaw as unknown as Dataset<any>;
export const militaryOrganizations = milOrgsRaw as unknown as Dataset<any>;
export const operationsExtra = opsExtraRaw as unknown as Dataset<any>;
export const diplomacy = diplomacyRaw as unknown as Dataset<any>;
export const economicHistory = econRaw as unknown as Dataset<any>;
export const socialHistory = socialRaw as unknown as Dataset<any>;
export const peopleNetwork = peopleRaw as unknown as { meta: any; records: any[]; relations: any[]; families: any[] };

export interface UnifiedRecord extends HistoryRecordBase {
  /** Which dataset this record came from */
  dataset: string;
  /** Extra, dataset-specific payload */
  extra: Record<string, unknown>;
}

const DATASETS: Array<{ key: string; title: string; records: any[] }> = [
  { key: 'dynasties', title: 'Dynasty', records: dynasties.records },
  { key: 'battles', title: 'Conflict', records: battles.records },
  { key: 'operations', title: 'Operation', records: operations.records },
  { key: 'rulers', title: 'Ruler', records: rulers.records },
  { key: 'monuments', title: 'Monument', records: monuments.records },
  { key: 'documents', title: 'Document', records: documents.records },
  { key: 'modern', title: 'Milestone', records: modern.records },
  { key: 'treaties', title: 'Treaty', records: treaties.records },
  { key: 'civilisations-deep', title: 'Civilisation', records: civilisationsDeep.records },
  { key: 'regions', title: 'Region', records: regions.records },
  { key: 'military-organizations', title: 'Military organisation', records: militaryOrganizations.records },
  { key: 'operations-extra', title: 'Operation', records: operationsExtra.records },
  { key: 'diplomacy', title: 'Diplomatic record', records: diplomacy.records },
  { key: 'economic-history', title: 'Economic history', records: economicHistory.records },
  { key: 'social-history', title: 'Social history', records: socialHistory.records },
  { key: 'people-network', title: 'Person', records: peopleNetwork.records },
];

let _index: UnifiedRecord[] | null = null;

export function getAllRecords(): UnifiedRecord[] {
  if (_index) return _index;
  const out: UnifiedRecord[] = [];
  for (const ds of DATASETS) {
    for (const r of ds.records) {
      out.push({ ...(r as HistoryRecordBase), dataset: ds.key, extra: r });
    }
  }
  _index = out;
  return out;
}

export function getRecordById(id: string): UnifiedRecord | undefined {
  return getAllRecords().find((r) => r.id === id);
}

export function getDataset(key: string): Dataset<any> | undefined {
  const map: Record<string, Dataset<any>> = {
    dynasties,
    battles,
    operations,
    rulers,
    monuments,
    documents,
    modern,
    civilizations,
    treaties,
    civilisationsDeep,
    regions,
    militaryOrganizations,
    operationsExtra,
    diplomacy,
    economicHistory,
    socialHistory,
    peopleNetwork,
  };
  return map[key];
}

/**
 * Resolve a record's source keys to full SourceRef objects. Records store an
 * array of string keys (e.g. ["asi", "thapar"]) or SourceRef-like objects.
 */
export function resolveSources(raw: unknown): SourceRef[] {
  if (!Array.isArray(raw)) return [];
  const out: SourceRef[] = [];
  for (const item of raw) {
    if (typeof item === 'string') {
      const reg = (SOURCE_REGISTRY as Record<string, { citation: string; url?: string; kind: string }>)[item];
      if (reg) out.push({ citation: reg.citation, url: reg.url, kind: reg.kind as SourceRef['kind'] });
      else out.push({ citation: item, kind: 'other' });
    } else if (item && typeof item === 'object') {
      out.push(item as SourceRef);
    }
  }
  return out;
}

// --- Search over the local registry ---------------------------------------

function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface SearchHit {
  record: UnifiedRecord;
  score: number;
  matchedOn: string;
}

const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'that', 'this', 'was', 'were', 'are', 'not', 'but',
  'his', 'her', 'its', 'into', 'over', 'about', 'after', 'before', 'between', 'history',
  'indian', 'india', 'of', 'in', 'on', 'at', 'to', 'by', 'as', 'is', 'an', 'a', 'it',
]);

export function searchRegistry(query: string, limit = 20): SearchHit[] {
  const q = normalize(query);
  if (!q) return [];
  // Drop very short and generic stop-words so vague queries don't match everything.
  const rawTokens = q.split(' ').filter((t) => t.length > 2 && !STOPWORDS.has(t));
  const qTokens = rawTokens.length ? rawTokens : q.split(' ').filter((t) => t.length > 1);
  const hits: SearchHit[] = [];

  for (const rec of getAllRecords()) {
    const name = normalize(rec.name);
    const alts = (rec.altNames || []).map(normalize);
    let score = 0;
    let matchedOn = '';
    if (name === q) { score = 1000; matchedOn = 'exact name'; }
    else if (name.startsWith(q)) { score = 600; matchedOn = 'name prefix'; }
    else if (name.includes(q)) { score = 400; matchedOn = 'name'; }
    for (const a of alts) {
      if (a === q) { score = Math.max(score, 950); matchedOn = 'alternative name'; }
      else if (a.includes(q)) { score = Math.max(score, 350); matchedOn = 'alternative name'; }
    }
    // Token overlap
    const hay = normalize(rec.name + ' ' + (rec.altNames || []).join(' ') + ' ' + (rec.context || '') + ' ' + (rec.tags || []).join(' '));
    let overlap = 0;
    for (const t of qTokens) if (hay.includes(t)) overlap++;
    if (overlap) score += (overlap / qTokens.length) * 150;
    // Context-only matches must cover every meaningful token, so a query with
    // words that appear nowhere in the archive yields no fabricated hits.
    if (!matchedOn && overlap < qTokens.length) score = 0;
    if (score > 0) hits.push({ record: rec, score, matchedOn: matchedOn || 'context match' });
  }
  hits.sort((a, b) => b.score - a.score);
  return hits.slice(0, limit);
}

// --- Relationship traversal ------------------------------------------------

export interface RelationEdge {
  from: string;
  to: string;
  type: string;
}

export function getRelatedRecords(rec: UnifiedRecord): UnifiedRecord[] {
  const out: UnifiedRecord[] = [];
  const seen = new Set<string>([rec.id]);
  const push = (r: UnifiedRecord | undefined) => {
    if (r && !seen.has(r.id)) { seen.add(r.id); out.push(r); }
  };
  // Explicit related ids
  for (const rel of rec.related || []) {
    const r = getRecordById(rel) || getAllRecords().find((x) => normalize(x.name) === normalize(rel));
    push(r);
  }
  // Shared personalities (rulers/battles/dynasties)
  const persons = new Set((rec.personalities || []).map(normalize));
  if (persons.size) {
    for (const other of getAllRecords()) {
      if (other.id === rec.id) continue;
      const shared = (other.personalities || []).some((p) => persons.has(normalize(p)));
      if (shared) push(other);
      if (out.length > 24) break;
    }
  }
  // Shared tags (only for same dataset cluster)
  const tags = new Set(rec.tags || []);
  if (tags.size && out.length < 12) {
    for (const other of getAllRecords()) {
      if (other.dataset !== rec.dataset) continue;
      if (other.id === rec.id) continue;
      if ((other.tags || []).some((t) => tags.has(t))) push(other);
      if (out.length > 20) break;
    }
  }
  return out.slice(0, 12);
}

export function registryStats() {
  const ds = [
    { key: 'dynasties', title: 'Dynasties', count: dynasties.records.length },
    { key: 'battles', title: 'Battles & conflicts', count: battles.records.length },
    { key: 'operations', title: 'Military operations', count: operations.records.length },
    { key: 'rulers', title: 'Ruler profiles', count: rulers.records.length },
    { key: 'monuments', title: 'Monuments & sites', count: monuments.records.length },
    { key: 'documents', title: 'Documents', count: documents.records.length },
    { key: 'modern', title: 'Modern milestones', count: modern.records.length },
    { key: 'civilizations', title: 'Civilisation comparisons', count: civilizations.records.length },
    { key: 'treaties', title: 'Treaties & agreements', count: treaties.records.length },
    { key: 'civilisations-deep', title: 'Civilisation profiles', count: civilisationsDeep.records.length },
    { key: 'regions', title: 'Regional history tracks', count: regions.records.length },
    { key: 'military-organizations', title: 'Military & security institutions', count: militaryOrganizations.records.length },
    { key: 'operations-extra', title: 'Additional operations', count: operationsExtra.records.length },
    { key: 'diplomacy', title: 'Diplomatic records', count: diplomacy.records.length },
    { key: 'economic-history', title: 'Economic history topics', count: economicHistory.records.length },
    { key: 'social-history', title: 'Social history topics', count: socialHistory.records.length },
    { key: 'people-network', title: 'Historical people', count: peopleNetwork.records.length },
  ];
  return { datasets: ds, total: ds.reduce((a, d) => a + d.count, 0) };
}
