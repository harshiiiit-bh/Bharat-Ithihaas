// Builds public/geo/*.json from:
//  - udit-001/india-maps-data (topojson/india.json), a widely used public
//    states-level dataset
//  - datameet/maps (Country/india-composite.geojson, CC-0) for the full
//    subcontinent outline including the Northeast, Himalaya and islands
// We simplify aggressively for web delivery (coordinate rounding + Douglas-
// Peucker) while preserving all state polygons and the full geographic outline.
import fs from 'node:fs';
import * as topojson from 'topojson-client';

const outDir = 'public/geo';
fs.mkdirSync(outDir, { recursive: true });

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
const topo = JSON.parse(fs.readFileSync('/tmp/indiamaps/india-maps-data-main/topojson/india.json', 'utf8'));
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
const composite = JSON.parse(fs.readFileSync('/tmp/dm/maps-master/Country/india-composite.geojson', 'utf8'));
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
