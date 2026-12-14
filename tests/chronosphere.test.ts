import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderChronosphere } from '../src/features/studio/chronosphere';

describe('3D chronosphere', () => {
  afterEach(() => { document.body.innerHTML = ''; vi.restoreAllMocks(); });

  it('renders year/layer controls and an accessible list while the lazy 3D view initializes', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => null as any);
    const root = document.createElement('div');
    document.body.append(root);
    renderChronosphere(root);
    expect(root.querySelector('#csYear')).toBeTruthy();
    expect(root.querySelectorAll('[data-cs-layer]').length).toBe(5);
    expect(root.querySelectorAll('.cs-list-item').length).toBeGreaterThan(0);
    root.querySelector<HTMLButtonElement>('.cs-list-item')!.click();
    expect(root.querySelector('#csSelection')!.textContent).toBeTruthy();
    await new Promise((resolve) => setTimeout(resolve, 150));
    expect(root.querySelector('#csStage')).toBeTruthy();
    const countAtModernYear = root.querySelectorAll('.cs-list-item').length;
    const slider = root.querySelector<HTMLInputElement>('#csYear')!;
    slider.value = '-500';
    slider.dispatchEvent(new Event('input', { bubbles: true }));
    expect(root.querySelectorAll('.cs-list-item').length).toBeLessThan(countAtModernYear);
  });
});
