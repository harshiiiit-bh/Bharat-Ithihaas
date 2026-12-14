// The Bharat Systems studio: a single tabbed surface that hosts the new
// knowledge systems (dynasties, rulers, conflicts, operations, monuments,
// documents, comparative civilisations, relations, timeline studio, search,
// alternate history lab, learning lab and data-quality dashboard).
import { esc } from './shared';
import {
  renderDynasties, renderRulers, renderConflicts, renderOperations, renderMonuments,
  renderDocuments, renderCivilizations, renderRelations, renderTreaties,
} from './views';
import { renderTimelineStudio } from './timelineStudio';
import { renderSearch } from './search';
import { renderAltHistory } from './altHistory';
import { renderLearning } from './learning';
import { renderQuality } from './quality';
import { renderIntelligence } from './intelligence';
import { renderCivilisationsDeep, renderRegions, renderMilitaryHeritage, renderOperationsArchive, renderDiplomacy, renderEconomicSocial } from './researchViews';
import { renderCartographyLab } from './cartography';
import { renderAnalytics } from './analytics';
import { renderCoverage } from './coverage';
import { renderFamilyNetwork } from './familyNetwork';
import { renderAssistant } from './assistant';
import { renderResearchDesk } from './researchDesk';
import { renderChronosphere } from './chronosphere';

interface Tab { id: string; label: string; render: (el: HTMLElement) => void; }

const TABS: Tab[] = [
  { id: 'dynasties', label: 'Dynasties', render: renderDynasties },
  { id: 'rulers', label: 'Rulers', render: renderRulers },
  { id: 'conflicts', label: 'Conflicts', render: renderConflicts },
  { id: 'operations', label: 'Operations', render: renderOperations },
  { id: 'monuments', label: 'Monuments', render: renderMonuments },
  { id: 'documents', label: 'Documents', render: renderDocuments },
  { id: 'treaties', label: 'Treaties', render: renderTreaties },
  { id: 'civilizations', label: 'Civilisations', render: renderCivilizations },
  { id: 'relations', label: 'Relations', render: renderRelations },
  { id: 'timeline', label: 'Timeline studio', render: renderTimelineStudio },
  { id: 'search', label: 'Search', render: renderSearch },
  { id: 'alt', label: 'What-if lab', render: renderAltHistory },
  { id: 'learn', label: 'Learning lab', render: renderLearning },
  { id: 'intelligence', label: 'Intelligence graph', render: renderIntelligence },
  { id: 'civdeep', label: 'Civilisation deep-dive', render: renderCivilisationsDeep },
  { id: 'regions', label: 'Regional history', render: renderRegions },
  { id: 'diplomacy', label: 'Diplomatic history', render: renderDiplomacy },
  { id: 'econ-soc', label: 'Economic & social', render: renderEconomicSocial },
  { id: 'military', label: 'Military heritage', render: renderMilitaryHeritage },
  { id: 'ops2', label: 'Operations 2.0', render: renderOperationsArchive },
  { id: 'family', label: 'Family & political network', render: renderFamilyNetwork },
  { id: 'cartography', label: 'Cartography Lab', render: renderCartographyLab },
  { id: 'analytics', label: 'Analytics studio', render: renderAnalytics },
  { id: 'assistant', label: 'Research assistant', render: renderAssistant },
  { id: 'coverage', label: 'Research coverage', render: renderCoverage },
  { id: 'quality', label: 'Data quality', render: renderQuality },
  { id: 'desk', label: 'Research Desk', render: renderResearchDesk },
  { id: 'chronosphere', label: '3D Chronosphere', render: renderChronosphere },
];

let mounted = false;

export function initStudio(): void {
  if (mounted) return;
  const anchor = document.getElementById('exploreMore-sec') || document.getElementById('empire-chart-sec');
  if (!anchor) return;

  const section = document.createElement('section');
  section.className = 'section reveal';
  section.id = 'studio-sec';
  section.innerHTML = `
    <div class="section-head">
      <div class="ey">Archives</div>
      <h2>The Bharat Studio</h2>
      <p class="studio-lede">A structured, sourced research workspace: dynasties, rulers, conflicts, military operations, monuments, documents, comparative civilisations, relations, timeline, search, what-if lab, learning lab and live data-quality checks.</p>
    </div>
    <div class="studio-tabs" role="tablist" aria-label="Studio sections">
      ${TABS.map(
        (t, i) => `<button class="studio-tab ${i === 0 ? 'is-active' : ''}" role="tab" aria-selected="${i === 0}" data-tab="${t.id}">${esc(t.label)}</button>`
      ).join('')}
    </div>
    <div id="studioBody" class="studio-body" role="tabpanel"></div>`;
  anchor.parentNode?.insertBefore(section, anchor);

  const body = section.querySelector('#studioBody') as HTMLElement;
  const tabBtns = section.querySelectorAll('.studio-tab');

  function activate(id: string) {
    const tab = TABS.find((t) => t.id === id);
    if (!tab) return;
    tabBtns.forEach((b) => {
      const on = (b as HTMLElement).dataset.tab === id;
      (b as HTMLElement).classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
      (b as HTMLElement).setAttribute('tabindex', on ? '0' : '-1');
    });
    body.innerHTML = '<div class="studio-loading">Loading…</div>';
    // render in next microtask so the loading state is visible on slow devices
    requestAnimationFrame(() => {
      body.innerHTML = '';
      try {
        tab.render(body);
      } catch (err) {
        console.error('[studio] render failed', err);
        body.innerHTML = '<p class="studio-note">This section could not be loaded. Please try again.</p>';
      }
      // reflect tab in URL hash for deep-linking
      try {
        const hash = `#studio-${id}`;
        if (location.hash !== hash) history.replaceState(null, '', hash);
      } catch {}
    });
  }

  // Roving tabindex: one tab is in the tab order; arrow keys move between tabs.
  tabBtns.forEach((b, idx) => {
    (b as HTMLElement).setAttribute('tabindex', idx === 0 ? '0' : '-1');
    b.addEventListener('click', () => activate(String((b as HTMLElement).dataset.tab)));
    b.addEventListener('keydown', (e) => {
      const key = (e as KeyboardEvent).key;
      if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(key)) return;
      e.preventDefault();
      let next = idx;
      if (key === 'ArrowRight') next = (idx + 1) % tabBtns.length;
      else if (key === 'ArrowLeft') next = (idx - 1 + tabBtns.length) % tabBtns.length;
      else if (key === 'Home') next = 0;
      else next = tabBtns.length - 1;
      const el = tabBtns[next] as HTMLElement;
      tabBtns.forEach((t) => (t as HTMLElement).setAttribute('tabindex', '-1'));
      el.setAttribute('tabindex', '0');
      el.focus();
      activate(String(el.dataset.tab));
    });
  });

  // deep-link support: #studio-<tab>
  const initial = (location.hash.match(/^#studio-(.+)$/) || [])[1];
  activate(initial && TABS.some((t) => t.id === initial) ? initial : TABS[0].id);

  // nav link
  const nav = document.querySelector('.nav-links');
  if (nav && !nav.querySelector('a[href="#studio-sec"]')) {
    const a = document.createElement('a');
    a.href = '#studio-sec';
    a.textContent = 'Studio';
    nav.appendChild(a);
  }
  mounted = true;
}
