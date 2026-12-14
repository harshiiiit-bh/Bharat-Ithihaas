// HISTORICAL RESEARCH ASSISTANT
// Answers questions ONLY from the platform's curated, sourced records.
// Every answer lists the records it drew on, their source citations and a
// certainty classification: established evidence / scholarly interpretation /
// uncertain or disputed / (for what-if) explicitly hypothetical.
// It never invents sources and never fills gaps silently.
import {
  dynasties, battles, operations, rulers, monuments, documents, modern,
  treaties, civilisationsDeep, regions, militaryOrganizations, operationsExtra,
  diplomacy, economicHistory, socialHistory, peopleNetwork, resolveSources,
} from './registry';
import { getNeighbors, getEntity, relationLabel } from './knowledge-graph';
import warsRaw from '../data/historical/entity-wars.json';

export type Certainty = 'established' | 'interpretation' | 'uncertain' | 'hypothetical' | 'not-found';

export interface AnswerBlock {
  label: string;
  items: string[];
}

export interface AssistantAnswer {
  question: string;
  matchedIntent: string;
  certainty: Certainty;
  lede: string;
  blocks: AnswerBlock[];
  records: Array<{ id: string; name: string; dataset: string; startYear: number; sources: string[] }>;
  note?: string;
}

const allRecords = () => [
  ...dynasties.records.map((r: any) => ({ ...r, _ds: 'dynasties' })),
  ...battles.records.map((r: any) => ({ ...r, _ds: 'battles' })),
  ...operations.records.map((r: any) => ({ ...r, _ds: 'operations' })),
  ...operationsExtra.records.map((r: any) => ({ ...r, _ds: 'operations-extra' })),
  ...(warsRaw as any).records.map((r: any) => ({ ...r, _ds: 'wars' })),
  ...rulers.records.map((r: any) => ({ ...r, _ds: 'rulers' })),
  ...monuments.records.map((r: any) => ({ ...r, _ds: 'monuments' })),
  ...documents.records.map((r: any) => ({ ...r, _ds: 'documents' })),
  ...modern.records.map((r: any) => ({ ...r, _ds: 'modern' })),
  ...treaties.records.map((r: any) => ({ ...r, _ds: 'treaties' })),
  ...civilisationsDeep.records.map((r: any) => ({ ...r, _ds: 'civilisations-deep' })),
  ...regions.records.map((r: any) => ({ ...r, _ds: 'regions' })),
  ...militaryOrganizations.records.map((r: any) => ({ ...r, _ds: 'military-organizations' })),
  ...diplomacy.records.map((r: any) => ({ ...r, _ds: 'diplomacy' })),
  ...economicHistory.records.map((r: any) => ({ ...r, _ds: 'economic-history' })),
  ...socialHistory.records.map((r: any) => ({ ...r, _ds: 'social-history' })),
  ...peopleNetwork.records.map((r: any) => ({ ...r, _ds: 'people-network' })),
];

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();

function yearLabel(y: number) {
  return y < 0 ? `${Math.abs(y)} BCE` : `${y} CE`;
}

function recRef(r: any) {
  return {
    id: r.id,
    name: r.name,
    dataset: r._ds || 'registry',
    startYear: typeof r.startYear === 'number' ? r.startYear : 0,
    sources: resolveSources(r.sources).map((s) => s.citation),
  };
}

/** Locate the best-matching entity (by exact/partial name) for a query fragment. */
function findEntity(fragment: string): any | null {
  const f = norm(fragment);
  if (!f || f.length < 3) return null;
  let best: any = null;
  let bestScore = 0;
  for (const r of allRecords()) {
    const n = norm(String(r.name || ''));
    if (!n) continue;
    let score = 0;
    if (n === f) score = 100;
    else if (n.startsWith(f)) score = 70;
    else if (f.startsWith(n)) score = 65;
    else if (n.includes(f)) score = 45;
    else if (f.includes(n) && n.length >= 4) score = 35;
    if (score > bestScore) { bestScore = score; best = r; }
  }
  return bestScore >= 35 ? best : null;
}

