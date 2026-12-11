import chart from './data/machiningcharts-iso286.json';
import { itWidths } from './data/it-widths';
export type ToleranceZone = [lower: number, upper: number];

export interface FitResult {
  nominal: number;
  hole: ToleranceZone;
  shaft: ToleranceZone;
  min: number;
  max: number;
  type: 'Clearance' | 'Interference' | 'Transition';
  step: [lower: number, upper: number];
}

export const bounds = [3, 6, 10, 18, 30, 50, 80, 120, 180, 250, 315, 400, 500];

type ChartRow = Record<string, number | null>;
const chartRows: ChartRow[] = chart.rows;
const chartClasses = chart.columns
  .filter(column => column.endsWith('_lower_um'))
  .map(column => column.replace('_lower_um', ''));
const grades = Array.from({ length: 18 }, (_, i) => i + 1);
const centeredClasses = (positions: string[]) =>
  positions.flatMap(position => grades.map(grade => `${position}${grade}`));
const sortClasses = (classes: string[]) => [...new Set(classes)].sort((a, b) =>
  a.localeCompare(b, 'en', { numeric: true }));

const offsets = [
  [-20, -14, -6, -2, 0, 2, 4, 6],
  [-30, -20, -10, -4, 1, 4, 8, 12],
  [-40, -25, -13, -5, 1, 6, 10, 15],
  [-50, -32, -16, -6, 1, 7, 12, 18],
  [-65, -40, -20, -7, 2, 8, 15, 22],
  [-80, -50, -25, -9, 2, 9, 17, 26],
  [-100, -60, -30, -10, 2, 11, 20, 32],
  [-120, -72, -36, -12, 3, 13, 23, 37],
  [-145, -85, -43, -14, 3, 15, 27, 43],
  [-170, -100, -50, -15, 4, 17, 31, 50],
  [-190, -110, -56, -17, 4, 20, 34, 56],
  [-210, -125, -62, -18, 4, 21, 37, 62],
  [-230, -135, -68, -20, 5, 23, 40, 68],
];

export const holeClasses = sortClasses([
  ...chartClasses.filter(cls => /^[A-Z]/.test(cls)),
  ...centeredClasses(['H', 'JS']),
  'H6', 'H7', 'H8', 'H9', 'H10', 'H11',
  'G7',
  'F7', 'F8',
  'E9',
  'D10', 'D9',
  'JS6', 'JS7',
]);

export const shaftClasses = sortClasses([
  ...chartClasses.filter(cls => /^[a-z]/.test(cls)),
  ...centeredClasses(['h', 'js']),
  'h5', 'h6', 'h7', 'h8', 'h9', 'h10', 'h11',
  'g5', 'g6',
  'f6', 'f7', 'f8',
  'e8', 'e9',
  'd9', 'd10', 'd11',
  'js6', 'js7',
  'k6', 'm6', 'n6', 'p6',
]);

function chartRow(nominal: number): ChartRow | undefined {
  return chartRows.find(row => nominal > row.over_mm! && nominal <= row.up_to_mm!);
}

export function availableClasses(nominal: string | number, hole: boolean): string[] {
  const classes = hole ? holeClasses : shaftClasses;
  const row = chartRow(Number(nominal));
  return classes.filter(cls => !chartClasses.includes(cls) ||
    (row !== undefined && row[`${cls}_lower_um`] !== null && row[`${cls}_upper_um`] !== null));
}

function zone(nominal: number, index: number, cls: string, hole: boolean): ToleranceZone {
  if (!(hole ? holeClasses : shaftClasses).includes(cls)) {
    throw new Error('Unsupported tolerance class.');
  }

  if (chartClasses.includes(cls)) {
    const row = chartRow(nominal);
    const lower = row?.[`${cls}_lower_um`];
    const upper = row?.[`${cls}_upper_um`];
    if (lower == null || upper == null) {
      throw new Error(`${cls} is not defined at ${nominal} mm in the reference tables.`);
    }
    return [lower, upper];
  }

  const match = cls.match(/^([a-z]+)(\d+)$/i);

  if (!match) {
    throw new Error('Unsupported tolerance class.');
  }

  const [, position, grade] = match;
  const width = itWidths[index][Number(grade) - 1];
  const p = position.toLowerCase();

  if (p === 'js') {
    return [-width / 2, width / 2];
  }

  if (p === 'h') {
    return hole ? [0, width] : [-width, 0];
  }

  if ('defg'.includes(p)) {
    const offset = offsets[index]['defg'.indexOf(p)];

    return hole ? [-offset, -offset + width] : [offset - width, offset];
  }

  const offset = offsets[index][4 + 'kmnp'.indexOf(p)];

  return [offset, offset + width];
}

export function calculate(
  nominal: string | number,
  holeClass: string,
  shaftClass: string,
): FitResult {
  const n = Number(nominal);

  if (!Number.isFinite(n) || n <= 0 || n > 500) {
    throw new Error('Enter a nominal size greater than 0 and up to 500 mm.');
  }

  const index = bounds.findIndex(upper => n <= upper);
  const hole = zone(n, index, holeClass, true);
  const shaft = zone(n, index, shaftClass, false);
  const row = chartRow(n)!;

  if (n + Math.min(hole[0], shaft[0]) / 1000 <= 0) {
    throw new Error(
      'This combination produces a nonpositive size. Increase the nominal dimension.',
    );
  }

  const min = hole[0] - shaft[1];
  const max = hole[1] - shaft[0];

  return {
    nominal: n,
    hole,
    shaft,
    min,
    max,
    type: min >= 0 ? 'Clearance' : max <= 0 ? 'Interference' : 'Transition',
    step: [row.over_mm!, row.up_to_mm!],
  };
}

export const signed = (value: number): string =>
  `${value > 0 ? '+' : value < 0 ? '−' : ''}${Math.abs(value)}`;
