# Bhārat Itihās — Interactive History of India

A static-first, offline-friendly digital chronicle of the Indian subcontinent:
from the Indus Valley Civilisation to the Republic of India. Built with
**Vite + TypeScript**, deployable directly to **GitHub Pages**, with no backend.

## Features

### Preserved v3 experience
Timeline, Wikipedia-backed search, rich dossiers, Story Mode, quizzes and Guess
Mode, topic quizzes, family trees, relationship graph, What-If Explorer,
Scholar's Record, favourites, reading history, era theme engine, monuments,
glossary, battles, military operations, science, texts, philosophers, women,
On This Day, quote wall, PDF export and streaks.

### New in v4 — "Bharat Systems"
- **Interactive Historical Atlas** (Leaflet): accurate base geography from
  local GeoJSON (states + full subcontinent outline incl. Northeast, Himalaya
  and islands), a period selector, a timeline slider, layer controls for
  battles / monuments / operations, and sourced popups. Historical spheres are
  clearly labelled as approximate — they are *not* authoritative borders.
- **Bharat Studio** — a sourced research workspace with tabs:
  - **Dynasties** explorer with full dossier views
  - **Ruler** intelligence profiles (military, administration, diplomacy,
    culture, achievements, debates)
  - **Conflict** comparison studio (pick up to three conflicts side by side)
  - **Military operations** archive across all services and forces, with
    operation / deployment / battle / campaign / mobilisation / humanitarian
    record types and safely-published contemporary entries only
  - **Monuments & archaeology** explorer (UNESCO filter)
  - **Document library** with repository and access links
  - **Comparative civilisations**
  - **Relationship network** (force-directed SVG graph)
  - **Timeline studio** (era / type / text filters)
  - **Unified search** — curated local archive first, Wikipedia enrichment as
    clearly-labelled optional supplementary discovery
  - **What-if laboratory** — clearly hypothetical alternate history, never
    presented as real events
  - **Learning lab** — graded quizzes, flashcards, chronology challenge, map-ID
    test, progress analytics and downloadable revision notes
  - **Data-quality dashboard** — live validation with real, uninflated counts

## Architecture

```
index.html                     app shell (CSP, fonts, legacy body markup)
src/
  app/main.ts                  entry: boots legacy runtime + Bharat Systems
  legacy/                      migrated v3 runtime modules (+ inline-handler bridge)
  features/
    historian/                 Bharat Systems boot (dynamic imports)
    atlas/                     Leaflet historical atlas
    studio/                    studio shell, views, learning, search, alt-history, quality
  data/
    historical/*.json          curated sourced datasets
    historical/sources.ts      canonical source registry
    periods.ts                 atlas periods and approximate spheres
  maps/geo.ts                  base-geography loader
  services/registry.ts         unified registry, search, relationship traversal
  styles/                      legacy.css + studio.css design layer
  types/history.ts             record schemas
public/
  geo/*.json                   built base geography
  data/*.json                  lazy payloads
scripts/
  build-geo.mjs                reproducible geo build (fetches sources on demand)
  validate-data.ts             automated data validation
tests/                         vitest unit + integration tests
```

## Commands

```bash
npm install
npm run dev          # dev server on 0.0.0.0:5173
npm run typecheck    # tsc --noEmit
npm run validate:data# validate curated datasets
npm test             # vitest
npm run build        # production build (base /Bharat-Ithihaas/)
npm run preview      # preview production build
npm run check        # typecheck + validate + test
node scripts/build-geo.mjs  # rebuild public/geo/*.json from upstream sources
```

## Deployment

GitHub Pages is deployed from `main` via `.github/workflows/deploy-pages.yml`
using **GitHub Actions** as the Pages source. The production build applies the
`/Bharat-Ithihaas/` base path. `.github/workflows/ci.yml` runs type-check, data
validation, tests and a production build on every PR.

## Historical data policy

- Every record cites sources from the canonical registry; Wikipedia is never
  treated as authoritative.
- Uncertainty is labelled (`status` + `approximate` + period uncertainty notes);
  tactical outcomes are never equated with strategic victories.
- Contemporary operations contain only safely published information.
- Record counts reflect real, curated, sourced entries — nothing is inflated.
- Alternate-history scenarios are always labelled hypothetical.

## Attribution

Base geography: [DataMeet](https://github.com/datameet/maps) (CC-0) and
[udit-001/india-maps-data](https://github.com/udit-001/india-maps-data) (state
boundaries). Historical period spheres are schematic.
