# World Hierarchy Atlas

An independent research companion to the 2023 **World Hierarchy Pyramid** by Dylan Louis Monroe
(Deep State Mapping Project). The atlas documents and investigates that source map: what the map
claims, what the documentary record shows, how its labels have been interpreted, which claims
are unverified or disputed, and which labels are still unresolved.

It does **not** present the map's hierarchy as established fact. Its tier order is shown as the
mapmaker's claim. It draws a relationship only when a cited source supports it. Proximity on the
poster, symbolism, ethnicity, religion, private meetings and shared attendance are never treated
as evidence of control, guilt, coordination or membership.

> **Copyright and independence.** The poster and letter are © 2023 Dylan Louis Monroe. This project
> is not affiliated with or endorsed by the creator. It does not reproduce, trace or adapt the poster
> artwork; every diagram here is original. See `/about/`.

---

## Contents

1. [Quick start](#quick-start)
2. [Scripts](#scripts)
3. [Project status and known limitations](#project-status-and-known-limitations)
4. [Architecture](#architecture)
5. [Data model](#data-model)
6. [Editorial workflow](#editorial-workflow)
7. [Exports](#exports)
8. [Testing and quality checks](#testing-and-quality-checks)
9. [Deployment](#deployment)
10. [Accessibility, privacy and design notes](#accessibility-privacy-and-design-notes)

---

## Quick start

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev            # http://localhost:3000 with hot reload
```

To build and preview the static site (this is what gets deployed):

```bash
npm run build          # writes the static site to out/
npm start              # serves out/ at http://localhost:3000
```

`npm start` uses a small dependency-free static server, `scripts/serve-static.mjs`. The `out/`
folder can also be opened by any static host.

**Fonts and the network.** `next/font` downloads Cormorant Garamond, Inter and IBM Plex Mono from
Google Fonts **at build time** and self-hosts them, so the built site makes no font requests. A
build therefore needs access to `fonts.googleapis.com` and `fonts.gstatic.com`.

`.env.example` lists the one optional setting, `NEXT_PUBLIC_SUBMISSIONS_URL` (see
[Reader corrections](#reader-corrections)). No secrets are needed.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server. |
| `npm run build` | Static export to `out/`. Includes HTML for every route, `/data/*` downloads and print views. |
| `npm start` | Serves `out/` on port 3000. |
| `npm run typecheck` | `tsc --noEmit`. |
| `npm run lint` | ESLint (flat config, `eslint-config-next`). |
| `npm test` | Vitest unit tests (`tests/unit`). |
| `npm run test:e2e` | Playwright end-to-end and axe accessibility tests against the built `out/` (run `npm run build` first). |
| `npm run validate:data` | Integrity checks on entities, sources, citations and edges. Exits non-zero on any error. Add `-- --json` for machine output. |
| `npm run check:internal-links` | Crawls every page in `out/`. Fails on any broken internal link or `#anchor`. |
| `npm run check:links` | Checks every external source URL (HEAD, then GET) and writes `reports/link-check-<date>.json`. Add `-- --strict` to fail on errors. Needs network access. |
| `npm run import:atlas-data` | Imports the poster label list. See [Importing the label list](#importing-the-label-list). |
| `npm run export:pdf` | Renders the print views to PDF with headless Chromium. See [Exports](#exports). |
| `npm run verify` | Runs validate → typecheck → lint → unit → build → internal links → e2e. |

## Project status and known limitations

The atlas is **not complete**. The coverage dashboard at `/review/` reports this live. As of this
edition:

- **The source files were not available when the atlas was built.** `atlas-data.json`,
  `World_Hierarchy_Atlas_Research_Guide.pdf` and `atlas-overview.svg` were not in the repository.
  The creator's letter and project page could not be reached from the build environment. The
  poster's label list has therefore **not** been imported.
- **Seeded records.** There are 165 records.
  - The ten uncertain labels named in the project brief are marked **unresolved**, each with a
    reason and candidate readings. None of the readings is asserted. The ten labels are Pindar,
    Navi, G.F.O.L., GIZA Intelligence Group, Council of 13, Mothers of Darkness, Hexagon Group,
    Octagon Group, Genesis Matrix and Grand Zion.
  - Every other record is a documented example of a category band named in the brief. Its
    presence on the poster is marked **"Not yet verified"** and carries an editorial TODO until the
    label list is imported.
- **Tier placement.**
  - A record gets a tier only when its category is literally named in the tier's title. For
    example, "Think Tanks" is placed in Silver.
  - Everything else stays "Not yet placed" rather than being guessed. That is why Bronze is empty
    for now.
- **Source URLs are unchecked.** Every source has `accessed: null` and shows "Link not yet checked
  by an editor". Run `npm run check:links` from a networked machine, review the report, then
  record access dates.

The atlas can be called complete only when every source-map label is either researched or
explicitly marked unresolved with a reason. `/review/` shows the remaining gaps.

## Architecture

- **Next.js App Router** (Next 16, React 19, TypeScript, strict mode) with `output: 'export'`.
  - Every route is prerendered, with `generateStaticParams` and `dynamicParams = false` on the
    dynamic routes.
  - Data downloads are static route handlers (`export const dynamic = 'force-static'`), emitted as
    files.
- **Tailwind CSS v4** (CSS-first `@theme` in `src/app/globals.css`), **Lucide** icons,
  **Fuse.js** for fuzzy search and **React Flow** (`@xyflow/react`) for the graph.
- **No server and no database.** All content is TypeScript data compiled into the build. The
  client fetches only `/data/search-index.json`, for the search palette.

```
src/
  app/                     routes (see below) and /data/* route handlers
  components/              UI; graph/ holds the React Flow parts
  data/
    tiers.ts, categories.ts, sources.ts   reference data
    entities/*.ts          entity records, one file per group of category bands
    define.ts              defineEntity(): fills defaults and collects cited source ids
    atlas.ts               combines seeded records with imported labels → ENTITIES
    generated/source-labels.json          importer output (empty until imported)
    queries.ts, exports.ts, page-citations.ts
  lib/                     pure logic, unit-tested: search, filters, evidence, graph rules and
                           layout, citations, CSV, coverage, validation, importer, prefs, submissions
scripts/                   CLI tools (validate, import, link checks, PDF export, static server)
tests/unit, tests/e2e      Vitest and Playwright
data/source/               editors' working copies of the source files (not published)
```

### Routes

| Route | Purpose |
| --- | --- |
| `/` | Overview, the five kinds of statement, tiers, bands and research status. |
| `/map/` | Original SVG pyramid: tier and band filtering, plus a source-map view / evidence view toggle. Mobile gets an accordion with search. |
| `/entities/` | Searchable, filterable index. Filters for tier, band, evidence status, presence, type, geography and period. Sorts alphabetically, chronologically or by source coverage. State is kept in the URL. |
| `/entities/[slug]/` | Dossier: source-map claim, independent assessment, verified facts, evidenced connections, claims shown separately, timeline, footnoted sources, editorial TODOs and a correction form. |
| `/categories/`, `/categories/[slug]/` | Category bands. |
| `/connections/` | Relationship graph with evidence-class toggles, node → dossier and a "Why is this connected?" drawer. Has a list mode, which is the only mode on small screens, and SVG/PNG export. |
| `/timeline/` | Dated events. Documented and claimed dates are kept apart. |
| `/sources/` | Bibliography with type filter and "cited by" links. |
| `/methodology/`, `/about/` | Evidence rules, relationship types, attribution and independence. |
| `/review/` | Source-coverage dashboard, editorial review queue and reader corrections on this device. |
| `/print/` | Print hub: complete atlas, per-category reports and per-entity dossiers. |

### Graph rules

- `src/lib/graph.ts` builds the graph from entity `connections`. `checkEdgeRule` rejects any edge
  that has no source, has an unknown target, or has an evidence class not allowed for its type.
  Claim types such as `alleged-control` can only be `source-map` or `disputed`. Every rule has a
  unit test.
- Visual language:
  - solid green: documented;
  - dashed blue: historical or scholarly;
  - dotted amber: claimed by the source map only;
  - red outline: disputed or unsupported.
- The tier "spine" (Aether → … → Bronze) is drawn as a source-map claim.
- A record is linked to a tier only when the tier comes from imported source data.
- Edge sentences describe the relationship type and never imply direction of control.
- The layout is deterministic, so exports are reproducible.

## Data model

The full schema is in `src/lib/types.ts`. Key points:

- **Five kinds of statement** stay in separate fields:
  - `sourceMapClaim` (attributed to the mapmaker);
  - documented fields with citations (`historicalBackground`, `foundingDate`, `founder`,
    `headquarters`, `leadership`, `legalStatus`);
  - interpretation (`evidenceStatus: 'interpretive'`);
  - `independentAssessment`;
  - `unresolvedReason` and `candidateReadings`.
- **Evidence status**, record level: `documented | interpretive | disputed | unverified | unresolved`.
- **Edge evidence**: `documented | scholarly | source-map | disputed`. Each edge has a precise
  `relationshipType` (`src/lib/relationships.ts`), a description and at least one source.
- **Spelling.**
  - `sourceSpelling` preserves the poster's spelling exactly and is never corrected.
  - `sourceSpellingVerified` records whether it has been checked against the poster.
  - `canonicalName` and `aliases` hold standard forms.
- **Provenance.**
  - `sourceMapPresence` is `brief-confirmed`, `source-data` or `unverified`.
  - `tierBasis` is `source-data`, `tier-definition` or `pending`.
- **Citations.**
  - Prose fields cite inline with `[^source-id]` markers, which render as numbered footnotes.
  - `defineEntity()` collects every cited id into `sources`.
  - Validation fails on an unknown id. It also fails when background text has no citation, unless
    the record is unresolved.
- **Sources** (`src/data/sources.ts`) are typed as one of `primary`, `official`, `legal`,
  `academic`, `reference`, `journalism`, `creator`, `claimant` or `editorial`.
  - `claimant` sources document what contested authors assert. They are never evidence that it is
    true.
  - A documented record or edge must cite at least one evidence-grade source.
  - Dates are recorded as known and never guessed. `accessed` stays `null` until an editor opens
    the URL.
- `lastReviewed` and `editorialTodos` are kept on every record.

### Adding or editing a record

1. Add it to the right file in `src/data/entities/` with `defineEntity({...})`. Use the `fact()`,
   `link()` and `ev()` helpers.
2. Add any new sources to `src/data/sources.ts`.
3. Run `npm run validate:data`. It reports, among other things:
   - duplicate ids, names and aliases;
   - missing citations;
   - unknown sources;
   - edges without sources;
   - evidence classes not allowed for a relationship type;
   - duplicate or symmetric edges;
   - records that cite only editorial material.
4. Never add a founder, leader, member, date, headquarters, quote or URL that you cannot cite. If
   research is incomplete, say so in `editorialTodos` and keep the uncertainty visible.

**Sensitive subjects.** Some labels have been used in antisemitic, racist or otherwise hateful
conspiracy narratives. Those records carry a `sensitivityNote`, and the claims are attributed as
quotations. Jewish identity, Zionism, the State of Israel and particular political organisations
are distinct and must never be treated as interchangeable.

## Editorial workflow

### Importing the label list

```bash
cp /path/to/atlas-data.json data/source/atlas-data.json
npm run import:atlas-data -- --dry-run --verbose   # review matches before writing
npm run import:atlas-data                          # writes src/data/generated/source-labels.json
npm run validate:data && npm run build
```

`src/lib/import-labels.ts` handles the import.

- **Format.** The importer does not assume a fixed JSON shape.
  - It collects label strings from arrays and from `label`, `name`, `title`, `text`, `term`,
    `entity` and `sourceSpelling` keys.
  - It skips URLs, colours, ids and descriptions.
  - It infers the tier from the path (`bronze`, `silver`, `gold`, `tektite`, `aether`) or a `tier`
    field, and the category from parent keys.
- **Matching.** Labels are matched to records by normalised name, alias, source spelling and
  canonical name. "Skull & Bones" matches "Skull and Bones".
- **Matched labels:**
  - presence becomes `source-data`;
  - the exact poster spelling is stored as verified;
  - the poster's tier is applied with basis `source-data`;
  - the "verify presence" TODO is removed.
- **Unmatched labels** become `unresolved` stub records in the "Unresolved labels" band. Each stub
  has a reason, an editorial TODO and any candidate matches. Stubs are never filled in
  automatically.
- **Duplicates and conflicts.**
  - A repeated label (for example "CFR" alongside "Council on Foreign Relations") adds a TODO to
    the existing record instead of creating a second record.
  - Conflicts between a seeded tier and the poster's tier are listed, so an editor can review them.

`tests/fixtures/atlas-data.sample.json` is a **synthetic** fixture for the importer tests. It is
not real poster data.

### Checking sources

1. On a networked machine, run `npm run check:links`. Read `reports/link-check-<date>.json`.
2. Open each URL, confirm it supports what is cited, then set `accessed: 'YYYY-MM-DD'` in
   `src/data/sources.ts`. The validator rejects malformed dates. It warns on `http://` URLs and on
   duplicate URLs.
3. Fix or replace dead links. Never invent a replacement URL.

### Review queue

`/review/` lists:
- records with open TODOs, by priority: stubs, sensitive and unresolved records first; then
  disputed and unverified records; then the rest;
- per-band source coverage;
- the completeness checklist.

Update `lastReviewed` when you review a record.

### Reader corrections

Every dossier has a **"Report an error / Suggest a source"** form, and `/review/` has a general
one.

- Submissions are stored **only in the reader's own browser** (`localStorage`) with status
  `pending-review`. They are never shown on public pages.
- On `/review/`, a reader can export their notes as JSON to send in, or delete them.
- If `NEXT_PUBLIC_SUBMISSIONS_URL` is set at build time, the form also offers a link to a
  pre-filled issue in your tracker, for example a GitHub "new issue" URL. Editors review those
  before anything changes. Nothing is published automatically.

## Exports

| Export | Where |
| --- | --- |
| Entities (JSON, CSV) | `/data/entities.json`, `/data/entities.csv` (UTF-8 with BOM; spreadsheet formula injection is neutralised) |
| Sources, connections (JSON) | `/data/sources.json`, `/data/connections.json` |
| Overview diagram (SVG) | `/data/atlas-overview.svg`, an original layout of the documented network |
| Filtered graph (SVG, PNG) | "SVG" and "PNG" buttons on `/connections/`, which export what is currently shown |
| Dossier, category report, complete atlas (print/PDF) | `/print/…` views. Print from the browser, or generate PDFs as below. |

The JSON, SVG, PNG and print exports carry the attribution and disclaimer. The CSV is plain
tabular data with no room for them, so cite the atlas and the source map when you reuse it. The print views include citations,
last-reviewed dates, a table of contents, an index of names, aliases and source spellings, and a
bibliography.

```bash
npm run build
npm run export:pdf                         # all PDFs
npm run export:pdf -- --only atlas,categories
```

PDFs are written to `out/exports/pdf/`, together with a `manifest.json` that `/print/` reads to
list them. Each PDF is A4 and tagged, with an outline and page-numbered footers. The complete
atlas currently runs to about 470 pages. Run the export before deploying if you want PDFs online.

## Testing and quality checks

- **Unit tests** (`tests/unit`, Vitest) cover:
  - search ranking: an exact alias such as "CFR" beats fuzzy matches;
  - filters, sorting and URL round-trips;
  - evidence classification and the graph edge rules;
  - citation parsing, CSV escaping, the importer, preferences, submissions, coverage, the
    timeline and SVG export;
  - full data integrity.
- **End-to-end tests** (`tests/e2e`, Playwright) run against the built `out/`:
  - Desktop project:
    - navigation through every route;
    - the search palette (shortcuts, arrow keys, empty state) and explorer search;
    - filters, empty state and URL persistence;
    - the pyramid (mouse and keyboard) and the evidence view;
    - graph toggles, edge drawer, node → dossier, list mode and SVG export;
    - print and export;
    - reader corrections staying local.
  - Mobile project (Pixel 7): menu, tier accordion, list-only connections, the filter toggle and
    no horizontal overflow.
  - **axe-core** WCAG 2.x A/AA scans of the key pages at both sizes, plus the open search dialog.
- `check:internal-links` crawls every built page for broken links and anchors.

```bash
npm run build && npm run test:e2e
```

Playwright needs Chromium (`npx playwright install chromium` if it is not already available).

## Deployment

The site is fully static.

1. `npm run build`, and optionally `npm run export:pdf`.
2. Upload `out/` to any static host (GitHub Pages, Netlify, Cloudflare Pages, S3, nginx). URLs use
   trailing slashes (`/entities/freemasonry/`). `out/404.html` is the not-found page.
3. **Serve from the domain root.**
   - The search palette fetches `/data/search-index.json` from the root.
   - To host under a sub-path, set `basePath` in `next.config.ts` and update that fetch in
     `src/components/SearchPalette.tsx`.

## Accessibility, privacy and design notes

- **Accessibility.**
  - Semantic landmarks, a skip link and visible focus rings.
  - Keyboard operation of the pyramid, search, filters and graph: Enter on a focused node or
    edge, Esc closes the drawer.
  - The graph has a list alternative, and motion respects `prefers-reduced-motion`.
  - Colours meet WCAG AA, checked by the axe scans in the end-to-end suite.
  - Evidence is never shown by colour alone: line style, icons and labels carry it too.
- **Privacy.**
  - The only things stored locally are non-sensitive preferences (`wha:prefs:v1`: pyramid view,
    graph toggles and sort order) and the reader's own unsent correction notes
    (`wha:submissions:v1`).
  - No analytics, cookies or third-party requests at runtime.
- **Design.** A dark charcoal ground, warm gold accents and parchment reading panels. Display
  headings are serif and body text is sans. There is no occult or conspiracy iconography, and
  all diagrams are original. Print CSS switches to a light, ink-saving palette.
