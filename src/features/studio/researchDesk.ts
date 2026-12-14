import { getAllRecords, getRecordById, searchRegistry } from '../../services/registry';
import { clearVault, getVault, importVaultBackup, removeFromVault, RESEARCH_NOTE_LIMIT, saveToVault, updateVaultItem, vaultBackup, vaultStorageBytes } from '../../services/research-vault';
import type { VaultItem } from '../../services/research-vault';
import { esc, yearLabel } from './shared';

export function renderResearchDesk(container: HTMLElement): void {
  container.innerHTML = `
    <p class="studio-note">Your reading list, notes, and tags stay in this browser and are not sent to a server. Browser storage is not encrypted, so do not save sensitive personal information. Export a backup before clearing browser data.</p>
    <div class="rd-toolbar">
      <input id="rdQuery" class="studio-search" type="search" placeholder="Find a record to save…" aria-label="Find a record to save">
      <select id="rdTagFilter" class="studio-select" aria-label="Filter saved records by tag"><option value="">All tags</option></select>
      <select id="rdSort" class="studio-select" aria-label="Sort saved records"><option value="saved">Recently saved</option><option value="oldest">Oldest saved</option><option value="chronology">Historical chronology</option><option value="name">Name A–Z</option></select>
    </div>
    <div id="rdSearchResults" class="rd-search-results" aria-live="polite"></div>
    <div class="rd-list-head"><h3>My reading list <span id="rdCount"></span></h3><span id="rdStorage" class="rd-storage"></span></div>
    <div id="rdSavedList" class="rd-saved-list"></div>
    <details class="rd-backup"><summary>Backup &amp; privacy controls</summary>
      <p>Backups contain record IDs, notes, and tags. They are plain JSON; keep exported files private. Imported text is validated and treated as data, never as executable markup.</p>
      <div class="rd-actions"><button type="button" class="mini-btn" id="rdExport">Download backup</button><label class="mini-btn rd-file-label" for="rdImportFile">Choose backup</label><input id="rdImportFile" type="file" accept="application/json,.json" hidden><button type="button" class="mini-btn" id="rdPrint">Print reading list</button><button type="button" class="mini-btn danger" id="rdClear">Clear this desk</button></div>
      <div class="rd-import-actions"><span id="rdImportName">No backup selected</span><button type="button" class="mini-btn" id="rdMerge" disabled>Merge backup</button><button type="button" class="mini-btn" id="rdReplace" disabled>Replace desk</button></div>
      <div id="rdStatus" role="status" aria-live="polite"></div>
    </details>`;

  const query = container.querySelector<HTMLInputElement>('#rdQuery')!;
  const tagFilter = container.querySelector<HTMLSelectElement>('#rdTagFilter')!;
  const sort = container.querySelector<HTMLSelectElement>('#rdSort')!;
  const searchResults = container.querySelector<HTMLElement>('#rdSearchResults')!;
  const savedList = container.querySelector<HTMLElement>('#rdSavedList')!;
  const status = container.querySelector<HTMLElement>('#rdStatus')!;
  let pendingBackup = '';

  const say = (message: string, error = false) => {
    status.textContent = message;
    status.classList.toggle('is-error', error);
  };

  const openInStudio = (term: string) => {
    const tab = document.querySelector<HTMLElement>('.studio-tab[data-tab="search"]');
    if (!tab) { location.hash = 'studio-search'; return; }
    tab.click();
    location.hash = 'studio-search';
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const input = document.getElementById('uniSearch') as HTMLInputElement | null;
      if (input) {
        input.value = term;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        document.getElementById('studio-sec')?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
      }
    }));
  };

  const refresh = () => {
    const data = getVault();
    const tags = [...new Set(data.items.map((item) => item.tag).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    const selectedTag = tagFilter.value;
    tagFilter.innerHTML = `<option value="">All tags</option>${tags.map((tag) => `<option value="${esc(tag)}">${esc(tag)}</option>`).join('')}`;
    if (tags.includes(selectedTag)) tagFilter.value = selectedTag;

    const needle = query.value.trim().toLocaleLowerCase();
    let items = data.items.filter((item) => {
      const record = getRecordById(item.id);
      const matchesTag = !tagFilter.value || item.tag === tagFilter.value;
      const hay = `${record?.name || ''} ${record?.context || ''} ${item.note} ${item.tag}`.toLocaleLowerCase();
      return matchesTag && (!needle || hay.includes(needle));
    });
    if (sort.value === 'oldest') items = [...items].sort((a, b) => a.savedAt.localeCompare(b.savedAt));
    else if (sort.value === 'chronology') items = [...items].sort((a, b) => (getRecordById(a.id)?.startYear ?? 0) - (getRecordById(b.id)?.startYear ?? 0));
    else if (sort.value === 'name') items = [...items].sort((a, b) => (getRecordById(a.id)?.name || '').localeCompare(getRecordById(b.id)?.name || ''));
    else items = [...items].sort((a, b) => b.savedAt.localeCompare(a.savedAt));

    container.querySelector('#rdCount')!.textContent = `${items.length} shown · ${data.items.length}/200 saved`;
    container.querySelector('#rdStorage')!.textContent = `${vaultStorageBytes().toLocaleString()} bytes used in this browser`;
    savedList.innerHTML = items.length ? items.map((item) => {
      const record = getRecordById(item.id)!;
      return `<article class="rd-card" data-id="${esc(item.id)}">
        <div class="rd-card-head"><div><span class="rd-kind">${esc(record.dataset)}</span><span class="rd-year">${esc(yearLabel(record.startYear))}</span><h4>${esc(record.name)}</h4></div><button type="button" class="rd-remove" data-action="remove" aria-label="Remove ${esc(record.name)} from reading list">Remove</button></div>
        <p class="rd-context">${esc(record.context || 'No summary in the curated archive.')}</p>
        <label class="rd-label">Private note <span>up to ${RESEARCH_NOTE_LIMIT.toLocaleString()} characters</span><textarea data-field="note" maxlength="${RESEARCH_NOTE_LIMIT}" placeholder="Add a question, quotation, or research note…">${esc(item.note)}</textarea></label>
        <div class="rd-card-tools"><label class="rd-label">Tag <input data-field="tag" maxlength="40" value="${esc(item.tag)}" placeholder="e.g. Mauryan era"></label><div><button type="button" class="mini-btn" data-action="open">Open record</button><button type="button" class="mini-btn" data-action="save">Save note</button></div></div>
      </article>`;
    }).join('') : `<div class="rd-empty">${data.items.length ? 'No saved entries match these filters.' : 'Your research desk is empty. Search the archive above and save a record to start a reading list.'}</div>`;
    savedList.querySelectorAll<HTMLElement>('.rd-card').forEach((card) => {
      const id = card.dataset.id || '';
      card.querySelector<HTMLButtonElement>('[data-action="remove"]')?.addEventListener('click', () => {
        removeFromVault(id); say('Record removed from this browser’s Research Desk.'); refresh();
      });
      card.querySelector<HTMLButtonElement>('[data-action="open"]')?.addEventListener('click', () => openInStudio(getRecordById(id)?.name || ''));
      card.querySelector<HTMLButtonElement>('[data-action="save"]')?.addEventListener('click', () => {
        const note = card.querySelector<HTMLTextAreaElement>('[data-field="note"]')?.value || '';
        const tag = card.querySelector<HTMLInputElement>('[data-field="tag"]')?.value || '';
        const result = updateVaultItem(id, { note, tag });
        say(result.ok ? 'Note and tag saved locally.' : result.error || 'Could not save changes.', !result.ok);
        if (result.ok) refresh();
      });
    });
  };

  const renderMatches = () => {
    const term = query.value.trim();
    if (!term) { searchResults.innerHTML = ''; return; }
    const saved = new Set(getVault().items.map((item) => item.id));
    const hits = searchRegistry(term, 8);
    searchResults.innerHTML = hits.length ? hits.map(({ record }) => `<div class="rd-hit"><span><strong>${esc(record.name)}</strong><small>${esc(record.dataset)} · ${esc(yearLabel(record.startYear))}</small></span><button type="button" data-id="${esc(record.id)}" ${saved.has(record.id) ? 'disabled' : ''}>${saved.has(record.id) ? 'Saved' : 'Add to desk'}</button></div>`).join('') : '<p class="rd-empty">No curated records match that search.</p>';
    searchResults.querySelectorAll<HTMLButtonElement>('button[data-id]').forEach((button) => button.addEventListener('click', () => {
      const result = saveToVault(button.dataset.id || '');
      say(result.ok ? 'Record added to your local reading list.' : result.error || 'Could not save this record.', !result.ok);
      renderMatches(); refresh();
    }));
  };

  query.addEventListener('input', renderMatches);
  tagFilter.addEventListener('change', refresh);
  sort.addEventListener('change', refresh);
  container.querySelector('#rdExport')!.addEventListener('click', () => {
    const blob = new Blob([vaultBackup()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = `bharat-ithihaas-research-desk-${new Date().toISOString().slice(0, 10)}.json`;
    link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    say('Backup downloaded. Keep the file private; it may contain your notes.');
  });
  const fileInput = container.querySelector<HTMLInputElement>('#rdImportFile')!;
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    if (file.size > 1024 * 1024) { pendingBackup = ''; say('Backup is larger than the 1 MB safety limit.', true); return; }
    pendingBackup = await file.text();
    container.querySelector('#rdImportName')!.textContent = `${file.name} · ${file.size.toLocaleString()} bytes`;
    container.querySelector<HTMLButtonElement>('#rdMerge')!.disabled = false;
    container.querySelector<HTMLButtonElement>('#rdReplace')!.disabled = false;
    say('File loaded as untrusted data. Choose Merge or Replace to validate it.');
  });
  const importFile = (mode: 'merge' | 'replace') => {
    if (!pendingBackup) return;
    if (mode === 'replace' && !window.confirm('Replace the current Research Desk with the validated backup?')) return;
    const result = importVaultBackup(pendingBackup, mode);
    say(result.ok ? `Backup ${mode === 'merge' ? 'merged' : 'restored'} successfully; unknown record IDs were ignored.` : result.error || 'Backup could not be imported.', !result.ok);
    if (result.ok) { pendingBackup = ''; fileInput.value = ''; container.querySelector('#rdImportName')!.textContent = 'No backup selected'; container.querySelector<HTMLButtonElement>('#rdMerge')!.disabled = true; container.querySelector<HTMLButtonElement>('#rdReplace')!.disabled = true; refresh(); renderMatches(); }
  };
  container.querySelector('#rdMerge')!.addEventListener('click', () => importFile('merge'));
  container.querySelector('#rdReplace')!.addEventListener('click', () => importFile('replace'));
  container.querySelector('#rdClear')!.addEventListener('click', () => {
    if (!getVault().items.length) { say('The Research Desk is already empty.'); return; }
    if (!window.confirm('Clear only this Research Desk’s saved records and notes from this browser?')) return;
    clearVault(); say('Research Desk cleared. Other app preferences and browser data were left untouched.'); refresh(); renderMatches();
  });
  container.querySelector('#rdPrint')!.addEventListener('click', () => window.print());
  refresh();
}
