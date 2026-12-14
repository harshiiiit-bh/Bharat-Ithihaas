// Bharat Systems boot: mounts the new layer after the legacy runtime is ready.
// Feature code is loaded via dynamic import so the initial bundle stays lean
// (Leaflet and the studio only download when their sections mount).
export function initHistorian(): void {
  let tries = 0;
  const mount = () => {
    if (document.getElementById('atlas-sec')) return;
    // Defer Leaflet + the atlas until its section is near the viewport; the
    // studio loads immediately since it is lightweight and text-first.
    const loadAtlas = () => {
      import('../atlas/index')
        .then((m) => { m.initAtlas(); return import('../warroom/index'); })
        .then((m) => m.initWarRoom())
        .catch((err) => console.error('[historian] atlas/warroom init failed', err));
    };
    const anchor = document.getElementById('empire-chart-sec') || document.getElementById('timeline-sec');
    if (anchor && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries, obs) => {
          if (entries.some((e) => e.isIntersecting)) {
            obs.disconnect();
            loadAtlas();
          }
        },
        { rootMargin: '400px' }
      );
      io.observe(anchor);
    } else {
      loadAtlas();
    }
    Promise.all([
      import('../studio/index').then((m) => m.initStudio()).catch((err) => console.error('[historian] studio init failed', err)),
      import('../command-palette').then((m) => m.initCommandPalette()).catch((err) => console.error('[historian] command palette init failed', err)),
    ]).then(() => {
      // Deep-link support: #studio-<tab> and #warroom-sec / #warroom-<tab>
      if (location.hash.startsWith('#studio-')) {
        const tab = location.hash.slice('#studio-'.length);
        const btn = document.querySelector(`.studio-tab[data-tab="${tab}"]`) as HTMLElement | null;
        if (btn) setTimeout(() => btn.click(), 50);
      }
      tries++;
      if (!document.getElementById('studio-sec') && tries < 10) setTimeout(mount, 150);
    });
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  } else {
    mount();
  }
}
