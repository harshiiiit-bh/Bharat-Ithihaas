// HISTORICAL INTELLIGENCE ENGINE (UI)
// Searchable universal entities, interactive expansion of the knowledge graph,
// relation filters, path-finding between any two entities.
import {
  getGraph, getEntity, getNeighborsByType, expandGraph, searchEntities, graphStats,
  findPath, relationLabel, type EntityNode,
} from '../../services/knowledge-graph';
import { resolveSources, peopleNetwork } from '../../services/registry';
import { esc, yearLabel, statusBadge, sourceList } from './shared';

const KIND_LABEL: Record<string, string> = {
  dynasty: 'Dynasty', ruler: 'Ruler', conflict: 'Conflict', operation: 'Operation',
  monument: 'Monument', document: 'Document', milestone: 'Milestone', comparison: 'Comparison',
  treaty: 'Treaty', civilisation: 'Civilisation', person: 'Personality', diplomacy: 'Diplomacy',
  institution: 'Institution', economy: 'Economic history', society: 'Social history', region: 'Region',
};
const KIND_COLOR: Record<string, string> = {
  dynasty: '#DFA840', ruler: '#9B7BE0', conflict: '#E05C42', operation: '#2EC4B6',
  monument: '#5AA9E6', document: '#D9C27A', milestone: '#8BC34A', comparison: '#C982E0',
  treaty: '#E0A040', civilisation: '#5AD0A0', person: '#D97FA8', diplomacy: '#B79CF0',
  institution: '#7FB8D9', economy: '#E0C060', society: '#A8D98A', region: '#7FD9C0',
};

