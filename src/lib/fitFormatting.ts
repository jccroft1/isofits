import { signed } from './fits';

export type DeviationUnit = 'µm' | 'mm';

export function formatDeviation(value: number, unit: DeviationUnit): string {
  return unit === 'µm'
    ? signed(value)
    : `${value > 0 ? '+' : value < 0 ? '−' : ''}${(Math.abs(value) / 1000).toFixed(4).replace(/0$/, '')}`;
}
