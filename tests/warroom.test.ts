// War Room smoke test: mounts the section, verifies five research tabs and the
// intelligence / comparison / timeline views render real conflict data.
import { describe, it, expect, beforeAll } from 'vitest';

beforeAll(() => {
  document.body.innerHTML = '<div class="nav-links"></div><section id="atlas-sec"></section>';
  if (!(globalThis as any).ResizeObserver) (globalThis as any).ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
});

describe('war room', () => {
  it('mounts with five tabs and renders war intelligence, comparison and timeline', async () => {
    const war = await import('../src/features/warroom/index');
    war.initWarRoom();
    const section = document.getElementById('warroom-sec');
    expect(section).toBeTruthy();
    expect(section!.querySelectorAll('.studio-tab').length).toBe(5);
    const body = section!.querySelector('#wrBody') as HTMLElement;
    // War Intelligence default tab
    expect(body.textContent).toContain('Panipat');
    // Conflict comparison
    (section!.querySelector('.studio-tab[data-wr="compare"]') as HTMLElement).click();
    expect(body.querySelector('.compare-table')).toBeTruthy();
    // War timeline
    (section!.querySelector('.studio-tab[data-wr="timeline"]') as HTMLElement).click();
    expect(body.querySelectorAll('.wr-tl-row').length).toBe(5);
    // Battle research
    (section!.querySelector('.studio-tab[data-wr="battles"]') as HTMLElement).click();
    expect(body.textContent).toContain('Battles');
  });
});
