// Lookup helpers only: all numerical values come from the ISO extraction.
// Regenerate iso286.json with npm run parse:iso286; see docs/tolerance-data.md.
import data from './iso286.json';

export const itGrades = [...new Set(data.widths.map(row => row.grade))];
export const maxNominal = Math.max(...data.records.map(row => row.up_to_mm));

export function itStep(nominal: number) {
  if (nominal <= 0 || !Number.isFinite(nominal)) return;
  const rows = data.widths.filter(row => nominal > row.over_mm && nominal <= row.up_to_mm);
  if (!rows.length) return;
  return {
    lower: rows[0].over_mm,
    upper: rows[0].up_to_mm,
    width(grade: string): number | undefined {
      return rows.find(row => row.grade === grade)?.width_um;
    },
  };
}

/** Reference width in µm; class applicability is determined by zone records separately. */
export function standardTolerance(nominal: number, grade: string): number | undefined {
  return itStep(nominal)?.width(grade);
}
