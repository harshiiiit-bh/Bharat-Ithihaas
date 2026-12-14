import { searchRegistry } from '../services/registry';

const QUICK_SEARCHES = ['Ashoka', 'Chola', 'Kargil', 'Nalanda University'];

function escapeHtml(value: unknown): string {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

/** Global, keyboard-accessible entry point into the local historical archive. */
export function initCommandPalette(): void {
  if (document.getElementById('historyCommandPalette')) return;

  const root = document.createElement('div');
  root.id = 'historyCommandPalette';
  root.className = 'cp-overlay';
  root.hidden = true;
  root.innerHTML = `
    <div class="cp-dialog" role="dialog" aria-modal="true" aria-labelledby="cpTitle">
      <div class="cp-search-row">
        <span class="cp-search-icon" aria-hidden="true">⌕</span>
        <input id="cpInput" type="search" autocomplete="off" spellcheck="false" aria-label="Search the historical archive" placeholder="Search people, places, events, documents…">
        <button type="button" class="cp-close" aria-label="Close quick search">Esc</button>
      </div>
      <div id="cpResults" class="cp-results" role="listbox" aria-label="Archive results"></div>
      <div class="cp-footer"><span>Local curated archive · offline-ready</span><span><kbd>↑</kbd><kbd>↓</kbd> navigate <kbd>↵</kbd> open <kbd>Esc</kbd> close</span></div>
    </div>`;
  document.body.appendChild(root);

  const input = root.querySelector<HTMLInputElement>('#cpInput')!;
  const results = root.querySelector<HTMLElement>('#cpResults')!;
  let activeIndex = 0;
  let resultIds: string[] = [];
  let lastFocus: HTMLElement | null = null;

  const render = (query: string) => {
    if (!query.trim()) {
      resultIds = [];
      activeIndex = 0;
      results.innerHTML = `<div class="cp-empty"><span>QUICK SEARCH</span><p>Find a record in the curated archive, then open it in Studio Search.</p><div class="cp-chips">${QUICK_SEARCHES.map((q) => `<button type="button" class="cp-chip" data-query="${escapeHtml(q)}">${escapeHtml(q)}</button>`).join('')}</div></div>`;
      results.querySelectorAll<HTMLButtonElement>('.cp-chip').forEach((button) => button.addEventListener('click', () => {
        input.value = button.dataset.query || '';
        render(input.value);
      }));
      return;
    }
    const hits = searchRegistry(query, 8);
    resultIds = hits.map((hit) => hit.record.id);
    activeIndex = 0;
    if (!hits.length) {
      results.innerHTML = `<div class="cp-empty"><span>NO LOCAL MATCHES</span><p>Try a person, event, dynasty, region, or document title.</p></div>`;
      return;
    }
    results.innerHTML = hits.map((hit, index) => {
      const record = hit.record;
      const year = typeof record.startYear === 'number'
        ? (record.startYear < 0 ? `${Math.abs(record.startYear)} BCE` : `${record.startYear} CE`)
        : 'Date not specified';
      const context = String(record.context || 'Curated historical record').slice(0, 115);
      return `<button type="button" class="cp-result${index === 0 ? ' is-active' : ''}" role="option" aria-selected="${index === 0}" data-index="${index}" data-id="${escapeHtml(record.id)}">
        <span class="cp-result-main"><strong>${escapeHtml(record.name)}</strong><small>${escapeHtml(context)}</small></span>
        <span class="cp-result-meta"><b>${escapeHtml(record.dataset)}</b><small>${escapeHtml(year)}</small></span>
      </button>`;
    }).join('');
    results.querySelectorAll<HTMLButtonElement>('.cp-result').forEach((button) => button.addEventListener('click', () => openResult(button.dataset.id || '')));
  };

  const setActive = (index: number) => {
    if (!resultIds.length) return;
    activeIndex = (index + resultIds.length) % resultIds.length;
    results.querySelectorAll<HTMLElement>('.cp-result').forEach((item, i) => {
      const selected = i === activeIndex;
      item.classList.toggle('is-active', selected);
      item.setAttribute('aria-selected', String(selected));
    });
    results.querySelector<HTMLElement>(`.cp-result[data-index="${activeIndex}"]`)?.scrollIntoView?.({ block: 'nearest' });
  };

  const close = () => {
    root.hidden = true;
    lastFocus?.focus();
  };

  const openResult = (id: string) => {
    if (!id) return;
    const record = searchRegistry(input.value, 8).find((hit) => hit.record.id === id)?.record;
    const query = record?.name || input.value;
    close();
    const studioTab = document.querySelector<HTMLElement>('.studio-tab[data-tab="search"]');
    if (!studioTab) {
      location.hash = 'studio-search';
      return;
    }
    studioTab.click();
    location.hash = 'studio-search';
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const studioInput = document.getElementById('uniSearch') as HTMLInputElement | null;
      if (studioInput) {
        studioInput.value = query;
        studioInput.dispatchEvent(new Event('input', { bubbles: true }));
        document.getElementById('studio-sec')?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
      }
    }));
  };

  const open = () => {
    lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    root.hidden = false;
    input.value = '';
    render('');
    input.focus();
  };

  input.addEventListener('input', () => render(input.value));
  root.querySelector('.cp-close')!.addEventListener('click', close);
  root.addEventListener('mousedown', (event) => { if (event.target === root) close(); });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown') { event.preventDefault(); setActive(activeIndex + 1); }
    else if (event.key === 'ArrowUp') { event.preventDefault(); setActive(activeIndex - 1); }
    else if (event.key === 'Enter' && resultIds.length) { event.preventDefault(); openResult(resultIds[activeIndex]); }
  });
  document.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (root.hidden) open(); else close();
    } else if (event.key === 'Escape' && !root.hidden) {
      event.preventDefault();
      close();
    } else if (event.key === '/' && root.hidden && !event.altKey && !event.ctrlKey && !event.metaKey
      && !(event.target instanceof HTMLInputElement) && !(event.target instanceof HTMLTextAreaElement)
      && !(event.target instanceof HTMLElement && event.target.isContentEditable)) {
      event.preventDefault();
      open();
    }
  });

  const nav = document.querySelector('.nav-links');
  if (nav && !nav.querySelector('#openCommandPalette')) {
    const button = document.createElement('button');
    button.id = 'openCommandPalette';
    button.className = 'cp-nav-button';
    button.type = 'button';
    button.innerHTML = '<span>⌕ Quick search</span><kbd>⌘K</kbd>';
    button.setAttribute('aria-label', 'Quick search the historical archive (Control or Command K)');
    button.addEventListener('click', open);
    nav.appendChild(button);
  }
}
