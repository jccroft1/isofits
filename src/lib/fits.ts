import data from './data/iso286.json';
import { maxNominal } from './data/it-widths';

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

const classes = (feature: string) => [...new Set(data.records
  .filter(row => row.feature === feature).map(row => row.class))]
  .sort((a, b) => {
    const position = (cls: string) => cls.replace(/\d+$/, '');
    return position(a).localeCompare(position(b), 'en') || Number(a.match(/\d+$/)![0]) - Number(b.match(/\d+$/)![0]);
  });

export const holeClasses = classes('hole');
export const shaftClasses = classes('shaft');

const validNominal = (n: number) => Number.isFinite(n) && n > 0 && n <= maxNominal;
const findRecord = (nominal: number, cls: string, hole: boolean) => data.records.find(row =>
  row.feature === (hole ? 'hole' : 'shaft') && row.class === cls &&
  nominal > row.over_mm && nominal <= row.up_to_mm);

export function availableClasses(nominal: string | number, hole: boolean): string[] {
  const n = Number(nominal);
  if (!validNominal(n)) return [];
  return (hole ? holeClasses : shaftClasses).filter(cls => findRecord(n, cls, hole) !== undefined);
}

export function calculate(
  nominal: string | number,
  holeClass: string,
  shaftClass: string,
): FitResult {
  const n = Number(nominal);
  if (!validNominal(n)) {
    throw new Error(`Enter a nominal size greater than 0 and up to ${maxNominal} mm.`);
  }

  const record = (cls: string, hole: boolean) => {
    if (!(hole ? holeClasses : shaftClasses).includes(cls)) {
      throw new Error('Unsupported tolerance class.');
    }
    const result = findRecord(n, cls, hole);
    if (!result) throw new Error(`${cls} is not defined at ${n} mm in the reference tables.`);
    return result;
  };
  const holeRecord = record(holeClass, true);
  const shaftRecord = record(shaftClass, false);
  const hole: ToleranceZone = [holeRecord.lower_um, holeRecord.upper_um];
  const shaft: ToleranceZone = [shaftRecord.lower_um, shaftRecord.upper_um];

  if (n + Math.min(hole[0], shaft[0]) / 1000 <= 0) {
    throw new Error(
      'This combination produces a nonpositive size. Increase the nominal dimension.',
    );
  }

  // Remove binary floating-point noise without discarding tabulated precision.
  const min = Number((hole[0] - shaft[1]).toFixed(2));
  const max = Number((hole[1] - shaft[0]).toFixed(2));

  return {
    nominal: n,
    hole,
    shaft,
    min,
    max,
    type: min >= 0 ? 'Clearance' : max <= 0 ? 'Interference' : 'Transition',
    step: [Math.max(holeRecord.over_mm, shaftRecord.over_mm), Math.min(holeRecord.up_to_mm, shaftRecord.up_to_mm)],
  };
}

export const signed = (value: number): string =>
  `${value > 0 ? '+' : value < 0 ? '−' : ''}${Math.abs(value)}`;
