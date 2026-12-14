// Personality & Family Network — switchable family / political / historical
// views; distinguishes biological, matrimonial, political and disputed links.
import { peopleNetwork, resolveSources } from '../../services/registry';
import { getEntity } from '../../services/knowledge-graph';
import { esc, yearLabel, sourceList } from './shared';

const PN = peopleNetwork as any;
const KIND_STYLE: Record<string, { color: string; dash: string; label: string }> = {
  biological: { color: '#5AD0A0', dash: '', label: 'Biological / dynastic' },
  matrimonial: { color: '#D97FA8', dash: '6 4', label: 'Matrimonial alliance' },
  political: { color: '#DFA840', dash: '2 4', label: 'Political alliance' },
  disputed: { color: '#E05C42', dash: '3 3', label: 'Disputed / contested' },
};

export function renderFamilyNetwork(container: HTMLElement) {
  const people = PN.records as any[];
  const relations = PN.relations as any[];
  const families = PN.families as any[];
  let mode: 'family' | 'political' | 'historical' = 'family';
  let focus = people[0]?.id || '';

  container.innerHTML = `
    <p class="studio-note">Dynastic succession, royal kinships, political marriages, alliances, rivalries and mentorships. The network distinguishes biological, matrimonial, political and disputed genealogies — it does not assert certainty where evidence is contested.</p>
    <div class="fn-modes" role="tablist" aria-label="Network views">
      <button class="fn-mode is-active" data-mode="family">Family view</button>
      <button class="fn-mode" data-mode="political">Political view</button>
      <button class="fn-mode" data-mode="historical">Historical view</button>
    </div>
    <div class="fn-grid">
      <div class="fn-list" id="fnList"></div>
      <div class="fn-main" id="fnMain"></div>
    </div>
    <div class="fn-families" id="fnFamilies"></div>`;

  const list = container.querySelector('#fnList') as HTMLElement;
  const main = container.querySelector('#fnMain') as HTMLElement;
  const familiesEl = container.querySelector('#fnFamilies') as HTMLElement;

  function allowedKinds(r: any): boolean {
    if (mode === 'family') return r.kind === 'biological' || r.kind === 'matrimonial';
    if (mode === 'political') return r.kind === 'political' || r.kind === 'matrimonial';
    return true;
  }

  function drawList() {
    const q = '';
    list.innerHTML = `<input class="studio-search" id="fnSearch" type="search" placeholder="Search personalities…" aria-label="Search people" />` +
      people.map((p) => `<button class="fn-person ${p.id === focus ? 'is-active' : ''}" data-id="${esc(p.id)}"><span class="fn-person-name">${esc(p.name)}</span><span class="fn-person-meta">${esc(p.region || '')} · ${esc(yearLabel(p.startYear))}</span></button>`).join('');
    list.querySelectorAll('.fn-person').forEach((b) => b.addEventListener('click', () => { focus = String((b as HTMLElement).dataset.id); drawList(); drawMain(); }));
    (list.querySelector('#fnSearch') as HTMLInputElement).addEventListener('input', (e) => {
      const v = (e.target as HTMLInputElement).value.toLowerCase();
      list.querySelectorAll('.fn-person').forEach((b) => {
        (b as HTMLElement).style.display = (b.textContent || '').toLowerCase().includes(v) ? '' : 'none';
      });
    });
  }

  function drawMain() {
    const person = people.find((p) => p.id === focus);
    if (!person) { main.innerHTML = ''; return; }
    const rels = relations.filter((r) => (r.from === focus || r.to === focus) && allowedKinds(r));
    const kgNode = getEntity(focus);
    const neighbors = rels.map((r) => {
      const otherId = r.from === focus ? r.to : r.from;
      const other = people.find((p) => p.id === otherId);
      const style = KIND_STYLE[r.disputed ? 'disputed' : r.kind] || KIND_STYLE.biological;
      return `<div class="fn-rel" style="border-left-color:${style.color}">
        <div class="fn-rel-top"><span class="fn-rel-kind" style="color:${style.color}">${esc(r.type.replace(/-/g, ' '))}</span>${r.disputed ? '<span class="st-badge st-disputed">disputed</span>' : ''}<span class="fn-rel-dir">${r.from === focus ? '→' : '←'}</span></div>
        <button class="fn-rel-name" data-id="${esc(otherId)}">${esc(other?.name || otherId)}</button>
        ${r.evidence ? `<div class="fn-rel-ev">Evidence: ${esc(r.evidence)}</div>` : ''}
      </div>`;
    }).join('');
    main.innerHTML = `<article class="dossier fn-detail">
      <div class="dossier-head">
        <div class="rec-range">${esc(yearLabel(person.startYear))}${person.endYear && person.endYear !== person.startYear ? '–' + esc(yearLabel(person.endYear)) : ''}</div>
        <h3 class="dossier-title">${esc(person.name)}</h3>
        <div class="dossier-badges"><span class="st-badge st-region">${esc(person.region || '')}</span>${kgNode ? `<span class="st-badge">${esc(kgNode.kind)}</span>` : ''}</div>
      </div>
      <p class="dossier-lede">${esc(person.context || '')}</p>
      <h4 class="learn-sub">Connections in ${mode} view (${rels.length})</h4>
      <div class="fn-rels">${neighbors || '<p class="studio-note">No relations fit this view — switch view mode or choose another personality.</p>'}</div>
      <div class="fn-legend">${Object.entries(KIND_STYLE).map(([k, v]) => `<span class="fn-legend-item"><span class="fn-legend-line" style="border-top:2px ${v.dash ? 'dashed' : 'solid'} ${v.color}"></span>${esc(v.label)}</span>`).join('')}</div>
      <svg id="fnSvg" class="fn-svg" viewBox="0 0 700 340" role="img" aria-label="Personality network graph"></svg>
      ${sourceList(resolveSources(person.sources))}
    </article>`;
    main.querySelectorAll('.fn-rel-name').forEach((b) => b.addEventListener('click', () => { focus = String((b as HTMLElement).dataset.id); drawList(); drawMain(); }));
    drawSvg(main.querySelector('#fnSvg') as unknown as SVGSVGElement, person, rels);
  }

  function drawSvg(svg: SVGSVGElement, person: any, rels: any[]) {
    const NS = 'http://www.w3.org/2000/svg';
    svg.innerHTML = '';
    const cx = 350, cy = 170;
    const nodes = rels.map((r, i) => {
      const otherId = r.from === person.id ? r.to : r.from;
      const other = people.find((p) => p.id === otherId) || { name: otherId };
      const angle = (i / Math.max(1, rels.length)) * Math.PI * 2 - Math.PI / 2;
      return { id: otherId, name: other.name, x: cx + Math.cos(angle) * 230, y: cy + Math.sin(angle) * 115, rel: r };
    });
    for (const n of nodes) {
      const style = KIND_STYLE[n.rel.disputed ? 'disputed' : n.rel.kind] || KIND_STYLE.biological;
      const line = document.createElementNS(NS, 'line');
      line.setAttribute('x1', String(cx)); line.setAttribute('y1', String(cy));
      line.setAttribute('x2', String(n.x)); line.setAttribute('y2', String(n.y));
      line.setAttribute('stroke', style.color);
      line.setAttribute('stroke-width', '1.6');
      if (style.dash) line.setAttribute('stroke-dasharray', style.dash);
      svg.appendChild(line);
    }
    const root = document.createElementNS(NS, 'g');
    const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', String(cx)); c.setAttribute('cy', String(cy)); c.setAttribute('r', '12'); c.setAttribute('fill', '#DFA840'); root.appendChild(c);
    const t = document.createElementNS(NS, 'text'); t.setAttribute('x', String(cx)); t.setAttribute('y', String(cy + 26)); t.setAttribute('text-anchor', 'middle'); t.setAttribute('font-size', '10'); t.setAttribute('fill', '#F5D87A'); t.textContent = person.name.length > 24 ? person.name.slice(0, 22) + '…' : person.name; root.appendChild(t);
    svg.appendChild(root);
    for (const n of nodes) {
      const g = document.createElementNS(NS, 'g'); g.style.cursor = 'pointer';
      const cc = document.createElementNS(NS, 'circle'); cc.setAttribute('cx', String(n.x)); cc.setAttribute('cy', String(n.y)); cc.setAttribute('r', '7'); cc.setAttribute('fill', KIND_STYLE[n.rel.disputed ? 'disputed' : n.rel.kind]?.color || '#aaa');
      const tt = document.createElementNS(NS, 'text'); tt.setAttribute('x', String(n.x)); tt.setAttribute('y', String(n.y - 12)); tt.setAttribute('text-anchor', 'middle'); tt.setAttribute('font-size', '9'); tt.setAttribute('fill', '#C9C0B0'); tt.textContent = n.name.length > 20 ? n.name.slice(0, 18) + '…' : n.name;
      g.appendChild(cc); g.appendChild(tt);
      g.addEventListener('click', () => { focus = n.id; drawList(); drawMain(); });
      svg.appendChild(g);
    }
  }

  function drawFamilies() {
    familiesEl.innerHTML = `<h4 class="learn-sub">Dynastic families & house groupings</h4><div class="card-grid">${families.map((f) => `<article class="rec-card"><h4 class="rec-title">${esc(f.name)}</h4><p class="rec-context">${esc(f.notes || '')}</p><div class="rec-meta"><strong>Members:</strong> ${esc((f.members || []).map((m: string) => people.find((p) => p.id === m)?.name || m).join(', '))}</div></article>`).join('')}</div>`;
  }

  container.querySelectorAll('.fn-mode').forEach((b) => b.addEventListener('click', () => {
    container.querySelectorAll('.fn-mode').forEach((x) => x.classList.remove('is-active'));
    b.classList.add('is-active');
    mode = String((b as HTMLElement).dataset.mode) as any;
    drawMain();
  }));

  drawList(); drawMain(); drawFamilies();
}
