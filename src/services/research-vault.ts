import { getRecordById } from './registry';

export const RESEARCH_VAULT_KEY = 'bharat-research-vault-v1';
export const RESEARCH_VAULT_LIMIT = 200;
export const RESEARCH_NOTE_LIMIT = 5000;
export const RESEARCH_TAG_LIMIT = 40;
export const RESEARCH_BACKUP_LIMIT = 1024 * 1024;

export interface VaultItem {
  id: string;
  savedAt: string;
  note: string;
  tag: string;
}

export interface VaultData {
  version: 1;
  updatedAt: string;
  items: VaultItem[];
}

export interface VaultResult<T = undefined> {
  ok: boolean;
  value?: T;
  error?: string;
}

function blankVault(): VaultData {
  return { version: 1, updatedAt: new Date().toISOString(), items: [] };
}

function safeTag(value: unknown): string {
  return typeof value === 'string' ? value.trim().slice(0, RESEARCH_TAG_LIMIT) : '';
}

function validIso(value: unknown): string {
  if (typeof value !== 'string' || !Number.isFinite(Date.parse(value))) return new Date().toISOString();
  return new Date(value).toISOString();
}

function normalizeItem(value: unknown): VaultItem | null {
  if (!value || typeof value !== 'object') return null;
  const item = value as Record<string, unknown>;
  if (typeof item.id !== 'string' || !getRecordById(item.id)) return null;
  return {
    id: item.id,
    savedAt: validIso(item.savedAt),
    note: typeof item.note === 'string' ? item.note.slice(0, RESEARCH_NOTE_LIMIT) : '',
    tag: safeTag(item.tag),
  };
}

function parseVault(raw: string | null): VaultData {
  if (!raw) return blankVault();
  try {
    const value = JSON.parse(raw) as Record<string, unknown>;
    if (value.version !== 1 || !Array.isArray(value.items)) return blankVault();
    const unique = new Map<string, VaultItem>();
    for (const rawItem of value.items.slice(0, RESEARCH_VAULT_LIMIT * 2)) {
      const item = normalizeItem(rawItem);
      if (item) unique.set(item.id, item);
    }
    return { version: 1, updatedAt: validIso(value.updatedAt), items: [...unique.values()].slice(0, RESEARCH_VAULT_LIMIT) };
  } catch {
    return blankVault();
  }
}

function readVault(): VaultData {
  try { return parseVault(localStorage.getItem(RESEARCH_VAULT_KEY)); }
  catch { return blankVault(); }
}

function writeVault(data: VaultData): VaultResult<VaultData> {
  const next = { version: 1 as const, updatedAt: new Date().toISOString(), items: data.items.slice(0, RESEARCH_VAULT_LIMIT) };
  try {
    localStorage.setItem(RESEARCH_VAULT_KEY, JSON.stringify(next));
    return { ok: true, value: next };
  } catch {
    return { ok: false, error: 'Browser storage is unavailable or full. Export a backup or remove some saved records.' };
  }
}

export function getVault(): VaultData { return readVault(); }

export function saveToVault(id: string, tag = ''): VaultResult<VaultData> {
  if (!getRecordById(id)) return { ok: false, error: 'That record is not in the curated archive.' };
  const data = readVault();
  const existing = data.items.find((item) => item.id === id);
  if (existing) {
    existing.tag = safeTag(tag || existing.tag);
    return writeVault(data);
  }
  if (data.items.length >= RESEARCH_VAULT_LIMIT) return { ok: false, error: `Your Research Desk is full (${RESEARCH_VAULT_LIMIT} saved records). Remove an item before adding another.` };
  data.items.unshift({ id, savedAt: new Date().toISOString(), note: '', tag: safeTag(tag) });
  return writeVault(data);
}

export function updateVaultItem(id: string, patch: { note?: string; tag?: string }): VaultResult<VaultData> {
  const data = readVault();
  const item = data.items.find((entry) => entry.id === id);
  if (!item) return { ok: false, error: 'Saved record not found.' };
  if (typeof patch.note === 'string') item.note = patch.note.slice(0, RESEARCH_NOTE_LIMIT);
  if (typeof patch.tag === 'string') item.tag = safeTag(patch.tag);
  return writeVault(data);
}

export function removeFromVault(id: string): VaultResult<VaultData> {
  const data = readVault();
  return writeVault({ ...data, items: data.items.filter((item) => item.id !== id) });
}

export function clearVault(): VaultResult<VaultData> { return writeVault(blankVault()); }

export function vaultBackup(): string {
  return JSON.stringify({ product: 'Bharat Itihas Research Desk', ...readVault() }, null, 2);
}

export function importVaultBackup(text: string, mode: 'merge' | 'replace' = 'merge'): VaultResult<VaultData> {
  if (text.length > RESEARCH_BACKUP_LIMIT) return { ok: false, error: 'Backup is larger than the 1 MB safety limit.' };
  let parsed: unknown;
  try { parsed = JSON.parse(text); }
  catch { return { ok: false, error: 'This file is not valid JSON.' }; }
  if (!parsed || typeof parsed !== 'object') return { ok: false, error: 'Backup format is not supported.' };
  const candidate = parsed as Record<string, unknown>;
  if (candidate.version !== 1 || !Array.isArray(candidate.items)) return { ok: false, error: 'Backup version or structure is not supported.' };
  const accepted = new Map<string, VaultItem>();
  for (const rawItem of candidate.items.slice(0, RESEARCH_VAULT_LIMIT * 2)) {
    const item = normalizeItem(rawItem);
    if (item) accepted.set(item.id, item);
  }
  const incoming = [...accepted.values()].slice(0, RESEARCH_VAULT_LIMIT);
  const items = mode === 'replace' ? incoming : [...incoming, ...readVault().items.filter((item) => !accepted.has(item.id))];
  if (items.length > RESEARCH_VAULT_LIMIT) return { ok: false, error: `Import would exceed the ${RESEARCH_VAULT_LIMIT}-record limit. Remove some saved records or replace the current desk.` };
  return writeVault({ version: 1, updatedAt: new Date().toISOString(), items });
}

export function vaultStorageBytes(): number {
  try { return new Blob([localStorage.getItem(RESEARCH_VAULT_KEY) || '']).size; }
  catch { return 0; }
}