/** Extract a year/century/period from the question. */
function extractTimeRange(q: string): { from: number; to: number; label: string } | null {
  const normQ = norm(q);
  const century = normQ.match(/(\d{1,2})(?:st|nd|rd|th)\s+century\s*(bce|bc|ce|ad)?/);
  if (century) {
    const n = parseInt(century[1], 10);
    const bc = /bce|bc/.test(century[2] || '');
    if (bc) {
      const to = -((n - 1) * 100);
      return { from: to - 100, to, label: `${n}th century BCE` };
    }
    const from = (n - 1) * 100;
    return { from, to: from + 100, label: `${n}th century CE` };
  }
  const yearRange = normQ.match(/between\s+(\d{3,4})\s+and\s+(\d{3,4})/);
  if (yearRange) {
    const a = parseInt(yearRange[1], 10), b = parseInt(yearRange[2], 10);
    return { from: Math.min(a, b), to: Math.max(a, b), label: `${a}–${b} CE` };
  }
  const year = normQ.match(/\b(1[0-9]{3}|20[0-2][0-9]|[1-9][0-9]{2})\b/);
  if (year) {
    const y = parseInt(year[1], 10);
    return { from: y - 5, to: y + 5, label: `around ${y} CE` };
  }
  return null;
}

const REGION_NAMES: Record<string, string> = {
  kashmir: 'north', punjab: 'north', rajasthan: 'west', gujarat: 'west', maharashtra: 'west',
  bengal: 'east', bihar: 'east', odisha: 'east', assam: 'northeast', 'tamil nadu': 'south',
  kerala: 'south', karnataka: 'south', andhra: 'south', telangana: 'south', goa: 'west',
  delhi: 'north', malwa: 'central', deccan: 'south', 'northeast': 'northeast', 'south india': 'south',
  'north india': 'north', 'east india': 'east', 'west india': 'west',
};

function findRegion(q: string): { key: string; region: string } | null {
  const normQ = norm(q);
  for (const [name, region] of Object.entries(REGION_NAMES)) {
    if (normQ.includes(name)) return { key: name, region };
  }
  return null;
}


