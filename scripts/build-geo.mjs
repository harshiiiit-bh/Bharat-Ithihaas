// Builds public/geo/*.json from:
//  - udit-001/india-maps-data (topojson/india.json), a widely used public
//    states-level dataset
//  - datameet/maps (Country/india-composite.geojson, CC-0) for the full
//    subcontinent outline including the Northeast, Himalaya and islands
// We simplify aggressively for web delivery (coordinate rounding + Douglas-
// Peucker) while preserving all state polygons and the full geographic outline.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import * as topojson from 'topojson-client';

const outDir = 'public/geo';
fs.mkdirSync(outDir, { recursive: true });

// Source geometries are fetched on demand into a gitignored cache directory so
// the build is reproducible without committing megabyte-scale raw datasets.
const SRC_DIR = path.resolve('scripts/geo-src');
const INDIA_TOPO = path.join(SRC_DIR, 'india-topojson', 'india.json');
const OUTLINE_RAW = path.join(SRC_DIR, 'india-composite.geojson');

const SOURCES = [
  {
    file: INDIA_TOPO,
    urls: [
      'https://raw.githubusercontent.com/udit-001/india-maps-data/main/topojson/india.json',
    ],
    zip: {
      url: 'https://codeload.github.com/udit-001/india-maps-data/zip/refs/heads/main',
      inner: '/topojson/india.json',
    },
  },
  {
    file: OUTLINE_RAW,
    urls: [
      'https://raw.githubusercontent.com/datameet/maps/master/Country/india-composite.geojson',
    ],
    zip: {
      url: 'https://codeload.github.com/datameet/maps/zip/refs/heads/master',
      inner: '/Country/india-composite.geojson',
    },
  },
];

function curlTo(url, dest) {
  // Use system curl so HTTPS works in environments where Node's fetch cannot
  // verify the network's TLS chain.
  try {
    execFileSync('curl', ['--fail', '--silent', '--show-error', '--location', '--retry', '3', url, '--output', dest], { stdio: 'pipe' });
    return fs.existsSync(dest) && fs.statSync(dest).size > 0;
  } catch {
    return false;
  }
}

