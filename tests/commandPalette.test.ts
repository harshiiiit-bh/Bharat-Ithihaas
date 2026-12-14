import { describe, it, expect, beforeEach, vi } from 'vitest';
import { initCommandPalette } from '../src/features/command-palette';

describe('global archive quick search', () => {
  beforeEach(() => {
    document.body.innerHTML = '<nav class="nav-links"></nav><section id="studio-sec"><button class="studio-tab" data-tab="search">Search</button><input id="uniSearch"></section>';
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => { callback(0); return 1; });
    initCommandPalette();
  });

  it('opens with Ctrl+K, ranks local records, supports keyboard selection, and routes to Studio Search', () => {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }));
    const root = document.getElementById('historyCommandPalette')!;
    expect(root.hidden).toBe(false);
    const input = root.querySelector<HTMLInputElement>('#cpInput')!;
    input.value = 'Ashoka';
    input.dispatchEvent(new Event('input', { bubbles: true }));

    const results = root.querySelectorAll('.cp-result');
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].textContent).toMatch(/Ashoka/i);
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(root.querySelector('.cp-result[aria-selected="true"]')).toBeTruthy();
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));

    expect(root.hidden).toBe(true);
    expect((document.getElementById('uniSearch') as HTMLInputElement).value).toMatch(/Ashoka/i);
  });
});
