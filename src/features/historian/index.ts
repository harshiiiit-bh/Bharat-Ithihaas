// Bharat Systems boot: mounts the new layer after the legacy runtime is ready.
import { initAtlas } from '../atlas/index';
import { initStudio } from '../studio/index';

export function initHistorian(): void {
  // The legacy runtime builds its sections synchronously on load, so anchors
  // exist by the time this runs. Still guard with a small retry for safety.
  let tries = 0;
  const mount = () => {
    // Each layer is isolated so one failure cannot prevent the other mounting.
    try {
      initAtlas();
    } catch (err) {
      console.error('[historian] atlas init failed', err);
    }
    try {
      initStudio();
    } catch (err) {
      console.error('[historian] studio init failed', err);
    }
    tries++;
    if (!document.getElementById('studio-sec') && tries < 10) setTimeout(mount, 150);
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  } else {
    mount();
  }
}
