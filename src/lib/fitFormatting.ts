import { signed } from './fits';
import type { FitResult } from './fits';

export type DeviationUnit = 'µm' | 'mm';

export function formatSize(nominal: number, deviation: number): string {
  return (nominal + deviation / 1000).toFixed(5).replace(/0{1,2}$/, '');
}

export function fitMetrics(result: FitResult): [label: string, value: number][] {
  if (result.type === 'Clearance') {
    return [['Minimum clearance', result.min], ['Maximum clearance', result.max]];
  }

  if (result.type === 'Interference') {
    return [['Minimum interference', Math.abs(result.max)], ['Maximum interference', Math.abs(result.min)]];
  }

  return [['Maximum clearance', result.max], ['Maximum interference', Math.abs(result.min)]];
}

export function formatMagnitude(value: number, unit: DeviationUnit): string {
  return formatDeviation(Math.abs(value), unit).replace(/^\+/, '');
}

export function formatDeviation(value: number, unit: DeviationUnit): string {
  return unit === 'µm'
    ? signed(value)
    : `${value > 0 ? '+' : value < 0 ? '−' : ''}${(Math.abs(value) / 1000).toFixed(5).replace(/0{1,2}$/, '')}`;
}
