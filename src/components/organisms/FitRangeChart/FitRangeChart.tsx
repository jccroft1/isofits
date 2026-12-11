import './FitRangeChart.css';
import type { FitResult } from '../../../lib/fits';
import { formatDeviation } from '../../../lib/fitFormatting';
import type { DeviationUnit } from '../../../lib/fitFormatting';

interface FitRangeChartProps {
  result: FitResult;
  unit: DeviationUnit;
}

export default function FitRangeChart({ result, unit }: FitRangeChartProps) {
  const { min, max, type } = result;
  // Four intervals per side, with a rounded step and room beyond the endpoints.
  // Keep the tick count fixed even for coarse tolerance grades.
  const rawStep = Math.max(Math.abs(min), Math.abs(max), 1) * 1.15 / 4;
  const power = 10 ** Math.floor(Math.log10(rawStep));
  const step = [1, 2, 2.5, 5, 10].find(value => value * power >= rawStep)! * power;
  const halfRange = step * 4;
  const x = (value: number) => 360 + value / halfRange * 300;
  const label = (value: number) => formatDeviation(value, unit);
  const description = `${type} fit: ${label(min)} to ${label(max)} ${unit}. Negative = interference, positive = clearance.`;

  return (
    <section className="panel fit-range-panel">
      <div className="panel-heading">
        <div><h2>Fit range</h2><p>{type} fit · Hole minus shaft ({unit})</p></div>
      </div>
      <svg className="fit-range-chart" viewBox="0 0 720 160" role="img" aria-label={description} xmlns="http://www.w3.org/2000/svg">
        <g fontFamily="system-ui, sans-serif" fontSize="12" fill="var(--text-secondary)">
          {Array.from({ length: 9 }, (_, i) => {
            const value = (i - 4) * step;
            return (
              <g key={i}>
                <line x1={x(value)} x2={x(value)} y1="50" y2="94" stroke="var(--divider)" />
                <text x={x(value)} y="37" textAnchor="middle">{label(value)}</text>
              </g>
            );
          })}
          <line x1="60" x2="660" y1="72" y2="72" stroke="var(--chart-zero)" />
          {min < 0 && <rect className="fit-range-negative" x={x(min)} y="60" width={x(Math.min(max, 0)) - x(min)} height="24" rx="3" />}
          {max > 0 && <rect className="fit-range-positive" x={x(Math.max(min, 0))} y="60" width={x(max) - x(Math.max(min, 0))} height="24" rx="3" />}
          <line x1="360" x2="360" y1="48" y2="96" stroke="var(--text)" strokeWidth="2" />
          <text x="60" y="125">Minimum: {label(min)} {unit}</text>
          <text x="660" y="125" textAnchor="end">Maximum: {label(max)} {unit}</text>
        </g>
      </svg>
      <p className="fit-range-note">Negative = interference · Positive = clearance</p>
    </section>
  );
}
