import { getAllRecords, resolveSources } from '../../services/registry';
import { esc, yearLabel } from './shared';

type Category = 'conflicts' | 'sites' | 'operations' | 'polities' | 'other';
const COLORS: Record<Category, number> = { conflicts: 0xff715b, sites: 0xf0bd5b, operations: 0x62d4bd, polities: 0x79b8ff, other: 0xc89cff };
const LABELS: Record<Category, string> = { conflicts: 'Conflicts', sites: 'Monuments & sites', operations: 'Operations', polities: 'Dynasties & rulers', other: 'Other archive records' };

function categoryFor(dataset: string): Category {
  if (dataset === 'battles' || dataset === 'modern') return 'conflicts';
  if (dataset === 'monuments') return 'sites';
  if (dataset === 'operations' || dataset === 'operations-extra') return 'operations';
  if (dataset === 'dynasties' || dataset === 'rulers' || dataset === 'civilisations-deep') return 'polities';
  return 'other';
}

function getSpatialRecords() {
  return getAllRecords().filter((record) => {
    const location = (record.extra as any)?.location;
    return typeof location?.lat === 'number' && typeof location?.lng === 'number'
      && Number.isFinite(location.lat) && Number.isFinite(location.lng)
      && location.lat >= -90 && location.lat <= 90 && location.lng >= -180 && location.lng <= 180;
  });
}

