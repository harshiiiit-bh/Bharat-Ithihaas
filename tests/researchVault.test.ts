import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getAllRecords } from '../src/services/registry';
import { clearVault, getVault, importVaultBackup, removeFromVault, RESEARCH_NOTE_LIMIT, saveToVault, updateVaultItem, vaultBackup } from '../src/services/research-vault';

const recordId = getAllRecords()[0].id;

beforeEach(() => {
  localStorage.clear();
});

describe('private Research Desk storage', () => {
  it('saves curated records once and persists bounded notes and tags locally', () => {
    expect(saveToVault(recordId, 'Primary sources').ok).toBe(true);
    expect(saveToVault(recordId, 'Primary sources').ok).toBe(true);
    expect(getVault().items).toHaveLength(1);
    expect(updateVaultItem(recordId, { note: 'Evidence to check', tag: 'Inscriptions' }).ok).toBe(true);
    expect(getVault().items[0]).toMatchObject({ note: 'Evidence to check', tag: 'Inscriptions' });
    updateVaultItem(recordId, { note: 'x'.repeat(RESEARCH_NOTE_LIMIT + 20) });
    expect(getVault().items[0].note).toHaveLength(RESEARCH_NOTE_LIMIT);
  });

  it('rejects unknown records and malformed or oversized backups; imports only known IDs', () => {
    expect(saveToVault('not-a-real-record').ok).toBe(false);
    expect(importVaultBackup('{broken').ok).toBe(false);
    expect(importVaultBackup('x'.repeat(1024 * 1024 + 1)).ok).toBe(false);
    const backup = JSON.stringify({ version: 1, items: [
      { id: recordId, savedAt: '2025-01-01T00:00:00.000Z', note: '<img src=x onerror=alert(1)>', tag: 'Safe text' },
      { id: 'not-in-the-archive', note: 'ignored' },
    ] });
    const result = importVaultBackup(backup, 'replace');
    expect(result.ok).toBe(true);
    expect(getVault().items).toHaveLength(1);
    expect(getVault().items[0].note).toContain('<img');
  });

  it('exports valid JSON and supports remove and clear without touching unrelated browser keys', () => {
    localStorage.setItem('bharat-theme', 'dark');
    saveToVault(recordId);
    const backup = JSON.parse(vaultBackup());
    expect(backup.version).toBe(1);
    expect(backup.items[0].id).toBe(recordId);
    expect(removeFromVault(recordId).ok).toBe(true);
    saveToVault(recordId);
    clearVault();
    expect(getVault().items).toHaveLength(0);
    expect(localStorage.getItem('bharat-theme')).toBe('dark');
  });

  it('fails safely when browser storage writes are denied', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('quota'); });
    expect(saveToVault(recordId).ok).toBe(false);
  });
});
