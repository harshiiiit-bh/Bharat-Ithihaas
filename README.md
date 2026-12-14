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

### New in 2.0 — "Historical Intelligence, Civilisation Research & Knowledge Expansion"
An expansion of the v4 Bharat Systems layer (no existing system was removed):

- **Historical Intelligence Engine** — a universal entity graph over every
  curated record (527 records, 1,228 typed relationships): search any entity,
  expand its connections, filter by relation type, and find a path between any
  two entities. *Studio → Intelligence graph.*
- **Civilisation Deep-Research** — 16 profiles with archaeology, material
  evidence, chronology notes, centres, developments, debates and sources.
  *Studio → Civilisation deep-dive.*
- **Regional History Project** — 17 independent regional research tracks
  (Kashmir/Himalaya, Punjab & Sikh, Rajasthan/Rajput, Gujarat, Maharashtra/Maratha,
  MP/Bundelkhand, Bengal, Bihar/Magadha, Odisha/Kalinga, Assam & Northeast,
  Tamil Nadu, Kerala/Malabar, Karnataka/Deccan, Andhra/Telangana, Goa/Konkan,
  Andaman & Nicobar, Lakshadweep & maritime). *Studio → Regional history.*
- **Historical War Room** — a dedicated conflict-analysis environment with
  five research views: War Intelligence (profiles), Campaign Atlas (theatre
  map with a year scrubber), Battle Research (categorised), Conflict Comparison
  and a synchronized War Timeline. *War Room section.*
- **Indian Military Heritage Archive** — 25 institutional histories across
  armed services, Central Armed Police Forces, specialised units and
  international commitments, typed by institutional category. *Studio → Military
  heritage.*
- **Operations Research System 2.0** — an operations archive with record types,
  objectives, consequences, controversies and a transparent
  **archive-completeness tracker** that discloses gaps. *Studio → Operations 2.0.*
- **Diplomatic History** — 23 diplomatic records with background, parties,
  documented terms, outcome, consequences and historians' interpretations.
  *Studio → Diplomatic history.*
- **Economic & Social History** — 14 economic-history and 12 social-history
  studies with developments, evidence and debates. *Studio → Economic & social.*
- **Cartography Lab** — 13 independent layers (ancient civilisations,
  archaeological sites, political-boundary period spheres, battles, trade
  routes, maritime networks, religious/educational centres, monuments, colonial
  divisions, freedom-struggle locations, operations, diplomacy, and modern
  geography), a synchronised focus year, two-year comparison and a downloadable
  map report. *Studio → Cartography Lab.*
- **Data & Statistical Analytics Studio** — interactive bar/donut charts derived
  only from curated records, each stating source, unit, period, status,
  methodology and limitations. *Studio → Analytics studio.*
- **Document & Primary-Source Intelligence** — 75 documents spanning
  inscriptions, copper plates, coins, treaties, edicts, constitutional texts,
  parliamentary records, colonial administration records, archival letters,
  maps, government publications, archaeological reports and photographs.
  *Studio → Documents.*
- **Personality & Family Network** — 25 personalities, 26 typed relations and
  6 dynastic families, with switchable family / political / historical views
  and explicit biological, matrimonial, political and disputed-link styling.
  *Studio → Family & political network.*
- **Historical Research Assistant** — answers questions only from curated,
  sourced records, labelled as established evidence / scholarly interpretation
  / uncertain or disputed / hypothetical, with the records consulted listed.
  *Studio → Research assistant.*
- **Research Coverage Control** — per-dataset coverage dashboard (discovered,
  verified, published, awaiting sources, conflicting dates, incomplete
  geography, needs review) and a structured regional research queue. Never
  claims complete coverage. *Studio → Research coverage.*

### v4 — "Bharat Systems"
- **Global Quick Search** — open the local historical archive from anywhere with `Ctrl/⌘+K`, `/`, or the header button; navigate ranked matches with arrow keys and open them directly in Studio Search. Works entirely against the curated offline registry.
- **Private Research Desk** — save archive records, attach private notes and tags, search/filter/sort the reading list, print it, and export/import JSON backups. Data stays in browser storage; import validates versions, known record IDs, string lengths and file size, and clear only removes Research Desk data.
- **3D Chronosphere** — a lazy-loaded, interactive WebGL globe mapped from geolocated archive records; rotate, zoom, filter record layers and historical dates, inspect sourced entries, and use an accessible list fallback on devices without WebGL.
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
