# ISO Fits 

A React + TypeScript site built with Vite, ready for GitHub Pages.

## ISO 286 coverage

The calculator uses generated extraction data from all 32 ISO 286-2 tables: reference widths and tabulated A–ZC hole / a–zc shaft classes, including H/JS and h/js grades 1–18. Nominal sizes are greater than zero and up to 3,150 mm; available grades and size ranges vary by position. Availability follows validated table intervals and footnotes, not extrapolated formulas. Blank or unresolved cells and IT01/IT0 fit classes remain unavailable. The data is not visually certified; see [extraction documentation](docs/iso286-extraction.md) for coverage, corrections and the withheld za11 source inconsistency.

Regenerate `src/lib/data/iso286.json` with `npm run parse:iso286` after [extracting the source PDFs](docs/iso286-extraction.md). Builds use the generated file directly; there are no legacy data or formula fallbacks.

See [tolerance data sources and coverage](docs/tolerance-data.md) for the reference tables and applicability limits.

Run `npm test` to check the calculation tables, boundaries and formatting.

## Run locally

Requires Node.js 22.12+ (Node.js 22 LTS recommended).

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Edit `src/main.tsx` to change the page and `src/style.css` to change its styles.

## Type-check and build locally

```sh
npm run typecheck
npm run build
npm run preview
```

The build runs strict TypeScript checking before bundling. The production site is generated in `dist/`.
