# Local ISO 286 PDF extraction

Run from the repository root:

```sh
npm run extract:iso286
npm run parse:iso286
```

Extraction requires Node.js and `pdftotext` on PATH (Xpdf or Poppler). Set
`PDFTOTEXT` to the executable's full path if needed. Paths are resolved relative
to the repository, not the shell's working directory.

Inputs:

- `data/docs/ISO 286-1 2010.pdf`
- `data/docs/ISO 286-2 2010.pdf`
- `data/docs/ISO 286-2 2010 AC 2013_en.pdf`

Scripts live in `data/scripts/`, with shared parsing logic in
`data/scripts/lib/`. PDFs and generated raw/audit data are ignored by Git.

## Extraction outputs

Under `data/raw/`:

- `basis.txt`, `standard.txt`, `corrigendum.txt`: layout-preserving UTF-8 text,
  with form-feed page separators.
- `<document>/pages/001.txt`, etc.: individual PDF pages.
- `standard/tables/01.txt` through `32.txt`: whole pages containing table
  headings, including continuation pages, units, captions and footnotes.
- `manifest.json`: input SHA-256 hashes, page counts, table titles/page mappings,
  replacement-character counts and extraction capabilities.
- `*.table-layout.txt`: alternative table-oriented text when supported by Xpdf.
- `*.bbox.html`: coordinates when supported by Poppler's `-bbox-layout`.

The supplied Part 1 has 46 PDF pages, Part 2 has 55 pages and all 32 numbered
tables, and the corrigendum has five pages. Page numbers in provenance are
**1-based PDF page indices**, not printed ISO page numbers. The PDFs are
text-based; OCR is not required. Extraction coverage is not visual certification.

Parsing requires Xpdf's `standard.table-layout.txt` and
`basis.table-layout.txt`. It deliberately does not fall back to ordinary layout
text, whose reading order displaces some rows. A Poppler-only installation can
extract text but needs a different coordinate-aware reader for parsing.

## Structured parsing and production generation

All **32 ISO 286-2 tables** are parsed:

| Tables | Contents |
| --- | --- |
| 1 | IT01, IT0 and IT1–IT18 reference widths |
| 2–5 | A/B/C, CD/D/E, EF/F and FG/G hole limits |
| 6–7 | H and JS hole limits |
| 8–9 | J/K and M/N hole limits |
| 10–13 | P, R, S and T/U hole limits |
| 14–16 | V/X/Y, Z/ZA and ZB/ZC hole limits |
| 17–21 | a/b/c, cd/d, e/ef, f/fg and g shaft limits |
| 22–23 | h and js shaft limits |
| 24–25 | j/k and m/n shaft limits |
| 26–29 | p, r, s and t/u shaft limits |
| 30–32 | v/x/y, z/za and zb/zc shaft limits |

Table coverage does **not** mean every position/grade/size combination is
available. Only validated tabulated records and explicitly authorized
basis-table calculations are emitted. IT01/IT0 remain reference widths only.
Blank cells, including Table 8's undefined J9 column, are inventoried, never
filled from other classes or treated as prohibitions. Footnotes recommending another class
at small sizes do not authorize silently substituting it.

Outputs:

- `src/lib/data/iso286.json`: **404 widths and 9,612 zone records** (7,282
  transcribed and 2,330 calculated), source/extraction hashes, units, interval
  convention and parsed table numbers. Commit this alongside parser changes.
  It is the calculator's sole numerical source; building needs no PDFs.
- `data/audit/audit.json`: the same data with full provenance, source tokens,
  PDF pages, line numbers and endpoint coordinates.
- `data/audit/validation-report.json`: checks, missing and unresolved cells,
  footnote exclusions, calculated records, notation normalizations and all
  11 numerical corrigendum corrections. No tables or corrections remain pending.

The original missing-cell inventory is retained separately from unresolved
missing cells, so calculated values are never misrepresented as transcriptions.
Unresolved source inconsistencies are separate from blank cells.

## Layouts and validation

The parser handles decimal commas, signed deviations, grouped thousands,
case-sensitive classes and `(over_mm, up_to_mm]` intervals. Table 1 and the
H/h/JS/js tables switch from µm to mm at IT12; other zone tables use µm throughout.
The unit switch is determined by grade, not the presence of a decimal comma.

Every table has declared columns and size-dependent availability. Endpoint
counts must match those declarations. Signed tables allow positive, negative
and zero limits. Explicit `±` cells in J7/j5/j6/j7 span both endpoint rows; the
lower row omits those cells. The original token, including the J7 footnote
marker, remains in the audit.

Tables 11–13 and 27–29 have continuation pages. Their rows are combined for
validation but retain page-local provenance. Exact table-specific size steps
are checked, including subdivisions such as (50, 65] and (65, 80], and coverage
ends at 500 or 3150 mm as appropriate. A missing, duplicate or displaced row
fails generation. Width validation finds the containing Table 1 main step for
each subdivision. All emitted limits must be finite, ordered, match their IT
width and have non-overlapping intervals within each class.

For Tables 4/5/21, the first complete row establishes page-local column bands;
subsequent endpoints must remain in their declared bands. Fixed bands remain
disabled for other layouts: Xpdf displaces some fine-grade cells, and Table 20
shifts f10 and fg7 in the first row. Coordinates, endpoint counts, numerical
notation and IT widths are still validated. The copyright watermark is replaced
with spaces wherever it interrupts a row, preserving character offsets.

### Applicability footnotes

