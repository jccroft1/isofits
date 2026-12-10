import './ToleranceChart.css';
import type { RefObject } from 'react';
import type { FitResult, ToleranceZone } from '../../../lib/fits';
import { formatDeviation } from '../../../lib/fitFormatting';
import type { DeviationUnit } from '../../../lib/fitFormatting';
import Icon from '../../atoms/Icon/Icon';

type ChartZone = [zone: ToleranceZone, x: number, cls: string, kind: 'hole' | 'shaft', color: string];

interface ToleranceChartProps {
  result: FitResult;
  holeClass: string;
  shaftClass: string;
  unit: DeviationUnit;
  svgRef: RefObject<SVGSVGElement | null>;
  onDownload: () => void;
}

export default function ToleranceChart({ result, holeClass, shaftClass, unit, svgRef, onDownload }: ToleranceChartProps) {
  const { hole, shaft } = result;
  const low = Math.min(...hole, ...shaft, 0);
  const high = Math.max(...hole, ...shaft, 0);
  const span = high - low;
  const y = (v: number) => 52 + (high + span * .22 - v) / (span * 1.44) * 240;
  const label = (v: number) => formatDeviation(v, unit);
  const zones: ChartZone[] = [[hole, 190, holeClass, 'hole', 'var(--chart-hole)'], [shaft, 430, shaftClass, 'shaft', 'var(--chart-shaft)']];

  return (
    <section className="panel chart-panel">
      <div className="panel-heading">
        <div><h2>Tolerance zones</h2><p>Deviations from the nominal size</p></div>
        <button className="text-button" onClick={onDownload}><Icon name="download" /><span>Export SVG</span></button>
      </div>
      <svg ref={svgRef} className="tolerance-chart" viewBox="0 0 720 360" role="img" aria-label={`Tolerance zones for ${holeClass} hole and ${shaftClass} shaft, relative to nominal size in ${unit}`} xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="hole-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="var(--chart-hole-fill)" /><line y2="7" stroke="var(--chart-hole-hatch)" strokeWidth="2" /></pattern>
          <pattern id="shaft-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="var(--chart-shaft-fill)" /><line y2="7" stroke="var(--chart-shaft-hatch)" strokeWidth="2" /></pattern>
        </defs>
        <rect width="720" height="360" fill="var(--surface)" />
        <g fontFamily="system-ui, sans-serif" fontSize="12" fill="var(--chart-label)">
          {[0, .25, .5, .75, 1].map(t => {
            const v = high - span * t;
            return <g key={t}><line x1="70" x2="665" y1={y(v)} y2={y(v)} stroke="var(--divider)" /><text x="54" y={y(v) + 4} textAnchor="end">{label(Number(v.toFixed(2)))}</text></g>;
          })}
          <line x1="70" x2="665" y1={y(0)} y2={y(0)} stroke="var(--chart-zero)" strokeDasharray="5 5" />
          <text x="663" y={y(0) - 9} textAnchor="end" fontSize="11">Nominal size · 0</text>
          {zones.map(([zone, x, cls, kind, color]) => (
            <g key={kind}>
              <rect x={x} y={y(zone[1])} width="110" height={y(zone[0]) - y(zone[1])} rx="3" fill={`url(#${kind}-hatch)`} stroke={color} strokeWidth="1.5" />
              <text x={x + 122} y={y(zone[1]) + 4} fill={color} fontWeight="600">{label(zone[1])}</text>
              <text x={x + 122} y={y(zone[0]) + 4} fill={color} fontWeight="600">{label(zone[0])}</text>
              <text x={x + 55} y="327" textAnchor="middle" fill="var(--text)" fontWeight="600">{kind === 'hole' ? 'Hole' : 'Shaft'} {cls}</text>
            </g>
          ))}
          <text x="25" y="26" fontSize="11">{unit}</text>
        </g>
      </svg>
      <div className="chart-footer">
        <span><i className="legend-square hole-square" />Hole tolerance</span>
        <span><i className="legend-square shaft-square" />Shaft tolerance</span>
        <span className="scale-note">Zones shown to scale</span>
      </div>
    </section>
  );
}
