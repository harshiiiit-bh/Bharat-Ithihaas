// THE HISTORICAL INTELLIGENCE ENGINE
// A universal entity graph: every record from every dataset gets one canonical
// node (by id), explicit edges from entity-links.json, plus derived edges:
//   - ruler → dynasty (by dynasty name match)
//   - battle/operation → war (containment links)
//   - dynasty/monument/document → civilisation themes
//   - personality mentions across records
// All traversal is bidirectional. No duplicate entities: ids are canonical.
import {
  dynasties, battles, operations, rulers, monuments, documents, modern, civilizations, treaties,
} from './registry';
import type { HistoryRecordBase } from '../types/history';
import linksRaw from '../data/historical/entity-links.json';
import deepRaw from '../data/historical/civilisations-deep.json';
import extraRulersRaw from '../data/historical/entity-rulers.json';
import warsRaw from '../data/historical/entity-wars.json';

export type EntityKind =
  | 'dynasty' | 'ruler' | 'conflict' | 'operation' | 'monument'
  | 'document' | 'milestone' | 'comparison' | 'treaty' | 'civilisation';

export interface EntityNode {
  id: string;
  name: string;
  kind: EntityKind;
  dataset: string;
  startYear: number;
  endYear?: number;
  region: string;
  summary: string;
  record: any;
}

export interface EntityEdge {
  from: string;
  to: string;
  type: string;
  /** true if the edge was derived by the engine, false if explicit */
  derived: boolean;
}

const RELATION_LABEL: Record<string, string> = {
  'member-of': 'member of',
  'founder-of': 'founder of',
  'successor-of': 'successor of',
  'commander-in': 'commander in',
  'signatory-of': 'signatory of',
  'patron-of': 'patron of',
  'part-of': 'part of',
  contains: 'contains',
  'linked-to': 'linked to',
  related: 'related to',
  'contemporary-of': 'contemporary of',
  'same-ruler': 'ruled by same ruler',
  'same-dynasty': 'same dynasty',
  'shared-personality': 'shared personality',
  'same-theatre': 'same theatre',
};

export function relationLabel(t: string): string {
  return RELATION_LABEL[t] || t.replace(/-/g, ' ');
}

const KINDS: Array<{ dataset: string; kind: EntityKind; records: any[] }> = [
  { dataset: 'dynasties', kind: 'dynasty', records: dynasties.records },
  { dataset: 'rulers', kind: 'ruler', records: [...rulers.records, ...(extraRulersRaw.records as any[])] },
  { dataset: 'battles', kind: 'conflict', records: battles.records },
  { dataset: 'wars', kind: 'conflict', records: warsRaw.records },
  { dataset: 'operations', kind: 'operation', records: operations.records },
  { dataset: 'monuments', kind: 'monument', records: monuments.records },
  { dataset: 'documents', kind: 'document', records: documents.records },
  { dataset: 'treaties', kind: 'treaty', records: treaties.records },
  { dataset: 'modern', kind: 'milestone', records: modern.records },
  { dataset: 'civilizations', kind: 'comparison', records: civilizations.records },
  { dataset: 'civilisations-deep', kind: 'civilisation', records: deepRaw.records },
];

const norm = (s: unknown) => String(s ?? '').toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();

let _graph: { nodes: Map<string, EntityNode>; edges: EntityEdge[]; adj: Map<string, Set<number>> } | null = null;