Explicit restrictions are parsed and audited separately from blank cells:

- H: IT14–18 excluded at sizes ≤1 mm.
- JS/h/js: IT14–16 excluded at sizes ≤1 mm.
- A/B and a/b: all tabulated grades excluded at sizes ≤1 mm; C/c unaffected.
- N9–N11: excluded at sizes ≤1 mm; other M/N classes unaffected.

Restricted first intervals start at 1 mm, not 3 mm. Missing or changed required
footnotes stop generation.

### Calculated blanks

Eight IT17/18 H/h/JS/js cells are absent from the first extracted rows. ISO
286-2 clause 6.1 permits calculation using ISO 286-1. Part 1 Table 1 supplies
IT17 = 1000 µm and IT18 = 1400 µm; Tables 2/4 supply H/h zero anchors and JS/js
symmetry. All 404 Part 1 widths must agree with Part 2 before calculation.

- H: `[0, IT]`; h: `[-IT, 0]`; JS/js: `[-IT/2, +IT/2]`.
- H17/H18 start above 1 mm according to the H footer. The other calculated
  first intervals remain (0, 3]; their footers restrict IT14–16 only.

Calculated records retain `source.kind: calculated`, original blank-cell
locations, clause authorization, formulas and Part 1 rule/width provenance.
Part 1 Tables 2–5 are also parsed for fundamental deviations and Table 3 delta
values. Blank Part 2 cells are filled using the applicable endpoint direction,
grade-specific column and delta rule, including the M6 exception in Table 2
footnote b. Only explicitly supplied basis values are used: no interpolation,
extrapolation or substitution from another class. Existing extracted records
are never overwritten, and source inconsistencies such as za11 are not repaired.

Basis rows are validated for contiguous size steps. Vertically merged entries
may be centred on a later row, but extend only within their Table 1 main size
band. Original missing intervals are subdivided where fundamental deviations
change, and resolved only if every subdivision is calculable. The current run
resolves **1,488 of 2,552 original missing cells**, leaving **1,064 unresolved**;
subdivision means calculated-record counts differ from resolved-cell counts.
The original eight calculations are included in these totals.

All **8,990 comparable size subdivisions** of existing records are checked
against basis-calculated endpoints, not just IT widths. Generation fails on a
disagreement. Two basis intervals, (18, 24] and (24, 30], have differing EF/ef
magnitudes (+28 versus −25 µm); affected blanks remain unresolved pending
source review, with both source rows retained in `basisIssues`. No numerical
correction is inferred. Fine-mechanism positions beyond the basis tables'
explicit coverage remain unresolved.

### Corrections and unresolved cells

All 11 supplied numerical corrigendum corrections assert their original
endpoints before applying a change. Figure corrections are not numerical patches.

One corrigendum wording needs explicit signed interpretation: S9 at (100, 120]
says “165 → 166” without minus signs. The source cell is −165; the parser applies
**−165 → −166**, retaining the table's negative direction and giving the required
IT9 width of 87 µm. This interpretation is documented on the correction record.

One uncorrected source inconsistency is **withheld**: za11 at (225, 250] has
extracted endpoints +820/+1100, giving 280 µm rather than Table 1's IT11 width of
290 µm. The observed endpoints are asserted and retained in `unresolvedCells`;
no replacement value is guessed. This is not a missing extracted cell.

JS/js plus or unsigned magnitudes are normalized to explicit symmetric `±`
notation, with each original/normalized token and location audited separately
from the official corrigendum. Malformed magnitudes and negative JS/js notation
are not normalized. The current extraction needs four notation normalizations.

## Parser structure and tests

- `iso286-tables.mjs`: source-specific registry, columns, layouts, availability,
  units, exact size steps, footnote patterns and supported table list.
- `iso286-layout.mjs`: located row/token extraction, grouped numeric spans,
  watermark cleanup, endpoint mapping and optional physical column bands.
- `iso286-zones.mjs`: signs, units, symmetry, zero anchors, footnotes and
  missing-cell interpretation.
- `iso286-basis.mjs`: Part 1 Tables 2–5, merged fundamental-deviation cells,
  delta formulas, cross-document endpoint checks and audited blank filling.
- `iso286-parser.mjs`: orchestration, corrections, unresolved source-cell audit,
  authorized blank-cell derivation and numerical validation. `parseZones`
  defaults to all zone tables; an optional spec list supports focused fixtures.

Each located cell has `token`, `rawToken`, `rawLine`, a 1-based line number and
0-based, end-exclusive `start`/`end` character offsets. Grouped thousands retain
the original span even when the interpreted token is joined.

```sh
npm test
npm run build
```

Synthetic parser tests cover each layout and all additional table specifications,
continuations, subdivisions, sparse columns, units, signs, symmetric cells,
footnotes, correction assertions and failure cases. Production tests exercise
committed data without copyrighted inputs. When local extractions exist, an
integration test compares production with a fresh all-table parse.

## Remaining scope and licensing

All Part 2 tables are covered, but the data is **not visually certified** and
unresolved/blank cells remain unavailable. Part 1 Tables 1–5 are consumed, but
calculations are limited to existing Part 2 missing-cell inventory and explicit
basis values. Undefined grades, positions without basis values and flagged
basis discrepancies are not filled. No Part 1 corrigendum has been supplied.

Raw/audit files remain local because the PDFs carry reproduction/networking
restrictions. Production JSON contains extracted numerical tables: confirm
licence permissions before distributing it or the PDFs. Source PDFs are not
added to Git by this workflow.