async function ensureSource(src) {
  if (fs.existsSync(src.file) && fs.statSync(src.file).size > 5000) return;
  fs.mkdirSync(path.dirname(src.file), { recursive: true });
  for (const url of src.urls) {
    const tmp = `${src.file}.tmp`;
    if (curlTo(url, tmp)) {
      const stat = fs.statSync(tmp);
      if (stat.size > 5000) {
        fs.renameSync(tmp, src.file);
        console.log('fetched', src.file);
        return;
      }
    }
    fs.rmSync(tmp, { force: true });
  }
  // Fallback: download repo archive (works where raw.githubusercontent is blocked)
  const tmpZip = path.join(SRC_DIR, `_dl-${Date.now()}.zip`);
  if (!curlTo(src.zip.url, tmpZip)) throw new Error(`Could not fetch geo source for ${src.file}`);
  const tmpDir = path.join(SRC_DIR, `_x-${Date.now()}`);
  fs.mkdirSync(tmpDir, { recursive: true });
  try {
    execFileSync('unzip', ['-q', '-o', tmpZip, '-d', tmpDir]);
  } catch {
    throw new Error('unzip not available; cannot extract geo source archive');
  }
  const entries = fs.readdirSync(tmpDir);
  const root = path.join(tmpDir, entries[0]);
  const found = path.join(root, src.zip.inner.replace(/^\//, ''));
  fs.copyFileSync(found, src.file);
  fs.rmSync(tmpDir, { recursive: true, force: true });
  fs.rmSync(tmpZip, { force: true });
  console.log('fetched (archive)', src.file);
}

for (const s of SOURCES) await ensureSource(s);

function round(coords, digits = 3) {
  if (typeof coords[0] === 'number') return coords.map((c) => +c.toFixed(digits));
  return coords.map((c) => round(c, digits));
}

function simplifyRing(ring, tolerance) {
  // Douglas–Peucker on a closed ring
  if (ring.length <= 4) return ring;
  const sqTol = tolerance * tolerance;
  const sqSegDist = (p, a, b) => {
    let x = a[0], y = a[1];
    let dx = b[0] - x, dy = b[1] - y;
    if (dx !== 0 || dy !== 0) {
      const t = ((p[0] - x) * dx + (p[1] - y) * dy) / (dx * dx + dy * dy);
      if (t > 1) { x = b[0]; y = b[1]; }
      else if (t > 0) { x += dx * t; y += dy * t; }
    }
    dx = p[0] - x; dy = p[1] - y;
    return dx * dx + dy * dy;
  };
  const simplifyStep = (first, last, out) => {
    let maxSq = sqTol, index = -1;
    for (let i = first + 1; i < last; i++) {
      const sq = sqSegDist(ring[i], ring[first], ring[last]);
      if (sq > maxSq) { index = i; maxSq = sq; }
    }
    if (index > -1) {
      if (index - first > 1) simplifyStep(first, index, out);
      out.push(ring[index]);
      if (last - index > 1) simplifyStep(index, last, out);
    }
  };
  const out = [ring[0]];
  simplifyStep(0, ring.length - 1, out);
  out.push(ring[ring.length - 1]);
  return out;
}

function simplifyGeometry(g, tol) {
  if (!g) return g;
  if (g.type === 'Polygon') {
    return { type: 'Polygon', coordinates: g.coordinates.map((r) => simplifyRing(r, tol)) };
  }
  if (g.type === 'MultiPolygon') {
    return { type: 'MultiPolygon', coordinates: g.coordinates.map((p) => p.map((r) => simplifyRing(r, tol))) };
  }
  if (g.type === 'LineString') return { type: 'LineString', coordinates: simplifyLine(g.coordinates, tol) };
  if (g.type === 'MultiLineString') return { type: 'MultiLineString', coordinates: g.coordinates.map((l) => simplifyLine(l, tol)) };
  return g;
}

function simplifyLine(line, tol) {
  if (line.length <= 2) return line;
  const sqTol = tol * tol;
  const sqSegDist = (p, a, b) => {
    let x = a[0], y = a[1];
    let dx = b[0] - x, dy = b[1] - y;
    if (dx !== 0 || dy !== 0) {
      const t = ((p[0] - x) * dx + (p[1] - y) * dy) / (dx * dx + dy * dy);
      if (t > 1) { x = b[0]; y = b[1]; }
      else if (t > 0) { x += dx * t; y += dy * t; }
    }
    dx = p[0] - x; dy = p[1] - y;
    return dx * dx + dy * dy;
  };
  const out = [line[0]];
  const step = (first, last) => {
    let maxSq = sqTol, index = -1;
    for (let i = first + 1; i < last; i++) {
      const sq = sqSegDist(line[i], line[first], line[last]);
      if (sq > maxSq) { index = i; maxSq = sq; }
    }
    if (index > -1) {
      if (index - first > 1) step(first, index);
      out.push(line[index]);
      if (last - index > 1) step(index, last);
    }
  };
  step(0, line.length - 1);
  out.push(line[line.length - 1]);
  return out;
}

// --- States (India) from the topojson -------------------------------
const topo = JSON.parse(fs.readFileSync(INDIA_TOPO, 'utf8'));
const states = topojson.feature(topo, topo.objects.states);
const statesOut = {
  type: 'FeatureCollection',
  features: states.features.map((f) => ({
    type: 'Feature',
    id: f.id,
    properties: { name: f.properties.st_nm, code: f.properties.st_code },
    geometry: simplifyGeometry({ type: f.geometry.type, coordinates: round(f.geometry.coordinates, 4) }, 0.005),
  })),
};
fs.writeFileSync(`${outDir}/india-states.json`, JSON.stringify(statesOut));

// --- Subcontinent outline (datameet composite, CC-0) -----------------
const composite = JSON.parse(fs.readFileSync(OUTLINE_RAW, 'utf8'));
const outlineFeatures = (composite.features || []).map((f) => ({
  type: 'Feature',
  properties: { name: f.properties?.NAME || 'India outline', source: 'datameet/maps (CC-0)' },
  geometry: simplifyGeometry({ type: f.geometry.type, coordinates: round(f.geometry.coordinates, 3) }, 0.05),
}));
const outline = { type: 'FeatureCollection', features: outlineFeatures };
fs.writeFileSync(`${outDir}/subcontinent-outline.json`, JSON.stringify(outline));

const sz = (p) => (fs.statSync(p).size / 1024).toFixed(0) + ' KB';
console.log('india-states.json', sz(`${outDir}/india-states.json`), 'features', statesOut.features.length);
console.log('subcontinent-outline.json', sz(`${outDir}/subcontinent-outline.json`), 'features', outline.features.length);