export function getGraph() {
  if (_graph) return _graph;
  const nodes = new Map<string, EntityNode>();
  for (const group of KINDS) {
    for (const r of group.records) {
      if (!r.id || nodes.has(r.id)) continue; // canonical id, no duplicates
      nodes.set(r.id, {
        id: r.id,
        name: r.name || r.id,
        kind: group.kind,
        dataset: group.dataset,
        startYear: typeof r.startYear === 'number' ? r.startYear : 0,
        endYear: typeof r.endYear === 'number' ? r.endYear : undefined,
        region: r.region || 'north',
        summary: r.context || '',
        record: r,
      });
    }
  }

  const edges: EntityEdge[] = [];
  const seen = new Set<string>();
  const add = (from: string, to: string, type: string, derived = false) => {
    if (!from || !to || from === to || !nodes.has(from) || !nodes.has(to)) return;
    const key = `${from}|${to}|${type}`;
    if (seen.has(key)) return;
    seen.add(key);
    edges.push({ from, to, type, derived });
  };

  // 1. Explicit links from entity-links.json (bidirectional storage)
  for (const l of (linksRaw as any).links || []) {
    add(l.from, l.to, l.type, false);
    add(l.to, l.from, l.type, false);
  }

  // 2. Ruler → dynasty by name (if the ruler has a `dynasty` string matching a dynasty node name)
  const dynByName = new Map<string, string>();
  for (const n of nodes.values()) {
    if (n.kind === 'dynasty') {
      dynByName.set(norm(n.name), n.id);
      for (const alt of n.record.altNames || []) dynByName.set(norm(alt), n.id);
    }
  }
  for (const n of nodes.values()) {
    if (n.kind === 'ruler' && n.record.dynasty) {
      const d = String(n.record.dynasty);
      // strip parenthetical qualifiers when exact match fails
      const id = dynByName.get(norm(d)) || dynByName.get(norm(d.replace(/\(.*?\)/g, '')));
      if (id) { add(n.id, id, 'member-of', true); add(id, n.id, 'member-of', true); }
    }
  }

  // 3. Ruler name mentions in battle/operation commanders → link commander (same node id space only)
  const rulerByName = new Map<string, string>();
  for (const n of nodes.values()) if (n.kind === 'ruler') rulerByName.set(norm(n.name), n.id);
  for (const n of nodes.values()) {
    if (n.kind !== 'conflict' && n.kind !== 'operation') continue;
    for (const c of n.record.commanders || []) {
      const rid = rulerByName.get(norm(c));
      if (rid) { add(n.id, rid, 'commander-in', true); add(rid, n.id, 'commander-in', true); }
    }
    for (const p of n.record.personalities || []) {
      const rid = rulerByName.get(norm(p));
      if (rid) { add(n.id, rid, 'shared-personality', true); add(rid, n.id, 'shared-personality', true); }
    }
  }

  // 4. Contemporaneity: dynasties overlapping in time within the same region get linked
  const dyns = [...nodes.values()].filter((n) => n.kind === 'dynasty');
  for (let i = 0; i < dyns.length; i++) {
    for (let j = i + 1; j < dyns.length; j++) {
      const a = dyns[i], b = dyns[j];
      const aEnd = a.endYear ?? a.startYear + 50;
      const bEnd = b.endYear ?? b.startYear + 50;
      const overlap = a.startYear <= bEnd && b.startYear <= aEnd;
      if (!overlap) continue;
      // only link if same region or either is pan-regional/major
      if (a.region === b.region || a.name.length < 12 || b.name.length < 12) {
        add(a.id, b.id, 'contemporary-of', true);
        add(b.id, a.id, 'contemporary-of', true);
      }
    }
  }

  // 5. Monuments: builtBy → nearest ruler node by name if exists; document ↔ civilisation themes via shared tags
  for (const n of nodes.values()) {
    if (n.kind !== 'monument') continue;
    const builtBy = norm(n.record.builtBy);
    if (!builtBy) continue;
    for (const r of nodes.values()) {
      if (r.kind !== 'ruler') continue;
      if (builtBy === norm(r.name) || builtBy.includes(norm(r.name))) {
        add(n.id, r.id, 'patron-of', true); add(r.id, n.id, 'patron-of', true);
      }
    }
  }

  // 6. Shared themes: civilisation profiles ↔ dynasties/documents/monuments by tag overlap
  const civs = [...nodes.values()].filter((n) => n.kind === 'civilisation');
  for (const c of civs) {
    const ctags = new Set((c.record.tags || []) as string[]);
    if (!ctags.size) continue;
    for (const n of nodes.values()) {
      if (n.kind === 'civilisation') continue;
      const overlap = (n.record.tags || []).some((t: string) => ctags.has(t));
      if (overlap) { add(c.id, n.id, 'related', true); add(n.id, c.id, 'related', true); }
    }
  }

  // 7. Same theatre: operations sharing a theatre string
  const opsByTheatre = new Map<string, string[]>();
  for (const n of nodes.values()) {
    if (n.kind !== 'operation') continue;
    const th = norm(n.record.theatre);
    if (!th) continue;
    if (!opsByTheatre.has(th)) opsByTheatre.set(th, []);
    opsByTheatre.get(th)!.push(n.id);
  }
  for (const ids of opsByTheatre.values()) {
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        add(ids[i], ids[j], 'same-theatre', true);
        add(ids[j], ids[i], 'same-theatre', true);
      }
    }
  }

  // adjacency index
  const adj = new Map<string, Set<number>>();
  edges.forEach((e, i) => {
    if (!adj.has(e.from)) adj.set(e.from, new Set());
    if (!adj.has(e.to)) adj.set(e.to, new Set());
    adj.get(e.from)!.add(i);
    adj.get(e.to)!.add(i);
  });

  _graph = { nodes, edges, adj };
  return _graph;
}