export function renderIntelligence(container: HTMLElement) {
  const stats = graphStats();
  container.innerHTML = `
    <p class="studio-note">A universal entity graph: every record has one canonical ID, linked across dynasties, rulers, conflicts, operations, monuments, documents, treaties, civilisations and regions. Click a node to expand its connections, or search for any entity.</p>
    <div class="ie-stats">
      <div class="q-card"><span class="num">${stats.nodes}</span>entities</div>
      <div class="q-card"><span class="num">${stats.edges}</span>relationships</div>
      <div class="q-card"><span class="num">${Object.keys(stats.byType).length}</span>relationship types</div>
      <div class="q-card"><span class="num">${stats.byKind.dynasty || 0}</span>dynasties</div>
      <div class="q-card"><span class="num">${(stats.byKind.conflict || 0)}</span>conflicts</div>
    </div>
    <div class="studio-toolbar">
      <input class="studio-search" id="ieSearch" type="search" placeholder="Search any entity: Akbar, Chola, Taj Mahal, Kargil…" aria-label="Search knowledge graph" autocomplete="off" />
      <button class="mini-btn" id="ieRandom">Open a random entity</button>
    </div>
    <div class="ie-hub">
      <h4 class="learn-sub">Explore the ecosystem from a single personality outward</h4>
      <p class="studio-note small">Pick a historical figure. The engine traces every curated connection — dynasty, family, battles, monuments, documents, diplomacy, regions and operations — across the whole archive.</p>
      <div class="ie-chips" id="iePeople"></div>
    </div>
    <div class="ie-path">
      <h4 class="learn-sub">Find a connection between two entities</h4>
      <div class="studio-toolbar">
        <input class="studio-search" id="iePathA" type="search" placeholder="From entity (e.g. Akbar)" aria-label="Path start" autocomplete="off" />
        <input class="studio-search" id="iePathB" type="search" placeholder="To entity (e.g. Taj Mahal)" aria-label="Path end" autocomplete="off" />
        <button class="mini-btn" id="iePathGo">Find path</button>
      </div>
      <div id="iePathOut"></div>
    </div>
    <div id="ieSearchResults"></div>
    <div id="ieDetail"></div>`;

  const input = container.querySelector('#ieSearch') as HTMLInputElement;
  const results = container.querySelector('#ieSearchResults') as HTMLElement;
  const detail = container.querySelector('#ieDetail') as HTMLElement;

  function showSearch() {
    const q = input.value.trim();
    if (!q) { results.innerHTML = ''; return; }
    const hits = searchEntities(q, 12);
    results.innerHTML = hits.length
      ? `<div class="ie-hits">${hits.map((h) => `<button class="ie-hit" data-id="${esc(h.id)}"><span class="ie-hit-kind" style="color:${KIND_COLOR[h.kind] || '#aaa'}">${esc(KIND_LABEL[h.kind] || h.kind)}</span><span class="ie-hit-name">${esc(h.name)}</span><span class="ie-hit-year">${esc(yearLabel(h.startYear))}</span></button>`).join('')}</div>`
      : `<p class="studio-note">No entity matched “${esc(q)}”. The graph contains only curated records — nothing is fabricated.</p>`;
    results.querySelectorAll('.ie-hit').forEach((b) => b.addEventListener('click', () => openEntity(String((b as HTMLElement).dataset.id))));
  }

  function openEntity(id: string, pre?: any) {
    const node = getEntity(id);
    if (!node) return;
    results.innerHTML = '';
    const rec = node.record;
    const groups = getNeighborsByType(id);
    const srcs = sourceList(resolveSources(rec.sources));
    const expanded = pre || expandGraph(id, 1, 36);
    const eco = expanded && expanded.nodes.length > 20;

    detail.innerHTML = `
      <article class="dossier ie-detail">
        <div class="dossier-head">
          <div class="rec-range">${esc(yearLabel(node.startYear))}${node.endYear && node.endYear !== node.startYear ? ' – ' + esc(yearLabel(node.endYear)) : ''}</div>
          <h3 class="dossier-title">${esc(node.name)}</h3>
          <div class="dossier-badges">
            <span class="st-badge" style="border-color:${KIND_COLOR[node.kind] || '#aaa'};color:${KIND_COLOR[node.kind] || '#aaa'}">${esc(KIND_LABEL[node.kind] || node.kind)}</span>
            ${statusBadge(rec.status)}
            <span class="st-badge st-region">${esc(node.region)}</span>
          </div>
        </div>
        <p class="dossier-lede">${esc(node.summary)}</p>
        ${rec.administration ? `<div class="dossier-block"><h5>Administration</h5><p>${esc(rec.administration)}</p></div>` : ''}
        ${rec.objectives?.length ? `<div class="dossier-block"><h5>Objectives</h5><ul>${rec.objectives.map((o: string) => `<li>${esc(o)}</li>`).join('')}</ul></div>` : ''}
        ${rec.outcome ? `<div class="dossier-block"><h5>Outcome</h5><p>${esc(typeof rec.outcome === 'string' ? rec.outcome : rec.outcome.summary || '')}</p></div>` : ''}
        ${rec.debates?.length ? `<div class="uncertainty-note"><strong>Scholarly debates:</strong> ${esc(rec.debates.join(' '))}</div>` : ''}
        ${srcs}

        <h4 class="learn-sub">Connections (${groups.reduce((a, g) => a + g.items.length, 0)})</h4>
        <div class="ie-groups">
          ${groups.map((g) => `<div class="ie-group">
            <div class="ie-group-head"><span class="ie-rel">${esc(relationLabel(g.type))}</span><span class="ie-count">${g.items.length}</span></div>
            <div class="ie-chips">${g.items.slice(0, 14).map((n) => `<button class="ie-chip" data-id="${esc(n.node.id)}" style="border-color:${KIND_COLOR[n.node.kind] || '#555'}55"><span class="ie-chip-kind">${esc(KIND_LABEL[n.node.kind] || n.node.kind)}</span>${esc(n.node.name)}</button>`).join('')}</div>
          </div>`).join('')}
        </div>
        <div class="ie-graph-wrap">
          <div class="ie-graph-head"><h5>Interactive graph — ${eco ? '2-hop ecosystem' : '1-hop expansion'}</h5><span class="studio-note small">${expanded.nodes.length} nodes · ${expanded.edges.length} edges</span></div>
          <svg id="ieSvg" class="ie-svg" viewBox="0 0 880 420" role="img" aria-label="Entity relationship graph"></svg>
        </div>
        <button class="studio-back" id="ieBack">← Search again</button>
      </article>`;

    detail.querySelectorAll('.ie-chip').forEach((c) => c.addEventListener('click', () => openEntity(String((c as HTMLElement).dataset.id))));
    (detail.querySelector('#ieBack') as HTMLElement).addEventListener('click', () => { detail.innerHTML = ''; input.focus(); });

    drawGraph(detail.querySelector('#ieSvg') as unknown as SVGSVGElement, expanded, id, openEntity);
    detail.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function drawGraph(svg: SVGSVGElement, data: { nodes: EntityNode[]; edges: any[] }, rootId: string, onNode: (id: string) => void) {
    const NS = 'http://www.w3.org/2000/svg';
    const root = data.nodes.find((n) => n.id === rootId);
    if (!root) return;
    const cx = 440, cy = 210;
    const others = data.nodes.filter((n) => n.id !== rootId);
    const pos = new Map<string, { x: number; y: number }>();
    pos.set(rootId, { x: cx, y: cy });
    others.forEach((n, i) => {
      const ring = n.kind === 'ruler' || n.kind === 'dynasty' ? 120 : 175;
      const angle = (i / Math.max(1, others.length)) * Math.PI * 2 - Math.PI / 2;
      pos.set(n.id, { x: cx + Math.cos(angle) * ring * 1.6, y: cy + Math.sin(angle) * ring * 0.85 });
    });
    svg.innerHTML = '';
    for (const e of data.edges) {
      const a = pos.get(e.from), b = pos.get(e.to);
      if (!a || !b) continue;
      const line = document.createElementNS(NS, 'line');
      line.setAttribute('x1', String(a.x)); line.setAttribute('y1', String(a.y));
      line.setAttribute('x2', String(b.x)); line.setAttribute('y2', String(b.y));
      line.setAttribute('stroke', 'rgba(223,168,64,0.22)');
      line.setAttribute('stroke-width', '1');
      svg.appendChild(line);
    }
    for (const n of data.nodes) {
      const p = pos.get(n.id);
      if (!p) continue;
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('transform', `translate(${p.x},${p.y})`);
      g.style.cursor = 'pointer';
      const isRoot = n.id === rootId;
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('r', isRoot ? '13' : '7');
      c.setAttribute('fill', KIND_COLOR[n.kind] || '#aaa');
      c.setAttribute('stroke', isRoot ? '#fff' : '#0b0d12');
      c.setAttribute('stroke-width', isRoot ? '2' : '1.2');
      const t = document.createElementNS(NS, 'text');
      t.setAttribute('text-anchor', 'middle');
      t.setAttribute('y', isRoot ? '28' : '18');
      t.setAttribute('font-size', isRoot ? '11' : '8.5');
      t.setAttribute('fill', isRoot ? '#F5D87A' : '#ADA597');
      t.textContent = n.name.length > 22 ? n.name.slice(0, 20) + '…' : n.name;
      g.appendChild(c); g.appendChild(t);
      g.addEventListener('click', () => onNode(n.id));
      const title = document.createElementNS(NS, 'title');
      title.textContent = `${n.name} — ${KIND_LABEL[n.kind] || n.kind}`;
      g.appendChild(title);
      svg.appendChild(g);
    }
  }

  input.addEventListener('input', showSearch);
  (container.querySelector('#ieRandom') as HTMLElement).addEventListener('click', () => {
    const { nodes } = getGraph();
    const all = [...nodes.values()].filter((n) => n.kind === 'dynasty' || n.kind === 'ruler');
    openEntity(all[Math.floor(Math.random() * all.length)].id);
  });

  // Path-finding: shortest connection between two entities in the graph
  (container.querySelector('#iePathGo') as HTMLElement).addEventListener('click', () => {
    const a = (container.querySelector('#iePathA') as HTMLInputElement).value.trim();
    const b = (container.querySelector('#iePathB') as HTMLInputElement).value.trim();
    const out = container.querySelector('#iePathOut') as HTMLElement;
    if (!a || !b) { out.innerHTML = '<p class="studio-note">Enter both entities.</p>'; return; }
    const ha = searchEntities(a, 1)[0], hb = searchEntities(b, 1)[0];
    if (!ha || !hb) { out.innerHTML = '<p class="studio-note">One or both entities were not found in the graph. No path is invented.</p>'; return; }
    const path = findPath(ha.id, hb.id);
    if (!path || !path.length) { out.innerHTML = `<p class="studio-note">No connection found between ${esc(ha.name)} and ${esc(hb.name)} within the curated graph.</p>`; return; }
    out.innerHTML = `<div class="ie-path-result"><div class="ie-path-ends">${esc(ha.name)} → ${esc(hb.name)} <span class="studio-count">${path.length - 1} step${path.length === 2 ? '' : 's'}</span></div><div class="ie-chips">${path.map((n) => `<button class="ie-chip" data-id="${esc(n.id)}" style="border-color:${KIND_COLOR[n.kind] || '#555'}55"><span class="ie-chip-kind">${esc(KIND_LABEL[n.kind] || n.kind)}</span>${esc(n.name)}</button>`).join('<span class="ie-arrow">→</span>')}</div></div>`;
    out.querySelectorAll('.ie-chip').forEach((c) => c.addEventListener('click', () => openEntity(String((c as HTMLElement).dataset.id))));
  });

  // Personality-outward hub: every person/ruler in the archive
  const peopleEl = container.querySelector('#iePeople') as HTMLElement;
  const ppl = [
    ...((peopleNetwork as any).records || []).map((p: any) => ({ id: p.id, name: p.name })),
    ...((getGraph().nodes ? [...getGraph().nodes.values()].filter((n) => n.kind === 'ruler').map((n) => ({ id: n.id, name: n.name })) : [])),
  ];
  const seenP = new Set<string>();
  const uniqPpl: Array<{ id: string; name: string }> = [];
  for (const p of ppl) { if (!seenP.has(p.id) && getEntity(p.id)) { seenP.add(p.id); uniqPpl.push(p); } }
  peopleEl.innerHTML = uniqPpl.slice(0, 25).map((p) => `<button class="ie-chip" data-person="${esc(p.id)}">${esc(p.name)}</button>`).join('');
  peopleEl.querySelectorAll('.ie-chip').forEach((c) => c.addEventListener('click', () => {
    const id = String((c as HTMLElement).dataset.person);
    const node = getEntity(id);
    if (!node) return;
    // Expand 2 hops to surface the full ecosystem around the personality.
    const eco = expandGraph(id, 2, 80);
    openEntity(id, eco);
  }));

  // Quick-launch chips for popular entities
  results.innerHTML = `<div class="uni-quick">${['ruler-akbar', 'dyn-maurya', 'dyn-chola', 'battle-panipat-3', 'mon-taj-mahal', 'war-kargil-1999', 'dyn-mughal', 'ruler-shivaji']
    .map((id) => { const n = getEntity(id); return n ? `<button class="uni-chip" data-id="${esc(id)}">${esc(n.name)}</button>` : ''; }).join('')}</div>`;
  results.querySelectorAll('.uni-chip').forEach((c) => c.addEventListener('click', () => openEntity(String((c as HTMLElement).dataset.id))));
}