/** Find the entity whose name best matches a substring of the full query. */
function findEntityInQuery(q: string): any | null {
  const nq = norm(q);
  let best: any = null;
  let bestLen = 0;
  for (const r of allRecords()) {
    const n = norm(String(r.name || ''));
    if (n.length < 3) continue;
    const variants = [n];
    if (n.endsWith('s')) variants.push(n.slice(0, -1));
    else variants.push(n + 's');
    for (const suf of ['n', 'an', 's', 'ns', 'as', 'i']) variants.push(n + suf);
    if (n.endsWith('a')) variants.push(n.slice(0, -1));
    if (n.endsWith('n') && n.length > 5) variants.push(n.slice(0, -1));
    // also consider dropping trailing descriptors ("empire", "dynasty", "war", "kingdom")
    const stripped = n.replace(/\b(empire|dynasty|kingdom|kingdoms|war|wars|battle|rebellion|of|the)\b/g, ' ').replace(/\s+/g, ' ').trim();
    if (stripped && stripped !== n && stripped.length >= 4) {
      variants.push(stripped);
      variants.push(stripped + 's');
    }
    for (const v of variants) {
      // require a word-boundary match for short variants to avoid "kingdom" matching "kingdoms"
      const re = new RegExp('(^|\\b)' + v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(\\b|$)', 'i');
      if (v.length >= 4 && re.test(nq) && v.length > bestLen) {
        bestLen = v.length;
        best = r;
      }
    }
  }
  return best;
}

function recordsForEntity(entity: any, relationTypes?: string[]): any[] {
  // 1. Direct knowledge-graph neighbours (by canonical id)
  const out: any[] = [];
  const seen = new Set<string>();
  const byId = new Map(allRecords().map((r) => [r.id, r]));
  const node = getEntity(entity.id);
  if (node) {
    const neigh = getNeighbors(entity.id);
    for (const n of neigh) {
      if (relationTypes && !relationTypes.includes(n.type)) continue;
      const rec = byId.get(n.node.id);
      if (rec && !seen.has(rec.id)) { seen.add(rec.id); out.push({ ...rec, _relation: relationLabel(n.type) }); }
    }
  }
  return out;
}

function includeRecords(records: any[], note?: string): AssistantAnswer['records'] {
  return records.slice(0, 14).map(recRef);
}

export function answerQuestion(question: string): AssistantAnswer {
  const q = question.trim();
  const nq = norm(q);
  if (!q) {
    return { question: q, matchedIntent: 'empty', certainty: 'not-found', lede: 'Please enter a historical question.', blocks: [], records: [] };
  }

  // ── Intent 1: "what kingdoms / dynasties existed alongside X?" ──────────
  if (/\b(alongside|contemporary with|contemporaries of|existing with|existed at the same time|contemporary kingdoms)\b/.test(nq)) {
    const entity = findEntityInQuery(q) || findEntity(nq);
    if (entity) {
      const startY = entity.startYear;
      const endY = typeof entity.endYear === 'number' ? entity.endYear : startY + 50;
      const contemporaries = (dynasties.records as any[])
        .filter((d) => d.id !== entity.id && d.startYear <= endY && (d.endYear ?? d.startYear + 50) >= startY)
        .sort((a, b) => a.startYear - b.startYear);
      const disputed = contemporaries.filter((c) => c.status === 'disputed' || c.status === 'scholarly-debate' || c.approximate).length;
      return {
        question: q,
        matchedIntent: 'contemporary-powers',
        certainty: disputed ? 'interpretation' : 'established',
        lede: `Dynasties and kingdoms whose conventional date ranges overlap with ${entity.name} (${yearLabel(startY)}–${yearLabel(endY)}). Overlap in date does not imply direct contact or conflict.`,
        blocks: [
          { label: 'Contemporary dynasties and states', items: contemporaries.map((c) => `${c.name} (${yearLabel(c.startYear)}–${yearLabel(c.endYear)}) — ${c.region}`) },
        ],
        records: includeRecords([entity, ...contemporaries]),
        note: 'Dates are conventional scholarship values; overlapping ranges may reflect approximate or contested chronologies.',
      };
    }
  }

  // ── Intent 2: "which battles occurred during the reign of X?" ─────────
  if (/\b(battles?|wars?|conflicts?|campaigns?)\b/.test(nq) && /\b(reign|rule|ruled|during|under)\b/.test(nq)) {
    const entity = findEntityInQuery(q) || findEntity(nq);
    if (entity) {
      const s = entity.reignStart ?? entity.startYear;
      const e = entity.reignEnd ?? entity.endYear ?? s + 20;
      const relBattles = (battles.records as any[]).filter((b) => b.startYear >= s && b.startYear <= e);
      const related = recordsForEntity(entity, ['commander-in', 'linked-to']).filter((r) => r._ds === 'battles' || r._ds === 'wars');
      const merged = [...related, ...relBattles].filter((v, i, a) => a.findIndex((x) => x.id === v.id) === i);
      return {
        question: q,
        matchedIntent: 'conflicts-during-reign',
        certainty: merged.some((b) => b.status === 'disputed' || b.interpretations?.length) ? 'interpretation' : 'established',
        lede: `Conflicts dated within the reign of ${entity.name} (${yearLabel(s)}–${yearLabel(e)}), plus battles explicitly linked to ${entity.name} in the knowledge graph.`,
        blocks: [
          { label: 'Conflicts dated to the reign', items: relBattles.map((b) => `${b.name} (${yearLabel(b.startYear)}, ${b.kind}) — ${b.location?.name || b.region}`) },
          { label: 'Conflicts linked to this ruler in the records', items: related.map((b) => `${b.name} (${yearLabel(b.startYear)}) — ${b._relation}`) },
        ].filter((b) => b.items.length),
        records: includeRecords(merged),
      };
    }
  }

  // ── Intent 3: "which diplomatic developments preceded X?" ─────────────
  if (/\b(diplomat\w*|treat(y|ies)|agreement\w*|negotiat\w*|summit\w*|alliance\w*)\b/.test(nq) && /\b(preced\w*|before|prior|led to|context|background|prelude)\b/.test(nq)) {
    const entity = findEntityInQuery(q) || findEntity(nq);
    if (entity) {
      const year = entity.startYear;
      const pre = (diplomacy.records as any[])
        .concat(treaties.records as any[])
        .filter((d) => d.startYear <= year && d.startYear >= year - 400)
        .sort((a, b) => a.startYear - b.startYear);
      const linked = recordsForEntity(entity, ['signatory-of', 'linked-to', 'part-of']).filter((r) => r._ds === 'diplomacy' || r._ds === 'treaties');
      return {
        question: q,
        matchedIntent: 'diplomatic-prelude',
        certainty: 'interpretation',
        lede: `Diplomatic records dated before ${entity.name} (${yearLabel(year)}) — these provide historical context, not a claim of direct causation.`,
        blocks: [
          { label: 'Linked diplomatic records', items: linked.map((d) => `${d.name} (${yearLabel(d.startYear)})`) },
          { label: 'Earlier treaties and diplomatic records (context window)', items: pre.slice(-10).map((d) => `${d.name} (${yearLabel(d.startYear)})`) },
        ].filter((b) => b.items.length),
        records: includeRecords([entity, ...linked, ...pre.slice(-8)]),
        note: 'Correlation of dates is not proof of causation; each diplomatic record carries its own interpretation field.',
      };
    }
  }

  // ── Intent 4: "what happened in <region> during <century/period>?" ────
  if (/\b(happened|events?|dynasties|kingdoms|rulers|history)\b/.test(nq)) {
    const region = findRegion(nq);
    const range = extractTimeRange(nq);
    if (region && range) {
      const inRegion = allRecords().filter((r) => r.region === region.region && typeof r.startYear === 'number' && r.startYear <= range.to && (r.endYear ?? r.startYear) >= range.from);
      const regionalTrack = (regions.records as any[]).find((r) => norm(r.name).includes(norm(region.key)) || norm(r.context).includes(norm(region.key)));
      return {
        question: q,
        matchedIntent: 'region-period',
        certainty: inRegion.some((r) => r.status === 'disputed' || r.status === 'scholarly-debate') ? 'interpretation' : 'established',
        lede: `Records associated with the ${region.key} region overlapping ${range.label}.`,
        blocks: [
          { label: 'Records in this region and period', items: inRegion.slice(0, 12).map((r) => `${r.name} (${yearLabel(r.startYear)}, ${r._ds})`) },
          { label: 'Regional history track', items: regionalTrack ? [regionalTrack.name + ' — ' + regionalTrack.keyPolities.join('; ')] : [] },
        ].filter((b) => b.items.length),
        records: includeRecords(inRegion.slice(0, 14)),
        note: 'Region labels here are broad modern regional groupings used for retrieval; see the Regional History project for historically specific geographies.',
      };
    }
  }

  // ── Intent 5: "how did <thing> evolve / change over time?" ────────────
  const THEMES: Array<{ qre: RegExp; recRe: RegExp; label: string }> = [
    { qre: /maritime|naval|sea|ocean|navy|sail/, recRe: /maritime|naval|navy|sea|ocean|port|trade|srivijaya|sail|ship/i, label: 'maritime and naval' },
    { qre: /trade|commerce|merchant|market/, recRe: /trade|commerce|merchant|guild|port|market|export|import/i, label: 'trade and commerce' },
    { qre: /administrat|governance|revenue|taxation|bureaucra/, recRe: /administrat|governance|revenue|tax|mansab|bureau|diwani|farman|land settlement/i, label: 'administration and governance' },
    { qre: /educat|learning|university|literature|literacy/, recRe: /educat|learn|universit|literat|text|school|monastic|manuscript/i, label: 'education and learning' },
    { qre: /agri|farm|crop|irrigat/, recRe: /agri|farm|crop|irrigat|land|harvest|canal|well/i, label: 'agriculture and irrigation' },
    { qre: /relig|temple|philosoph|buddh|jain/, recRe: /relig|temple|philosoph|buddh|jain|ritual|monast/i, label: 'religion and philosophy' },
    { qre: /art|architect|sculpture|painting|monument/, recRe: /art|architect|sculpture|painting|stupa|temple|monument/i, label: 'art and architecture' },
    { qre: /science|math|astronom|medicine|technolog/, recRe: /science|math|astronom|medicine|technolog|metallurg|iron|steel/i, label: 'science and technology' },
  ];
  const theme = THEMES.find((t) => t.qre.test(nq));

  if (/\b(evolv\w*|change\w*|develop\w*|history of|over time|progression|how did)\b/.test(nq)) {
    const topic = findEntityInQuery(q) || findEntity(nq);
    if (topic) {
      const connected = recordsForEntity(topic);
      const connectedIds = new Set(connected.map((r: any) => r.id));
      const t0 = topic.startYear, t1 = typeof topic.endYear === 'number' ? topic.endYear : t0 + 100;
      const topicKey = norm(String(topic.name).split('(')[0]).split(' ')[0];
      const inScope = (r: any) => typeof r.startYear === 'number' && r.startYear <= t1 + 120 && (r.endYear ?? r.startYear) >= t0 - 120;
      let pool = connected.filter(inScope);
      if (theme) {
        const themedSameScope = allRecords().filter((r) => {
          if (connectedIds.has(r.id) || r.id === topic.id) return false;
          if (!theme.recRe.test(String(r.name || '') + ' ' + String(r.context || ''))) return false;
          return inScope(r) && (r.region === topic.region || topic.region === 'north' || r.region === 'north');
        });
        pool = [...pool, ...themedSameScope.slice(0, 6)];
      }
      // records that name the topic directly
      const named = allRecords().filter((r) => r.id !== topic.id && norm(String(r.name) + ' ' + String(r.context)).includes(topicKey) && !pool.some((x) => x.id === r.id));
      pool = [topic, ...pool, ...named.slice(0, 5)].filter((v, i, a) => a.findIndex((x) => x.id === v.id) === i);
      if (theme) {
        const topicWords = new Set(norm(String(topic.name) + ' ' + String(topic.altNames || '')).split(' ').filter((w) => w.length > 3));
        const score = (r: any) => {
          let sc = 0;
          if (r.id === topic.id) sc += 4;
          if (connectedIds.has(r.id)) sc += 2;
          if (theme.recRe.test(String(r.name || '') + ' ' + String(r.context || ''))) sc += 2;
          const hay = norm(String(r.name || '') + ' ' + String(r.context || ''));
          for (const w of topicWords) if (hay.includes(w)) sc += 3;
          if (r.region === topic.region) sc += 1;
          return sc;
        };
        pool = [...pool].sort((a, b) => score(b) - score(a) || a.startYear - b.startYear).slice(0, 10);
      }
      const sorted = [...pool].sort((a, b) => a.startYear - b.startYear);
      return {
        question: q,
        matchedIntent: 'development-over-time',
        certainty: (topic as any).status === 'scholarly-debate' || (topic as any).status === 'disputed' ? 'interpretation' : 'established',
        lede: `A chronological view of records linked to ${topic.name} in the knowledge graph${theme ? `, with ${theme.label} records from the same broad scope` : ''}.`,
        blocks: [
          { label: 'Chronological sequence', items: sorted.map((r) => `${yearLabel(r.startYear)} — ${r.name} (${r._ds})`).slice(0, 16) },
          { label: 'What each record says', items: pool.filter((r) => r.id === topic.id || connectedIds.has(r.id) || named.some((n) => n.id === r.id)).slice(0, 10).filter((r) => r.context).map((r) => `${r.name}: ${String(r.context).slice(0, 220)}`) },
          { label: 'What the record says', items: [String(topic.context || '')] },
        ].filter((b) => b.items.length),
        records: includeRecords(sorted.slice(0, 16)),
        note: 'Records are ordered by their conventional dates; links indicate curated association, not proven causation.',
      };
    }
    // No entity: answer only if a recognised theme is present
    if (theme) {
      const themed = allRecords().filter((r) => theme.recRe.test(String(r.name || '') + ' ' + String(r.context || '')))
        .sort((a, b) => a.startYear - b.startYear);
      return {
        question: q,
        matchedIntent: 'theme-overview',
        certainty: 'interpretation',
        lede: `Curated records on ${theme.label}, ordered chronologically. This is a thematic retrieval, not a complete history of the subject.`,
        blocks: [
          { label: 'Theme records (chronological)', items: themed.slice(0, 16).map((r) => `${yearLabel(r.startYear)} — ${r.name} (${r._ds}): ${String(r.context || '').slice(0, 130)}`) },
        ],
        records: includeRecords(themed.slice(0, 16)),
        note: 'Thematic matching is based on record text; records carry their own dates and debates.',
      };
    }
  }

  // ── Intent 6: "how did the administrative system change over time?" ───
  if (/\b(administrat|administration|governance|revenue|taxation|bureaucracy)\b/.test(nq)) {
    const adminRecords = [
      ...(dynasties.records as any[]).filter((d) => d.administration),
      ...(economicHistory.records as any[]).filter((e) => /revenue|administrat|govern|tax/i.test(e.name + ' ' + e.context)),
      ...(rulers.records as any[]).filter((r) => r.administration),
      ...(civilisationsDeep.records as any[]).filter((c) => c.id === 'civ-governance'),
    ].sort((a, b) => a.startYear - b.startYear);
    return {
      question: q,
      matchedIntent: 'administration-evolution',
      certainty: 'interpretation',
      lede: 'Administrative institutions across periods, drawn from records that describe governance, revenue or administration.',
      blocks: [
        { label: 'Administrative developments (chronological)', items: adminRecords.slice(0, 14).map((r) => `${r.name} (${yearLabel(r.startYear)}): ${String(r.administration || r.context).slice(0, 150)}`) },
      ],
      records: includeRecords(adminRecords.slice(0, 14)),
      note: 'Institutional descriptions in sources are often normative or idealised (e.g. the Arthashastra); compare with inscriptional evidence.',
    };
  }

  // ── Intent 7: "what if" questions are directed to the What-if lab ─────
  if (/\bwhat if\b/.test(nq)) {
    return {
      question: q,
      matchedIntent: 'hypothetical',
      certainty: 'hypothetical',
      lede: 'This is a counterfactual question. The platform treats it as hypothetical and does not present such scenarios as historical fact. See the What-if Lab for clearly labelled counterfactual explorations.',
      blocks: [],
      records: [],
      note: 'The Research Assistant answers only from documented records; hypothetical scenarios are labelled as such.',
    };
  }

  // ── Intent 8: direct entity lookup — "tell me about X" / "who was X" ──
  const subject = findEntity(nq.replace(/^(who|what|tell me about|explain|describe|what was|what were|what is)\s+/i, '').trim()) || findEntity(nq);
  if (subject) {
    const related = recordsForEntity(subject);
    const sources = resolveSources(subject.sources).map((s) => s.citation);
    const isDebated = subject.status === 'scholarly-debate' || subject.status === 'disputed' || (subject.debates && subject.debates.length);
    return {
      question: q,
      matchedIntent: 'entity-summary',
      certainty: isDebated ? 'interpretation' : 'established',
      lede: String(subject.context || `${subject.name} is recorded in the curated archive.`),
      blocks: [
        { label: 'Record', items: [`${subject.name} (${yearLabel(subject.startYear)}${subject.endYear && subject.endYear !== subject.startYear ? '–' + yearLabel(subject.endYear) : ''}) — ${subject._ds}`] },
        { label: 'Key details', items: [
          subject.administration ? `Administration: ${subject.administration}` : '',
          subject.objectives ? `Objectives: ${(subject.objectives || []).join('; ')}` : '',
          subject.outcome ? `Outcome: ${typeof subject.outcome === 'string' ? subject.outcome : subject.outcome.summary || ''}` : '',
          subject.background ? `Background: ${subject.background}` : '',
          subject.parties ? `Parties: ${(subject.parties || []).join(', ')}` : '',
          subject.debates?.length ? `Scholarly debates: ${subject.debates.join(' ')}` : '',
          subject.interpretation ? `Interpretation: ${subject.interpretation}` : '',
        ].filter(Boolean) },
        { label: 'Connected records (knowledge graph)', items: related.slice(0, 10).map((r) => `${r.name} — ${r._relation}`) },
        { label: 'Sources cited by this record', items: sources },
      ].filter((b) => b.items.length),
      records: includeRecords([subject, ...related]),
      note: isDebated ? 'This record includes scholarly debate or uncertain elements; see the debates field.' : undefined,
    };
  }

  // ── Fallback: no verified record ──────────────────────────────────────
  return {
    question: q,
    matchedIntent: 'no-match',
    certainty: 'not-found',
    lede: 'No verified record in the curated archive matches this question. The Research Assistant will not invent an answer or a source.',
    blocks: [
      { label: 'Suggestions', items: [
        'Try naming a specific ruler, dynasty, battle, treaty, region or period.',
        'Example: "What kingdoms existed alongside the Mauryas?"',
        'Example: "Which battles occurred during the reign of Akbar?"',
        'Example: "What happened in Tamil Nadu in the 11th century?"',
        'Example: "How did administration change over time?"',
      ] },
    ],
    records: [],
  };
}
