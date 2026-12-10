// Reference subset from docs/amesweb_iso286_guide.md, sections 4–5.
// All deviations are micrometres. Do not extrapolate unsupported classes.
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

const widths = [
  [4, 6, 10, 14, 25, 40, 60],
  [5, 8, 12, 18, 30, 48, 75],
  [6, 9, 15, 22, 36, 58, 90],
  [8, 11, 18, 27, 43, 70, 110],
  [9, 13, 21, 33, 52, 84, 130],
  [11, 16, 25, 39, 62, 100, 160],
  [13, 19, 30, 46, 74, 120, 190],
  [15, 22, 35, 54, 87, 140, 220],
  [18, 25, 40, 63, 100, 160, 250],
  [20, 29, 46, 72, 115, 185, 290],
  [23, 32, 52, 81, 130, 210, 320],
  [25, 36, 57, 89, 140, 230, 360],
  [27, 40, 63, 97, 155, 250, 400],
];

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

export const holeClasses = [
  'H6', 'H7', 'H8', 'H9', 'H10', 'H11',
  'G7',
  'F7', 'F8',
  'E9',
  'D10', 'D9',
  'JS6', 'JS7',
];

export const shaftClasses = [
  'h5', 'h6', 'h7', 'h8', 'h9', 'h10', 'h11',
  'g5', 'g6',
  'f6', 'f7', 'f8',
  'e8', 'e9',
  'd9', 'd10', 'd11',
  'js6', 'js7',
  'k6', 'm6', 'n6', 'p6',
];

function zone(index: number, cls: string, hole: boolean): ToleranceZone {
  if (!(hole ? holeClasses : shaftClasses).includes(cls)) {
    throw new Error('Unsupported tolerance class.');
  }

  const match = cls.match(/^([a-z]+)(\d+)$/i);

  if (!match) {
    throw new Error('Unsupported tolerance class.');
  }

  const [, position, grade] = match;
  const width = widths[index][Number(grade) - 5];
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
  const hole = zone(index, holeClass, true);
  const shaft = zone(index, shaftClass, false);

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
    step: [bounds[index - 1] || 0, bounds[index]],
  };
}

export const signed = (value: number): string =>
  `${value > 0 ? '+' : value < 0 ? '−' : ''}${Math.abs(value)}`;