export function getEntity(id: string): EntityNode | undefined {
  return getGraph().nodes.get(id);
}

export interface Neighbor {
  node: EntityNode;
  type: string;
  direction: 'out' | 'in';
}

/** All direct neighbours of a node, grouped by relationship type. */
export function getNeighbors(id: string): Neighbor[] {
  const { nodes, edges, adj } = getGraph();
  const idxs = adj.get(id);
  if (!idxs) return [];
  const out: Neighbor[] = [];
  for (const i of idxs) {
    const e = edges[i];
    const otherId = e.from === id ? e.to : e.from;
    const other = nodes.get(otherId);
    if (!other) continue;
    out.push({ node: other, type: e.type, direction: e.from === id ? 'out' : 'in' });
  }
  return out;
}

export function getNeighborsByType(id: string): Array<{ type: string; items: Neighbor[] }> {
  const groups = new Map<string, Neighbor[]>();
  for (const n of getNeighbors(id)) {
    if (!groups.has(n.type)) groups.set(n.type, []);
    groups.get(n.type)!.push(n);
  }
  return [...groups.entries()]
    .map(([type, items]) => ({ type, items: items.sort((a, b) => a.node.startYear - b.node.startYear) }))
    .sort((a, b) => b.items.length - a.items.length);
}

/** k-hop expansion for an interactive graph. */
export function expandGraph(seedId: string, depth = 1, limit = 40): { nodes: EntityNode[]; edges: EntityEdge[] } {
  const { nodes, edges, adj } = getGraph();
  const root = nodes.get(seedId);
  if (!root) return { nodes: [], edges: [] };
  const visited = new Map<string, EntityNode>([[root.id, root]]);
  const edgeSet = new Set<number>();
  let frontier = [seedId];
  for (let d = 0; d < depth; d++) {
    const next: string[] = [];
    for (const id of frontier) {
      for (const i of adj.get(id) || []) {
        const e = edges[i];
        const otherId = e.from === id ? e.to : e.from;
        const other = nodes.get(otherId);
        if (!other) continue;
        edgeSet.add(i);
        if (!visited.has(otherId) && visited.size < limit) {
          visited.set(otherId, other);
          next.push(otherId);
        }
      }
    }
    frontier = next;
  }
  const ids = new Set(visited.keys());
  return {
    nodes: [...visited.values()],
    edges: edges.filter((_, i) => edgeSet.has(i)).filter((e) => ids.has(e.from) && ids.has(e.to)),
  };
}

export function graphStats() {
  const { nodes, edges } = getGraph();
  const byKind: Record<string, number> = {};
  for (const n of nodes.values()) byKind[n.kind] = (byKind[n.kind] || 0) + 1;
  const byType: Record<string, number> = {};
  for (const e of edges) byType[e.type] = (byType[e.type] || 0) + 1;
  return { nodes: nodes.size, edges: edges.length, byKind, byType };
}

/** Search entity nodes by name/title/summary. */
export function searchEntities(query: string, limit = 30): EntityNode[] {
  const q = norm(query);
  if (!q) return [];
  const { nodes } = getGraph();
  const scored: Array<{ n: EntityNode; s: number }> = [];
  for (const n of nodes.values()) {
    const name = norm(n.name);
    let s = 0;
    if (name === q) s = 100;
    else if (name.startsWith(q)) s = 70;
    else if (name.includes(q)) s = 45;
    const hay = norm(n.summary);
    if (!s && hay.includes(q)) s = 15;
    if (s) scored.push({ n, s });
  }
  scored.sort((a, b) => b.s - a.s);
  return scored.slice(0, limit).map((x) => x.n);
}

export type { HistoryRecordBase };

/** Find the path between two entities (BFS, up to 5 hops). */
export function findPath(a: string, b: string, maxHops = 5): EntityNode[] | null {
  const { nodes, edges, adj } = getGraph();
  const A = nodes.get(a), B = nodes.get(b);
  if (!A || !B) return null;
  if (a === b) return [A];
  const queue: Array<{ id: string; path: string[] }> = [{ id: a, path: [a] }];
  const seen = new Set<string>([a]);
  while (queue.length) {
    const cur = queue.shift()!;
    if (cur.path.length > maxHops + 1) continue;
    for (const i of adj.get(cur.id) || []) {
      const e = edges[i];
      const other = e.from === cur.id ? e.to : e.from;
      if (seen.has(other)) continue;
      const path = [...cur.path, other];
      if (other === b) return path.map((id) => nodes.get(id)!).filter(Boolean);
      if (path.length <= maxHops + 1) {
        seen.add(other);
        queue.push({ id: other, path });
      }
    }
  }
  return null;
}