export function renderChronosphere(container: HTMLElement): void {
  const records = getSpatialRecords();
  container.innerHTML = `
    <p class="studio-note">Rotate the local, data-driven archive globe with a drag; scroll or pinch to zoom. Each point uses the record’s published coordinates—not a political boundary. Filter by year and archive layer, then select a point or its accessible record card.</p>
    <div class="cs-toolbar">
      <label class="cs-year-label" for="csYear">Show records up to <strong id="csYearOut">2026 CE</strong></label>
      <input id="csYear" type="range" min="-3500" max="2026" step="10" value="2026" aria-label="Latest year shown on the archive globe">
      <button type="button" class="mini-btn" id="csReset">Reset globe</button>
    </div>
    <div class="cs-layers" aria-label="Globe layers">${(Object.keys(LABELS) as Category[]).map((category) => `<label><input type="checkbox" data-cs-layer="${category}" checked><i style="--cs-color:#${COLORS[category].toString(16).padStart(6, '0')}"></i>${LABELS[category]}</label>`).join('')}</div>
    <div class="cs-stage" id="csStage" role="application" aria-label="Interactive 3D historical archive globe">
      <div class="cs-loading">Preparing the local 3D chronosphere…</div>
      <div class="cs-selection" id="csSelection" aria-live="polite">Select a glowing archive point to inspect its record.</div>
    </div>
    <div class="cs-status" id="csStatus" aria-live="polite">${records.length} geolocated archive records</div>
    <details class="cs-fallback"><summary>Browse the same records as an accessible list</summary><div id="csList" class="cs-list"></div></details>`;

  const stage = container.querySelector<HTMLElement>('#csStage')!;
  const selection = container.querySelector<HTMLElement>('#csSelection')!;
  const year = container.querySelector<HTMLInputElement>('#csYear')!;
  const yearOut = container.querySelector<HTMLElement>('#csYearOut')!;
  const status = container.querySelector<HTMLElement>('#csStatus')!;
  const list = container.querySelector<HTMLElement>('#csList')!;
  const layerInputs = [...container.querySelectorAll<HTMLInputElement>('[data-cs-layer]')];
  let renderer: any;
  let controls: any;
  let scene: any;
  let camera: any;
  let globe: any;
  let THREE: any;
  let points: any[] = [];
  let raf = 0;
  let disposed = false;

  const visibleRecords = () => {
    const active = new Set(layerInputs.filter((input) => input.checked).map((input) => input.dataset.csLayer));
    const maxYear = Number(year.value);
    return records.filter((record) => Number(record.startYear) <= maxYear && active.has(categoryFor(record.dataset)));
  };

  const showRecord = (record: any) => {
    selection.replaceChildren();
    const title = document.createElement('strong');
    title.textContent = record.name;
    const meta = document.createElement('span');
    meta.className = 'cs-selected-meta';
    meta.textContent = `${record.dataset} · ${yearLabel(record.startYear)} · ${record.extra.location.modern || 'coordinates in record'}`;
    const context = document.createElement('p');
    context.textContent = record.context || 'No context summary is available for this record.';
    selection.append(title, meta, context);
    const source = resolveSources(record.sources)[0];
    if (source) {
      const cite = document.createElement('small');
      cite.textContent = `Source: ${source.citation}`;
      selection.append(cite);
    }
  };

  const renderList = (shown: any[]) => {
    list.innerHTML = shown.slice(0, 100).map((record) => `<button type="button" class="cs-list-item" data-id="${esc(record.id)}"><span><strong>${esc(record.name)}</strong><small>${esc(record.dataset)} · ${esc(yearLabel(record.startYear))}</small></span><span aria-hidden="true">↗</span></button>`).join('') || '<p class="rd-empty">No records match the chosen year and layers.</p>';
    list.querySelectorAll<HTMLButtonElement>('.cs-list-item').forEach((button) => button.addEventListener('click', () => {
      const record = shown.find((item) => item.id === button.dataset.id);
      if (record) showRecord(record);
    }));
  };

  const update = () => {
    if (!scene || !renderer) return;
    yearOut.textContent = yearLabel(Number(year.value));
    const shown = visibleRecords();
    for (const item of points) {
      globe.remove(item.mesh);
      item.mesh.geometry.dispose();
      item.mesh.material.dispose();
    }
    points = [];
    for (const record of shown) {
      const category = categoryFor(record.dataset);
      const geometry = new THREE.SphereGeometry(0.012, 10, 8);
      const material = new THREE.MeshBasicMaterial({ color: COLORS[category] });
      const mesh = new THREE.Mesh(geometry, material);
      const { lat, lng } = (record.extra as any).location;
      const phi = (90 - lat) * Math.PI / 180;
      const theta = (lng + 180) * Math.PI / 180;
      const radius = 1.014;
      mesh.position.set(radius * Math.sin(phi) * Math.cos(theta), radius * Math.cos(phi), radius * Math.sin(phi) * Math.sin(theta));
      mesh.userData.record = record;
      mesh.userData.category = category;
      globe.add(mesh);
      points.push({ mesh, record });
    }
    renderList(shown);
    status.textContent = `${shown.length} visible of ${records.length} geolocated archive records · drag to rotate · wheel/pinch to zoom`;
  };

  const init3d = async () => {
    try {
      const [threeModule, { OrbitControls }] = await Promise.all([
        import('three'),
        import('three/addons/controls/OrbitControls.js'),
      ]);
      if (disposed || !stage.isConnected) return;
      THREE = threeModule;
      const width = Math.max(stage.clientWidth, 320);
      const height = 430;
      scene = new THREE.Scene();
      scene.background = new THREE.Color('#080c13');
      camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 50);
      camera.position.set(0, 0.1, 3.5);
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
      renderer.setSize(width, height);
      renderer.domElement.setAttribute('aria-hidden', 'true');
      renderer.domElement.className = 'cs-canvas';
      stage.prepend(renderer.domElement);
      stage.querySelector('.cs-loading')?.remove();

      globe = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), new THREE.MeshPhongMaterial({ color: 0x0c2933, emissive: 0x061316, shininess: 12, flatShading: true }));
      globe.rotation.y = -0.2;
      scene.add(globe);
      const grid = new THREE.Group();
      const lineMaterial = new THREE.LineBasicMaterial({ color: 0x588b8b, transparent: true, opacity: 0.26 });
      const addLoop = (coords: any[]) => {
        const geometry = new THREE.BufferGeometry().setFromPoints(coords);
        grid.add(new THREE.LineLoop(geometry, lineMaterial));
      };
      for (let latitude = -75; latitude <= 75; latitude += 15) {
        const pointsOnRing: any[] = [];
        const phi = (90 - latitude) * Math.PI / 180;
        for (let i = 0; i < 96; i++) {
          const theta = i / 96 * Math.PI * 2;
          pointsOnRing.push(new THREE.Vector3(Math.sin(phi) * Math.cos(theta) * 1.002, Math.cos(phi) * 1.002, Math.sin(phi) * Math.sin(theta) * 1.002));
        }
        addLoop(pointsOnRing);
      }
      for (let longitude = 0; longitude < 180; longitude += 15) {
        const pointsOnArc: any[] = [];
        for (let i = 0; i < 96; i++) {
          const phi = i / 95 * Math.PI;
          const theta = longitude * Math.PI / 180;
          pointsOnArc.push(new THREE.Vector3(Math.sin(phi) * Math.cos(theta) * 1.002, Math.cos(phi) * 1.002, Math.sin(phi) * Math.sin(theta) * 1.002));
        }
        addLoop(pointsOnArc);
      }
      globe.add(grid);
      const atmosphere = new THREE.Mesh(new THREE.SphereGeometry(1.035, 48, 32), new THREE.MeshBasicMaterial({ color: 0x2ec4b6, transparent: true, opacity: 0.055, side: THREE.BackSide }));
      globe.add(atmosphere);
      const starGeometry = new THREE.BufferGeometry();
      const starPositions: number[] = [];
      for (let i = 0; i < 520; i++) {
        const x = (Math.random() - 0.5) * 12, y = (Math.random() - 0.5) * 8, z = -2 - Math.random() * 7;
        starPositions.push(x, y, z);
      }
      starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
      scene.add(new THREE.Points(starGeometry, new THREE.PointsMaterial({ color: 0xc4b58b, size: 0.012, transparent: true, opacity: 0.7 })));
      scene.add(new THREE.AmbientLight(0x9bc5c8, 1.1));
      const keyLight = new THREE.DirectionalLight(0xffd890, 2.2);
      keyLight.position.set(3, 2, 4);
      scene.add(keyLight);
      controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.07;
      controls.enablePan = false;
      controls.minDistance = 1.8;
      controls.maxDistance = 6;
      controls.autoRotate = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      controls.autoRotateSpeed = 0.3;

      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2();
      renderer.domElement.addEventListener('click', (event: MouseEvent) => {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hit = raycaster.intersectObjects(points.map((point) => point.mesh), false)[0];
        if (hit?.object.userData.record) showRecord(hit.object.userData.record);
      });
      const resize = () => {
        if (!renderer || !camera || !stage.isConnected) return;
        const w = Math.max(stage.clientWidth, 320);
        camera.aspect = w / height;
        camera.updateProjectionMatrix();
        renderer.setSize(w, height);
      };
      const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
      resizeObserver?.observe(stage);
      if (!resizeObserver) window.addEventListener('resize', resize);
      const animate = () => {
        if (disposed || !stage.isConnected) return;
        raf = requestAnimationFrame(animate);
        controls.update();
        renderer.render(scene, camera);
      };
      update();
      animate();
      year.addEventListener('input', update);
      layerInputs.forEach((input) => input.addEventListener('change', update));
      const cleanup = () => {
        disposed = true;
        cancelAnimationFrame(raf);
        resizeObserver?.disconnect();
        if (!resizeObserver) window.removeEventListener('resize', resize);
        controls.dispose();
        renderer.dispose();
        scene.traverse((object: any) => {
          object.geometry?.dispose?.();
          if (Array.isArray(object.material)) object.material.forEach((material: any) => material.dispose?.());
          else object.material?.dispose?.();
        });
      };
      const observer = new MutationObserver(() => {
        if (!stage.isConnected) { cleanup(); observer.disconnect(); }
      });
      observer.observe(container, { childList: true });
    } catch (error) {
      console.warn('[chronosphere] 3D renderer unavailable; accessible record list remains available.', error);
      stage.querySelector('.cs-loading')?.remove();
      const fallback = document.createElement('p');
      fallback.className = 'cs-fallback-note';
      fallback.textContent = '3D graphics are unavailable in this browser or device. Use the accessible record list below; your data and filters still work.';
      stage.prepend(fallback);
      renderList(visibleRecords());
      year.addEventListener('input', () => { yearOut.textContent = yearLabel(Number(year.value)); renderList(visibleRecords()); });
      layerInputs.forEach((input) => input.addEventListener('change', () => renderList(visibleRecords())));
      status.textContent = `${records.length} geolocated records · accessible list mode`;
    }
  };

  container.querySelector('#csReset')?.addEventListener('click', () => {
    year.value = '2026';
    layerInputs.forEach((input) => { input.checked = true; });
    yearOut.textContent = '2026 CE';
    if (globe && camera && controls) {
      globe.rotation.set(0, -0.2, 0);
      camera.position.set(0, 0.1, 3.5);
      controls.target.set(0, 0, 0);
      controls.autoRotate = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      controls.update();
      update();
    } else renderList(visibleRecords());
  });
  renderList(visibleRecords());
  void init3d();
}
