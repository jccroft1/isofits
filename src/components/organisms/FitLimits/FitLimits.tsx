import './FitLimits.css';
import type { FitResult, ToleranceZone } from '../../../lib/fits';
import { formatDeviation } from '../../../lib/fitFormatting';
import type { DeviationUnit } from '../../../lib/fitFormatting';
import Icon from '../../atoms/Icon/Icon';

type LimitsRow = [label: string, format: (zone: ToleranceZone) => string, unit: string];

interface FitLimitsProps {
  result: FitResult;
  holeClass: string;
  shaftClass: string;
  unit: DeviationUnit;
  copyStatus: string;
  onCopy: () => void;
}

export default function FitLimits({ result, holeClass, shaftClass, unit, copyStatus, onCopy }: FitLimitsProps) {
  const rows: LimitsRow[] = [
    ['Maximum size', z => (result.nominal + z[1] / 1000).toFixed(4).replace(/0$/, ''), 'mm'],
    ['Minimum size', z => (result.nominal + z[0] / 1000).toFixed(4).replace(/0$/, ''), 'mm'],
    ['Upper deviation', z => formatDeviation(z[1], unit), unit],
    ['Lower deviation', z => formatDeviation(z[0], unit), unit],
    ['Tolerance width', z => formatDeviation(z[1] - z[0], unit).replace('+', ''), unit],
  ];

  return (
    <section className="panel limits-panel">
      <div className="panel-heading"><h2>Limits & deviations</h2><button className="text-button" onClick={onCopy}><Icon name="copy" />Copy results</button></div>
      <div className="limits-scroll">
        <table className="limits-table">
          <thead><tr><th>Dimension</th><th><span className="dot hole-dot" />Hole {holeClass}</th><th><span className="dot shaft-dot" />Shaft {shaftClass}</th></tr></thead>
          <tbody>
            {rows.map(([label, format, u]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                {[result.hole, result.shaft].map((z, i) => <td key={i}>{format(z)} <small>{u}</small></td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="copy-status" role="status">{copyStatus}</div>
    </section>
  );
}
