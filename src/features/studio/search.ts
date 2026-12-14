// Unified search: the curated local registry is searched FIRST (instant, offline,
// sourced), then Wikipedia is offered as optional supplementary enrichment with
// a clear provenance label. Includes debounce, cancellation and caching.
import { searchRegistry, resolveSources, getAllRecords } from '../../services/registry';
import { esc, yearLabel, statusBadge } from './shared';

interface WikiSuggestion {
  title: string;
  snippet: string;
  url: string;
}

const cache = new Map<string, WikiSuggestion[]>();

async function fetchWikiSuggestions(query: string, signal: AbortSignal): Promise<WikiSuggestion[]> {
  const key = query.trim().toLowerCase();
  if (cache.has(key)) return cache.get(key)!;
  const url = `https://en.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(query)}&limit=5&namespace=0&format=json&origin=*`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error('Wikipedia request failed');
  const data = (await res.json()) as [string, string[], string[], string[]];
  const out: WikiSuggestion[] = (data[1] || []).map((title, i) => ({
    title,
    snippet: (data[2] && data[2][i]) || '',
    url: (data[3] && data[3][i]) || `https://en.wikipedia.org/wiki/${encodeURIComponent(title)}`,
  }));
  cache.set(key, out);
  return out;
}

export function renderSearch(container: HTMLElement) {
  container.innerHTML = `
    <p class="studio-note">Search the curated <strong>local archive first</strong> — offline, sourced and instantly ranked. Wikipedia results appear as optional supplementary discovery only, clearly labelled as external and never treated as authoritative.</p>
    <div class="studio-toolbar">
      <input class="studio-search studio-search-lg" id="uniSearch" type="search" placeholder="Search dynasties, battles, rulers, monuments, documents…" aria-label="Search the historical archive" autocomplete="off" />
      <label class="studio-toggle"><input type="checkbox" id="uniWiki"> Include Wikipedia enrichment</label>
    </div>
    <div id="uniStatus" class="studio-count" aria-live="polite"></div>
    <div id="uniLocal" class="uni-local"></div>
    <div id="uniWikiWrap" class="uni-wiki" hidden>
      <div class="uni-wiki-head"><span class="uni-wiki-tag">External · Wikipedia</span> <span class="studio-note small">Supplementary discovery only — verify against the sources in the local archive.</span></div>
      <div id="uniWikiList"></div>
    </div>`;

  const input = container.querySelector('#uniSearch') as HTMLInputElement;
  const wikiCb = container.querySelector('#uniWiki') as HTMLInputElement;
  const status = container.querySelector('#uniStatus') as HTMLElement;
  const localEl = container.querySelector('#uniLocal') as HTMLElement;
  const wikiWrap = container.querySelector('#uniWikiWrap') as HTMLElement;
  const wikiList = container.querySelector('#uniWikiList') as HTMLElement;

  let debounceTimer: number | undefined;
  let controller: AbortController | null = null;
  let lastQuery = '';

  function renderLocal(query: string) {
    if (!query.trim()) {
      localEl.innerHTML = `
        <div class="uni-empty">
          <h4>Browse the curated archive</h4>
          <p>${getAllRecords().length} sourced records across dynasties, conflicts, operations, rulers, monuments, documents and milestones.</p>
          <div class="uni-quick">${['Maurya', 'Chola', '1540', 'Kargil', 'Taj Mahal', 'Constitution', 'Ashoka'].map((q) => `<button class="uni-chip" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>
        </div>`;
      localEl.querySelectorAll('.uni-chip').forEach((b) => b.addEventListener('click', () => {
        input.value = String((b as HTMLElement).dataset.q);
        input.dispatchEvent(new Event('input'));
      }));
      return;
    }
    const hits = searchRegistry(query, 30);
    status.textContent = hits.length ? `${hits.length} local record${hits.length === 1 ? '' : 's'} matched “${query}”` : `No local records matched “${query}” — try Wikipedia enrichment or a different term.`;
    localEl.innerHTML = hits.length
      ? `<div class="uni-results">${hits
          .map((h) => {
            const r: any = h.record.extra;
            const srcs = resolveSources(r.sources).slice(0, 2).map((s) => esc(s.citation)).join(', ');
            return `<article class="uni-result">
              <div class="uni-result-top"><span class="uni-kind">${esc(h.record.dataset)}</span><span class="uni-year">${esc(yearLabel(r.startYear))}</span>${statusBadge(r.status)}<span class="uni-score">${esc(h.matchedOn)}</span></div>
              <h4 class="rec-title">${esc(h.record.name)}</h4>
              <p class="rec-context">${esc(r.context || '')}</p>
              ${srcs ? `<div class="src-line"><span class="src-label">Sources</span>${srcs}</div>` : ''}
            </article>`;
          })
          .join('')}</div>`
      : `<div class="uni-empty"><p>No entries in the curated archive match that query. This archive never invents results — try a broader term.</p></div>`;
  }

  async function renderWiki(query: string) {
    wikiWrap.hidden = false;
    if (!query.trim()) { wikiList.innerHTML = ''; return; }
    wikiList.innerHTML = '<div class="studio-note small">Searching Wikipedia…</div>';
    controller?.abort();
    controller = new AbortController();
    try {
      const items = await fetchWikiSuggestions(query, controller.signal);
      if (query !== lastQuery) return;
      wikiList.innerHTML = items.length
        ? items.map((w) => `<a class="wiki-item" href="${esc(w.url)}" target="_blank" rel="noopener noreferrer"><strong>${esc(w.title)}</strong>${w.snippet ? `<span>${esc(w.snippet)}</span>` : ''}</a>`).join('')
        : '<div class="studio-note small">No Wikipedia suggestions returned (you may be offline).</div>';
    } catch (err: any) {
      if (err?.name === 'AbortError') return;
      wikiList.innerHTML = '<div class="studio-note small">Wikipedia is unavailable right now (offline or blocked). Local archive search still works fully.</div>';
    }
  }

  input.addEventListener('input', () => {
    const q = input.value;
    lastQuery = q;
    window.clearTimeout(debounceTimer);
    debounceTimer = window.setTimeout(() => {
      renderLocal(q);
      if (wikiCb.checked) renderWiki(q);
    }, 180);
  });
  wikiCb.addEventListener('change', () => {
    if (wikiCb.checked) renderWiki(input.value);
    else wikiWrap.hidden = true;
  });
  renderLocal('');
}
