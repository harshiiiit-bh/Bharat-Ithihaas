import { beforeEach, describe, expect, it } from 'vitest';
import { renderResearchDesk } from '../src/features/studio/researchDesk';
import { getVault } from '../src/services/research-vault';

beforeEach(() => {
  localStorage.clear();
  document.body.innerHTML = '<div id="desk"></div>';
});

describe('Research Desk UI', () => {
  it('searches the curated archive and adds selected records to the local list', () => {
    const root = document.getElementById('desk')!;
    renderResearchDesk(root);
    const input = root.querySelector<HTMLInputElement>('#rdQuery')!;
    input.value = 'Ashoka';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(root.querySelectorAll('.rd-hit').length).toBeGreaterThan(0);
    root.querySelector<HTMLButtonElement>('.rd-hit button')!.click();
    expect(getVault().items.length).toBe(1);
    expect(root.querySelector('.rd-card')).toBeTruthy();
  });

  it('escapes persisted user notes as text in the rendered editor', () => {
    const root = document.getElementById('desk')!;
    renderResearchDesk(root);
    const input = root.querySelector<HTMLInputElement>('#rdQuery')!;
    input.value = 'Ashoka';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    root.querySelector<HTMLButtonElement>('.rd-hit button')!.click();
    const textarea = root.querySelector<HTMLTextAreaElement>('[data-field="note"]')!;
    textarea.value = '<img src=x onerror=alert(1)>';
    root.querySelector<HTMLButtonElement>('[data-action="save"]')!.click();
    expect(root.querySelector('.rd-card img')).toBeNull();
    expect(root.querySelector<HTMLTextAreaElement>('[data-field="note"]')!.value).toContain('<img');
  });
});
