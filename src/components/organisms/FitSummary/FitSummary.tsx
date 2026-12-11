import './FitSummary.css';
import type { FitResult } from '../../../lib/fits';
import { fitMetrics, formatMagnitude } from '../../../lib/fitFormatting';
import type { DeviationUnit } from '../../../lib/fitFormatting';

interface FitSummaryProps {
  result: FitResult;
  nominal: string;
  holeClass: string;
  shaftClass: string;
  unit: DeviationUnit;
}

function getFitDescription(result: FitResult): string {
  if (result.type === 'Clearance') {
    if (result.min === 0) {
      return 'Line-to-line contact is possible. No interference.';
    }
    return 'The shaft is always smaller than the hole.';
  }

  if (result.type === 'Transition') {
    return 'Either clearance or interference is possible.';
  }

  if (result.max === 0) {
    return 'Line-to-line contact is possible. No positive clearance.';
  }

  return 'The shaft is always larger than the hole.';
}

export default function FitSummary({ result, nominal, holeClass, shaftClass, unit }: FitSummaryProps) {
  const description = getFitDescription(result);
  const metrics = fitMetrics(result);

  return (
    <section className="panel result-summary">
      <div className="summary-heading">
        <div>
          <div className="eyebrow">YOUR FIT DESIGNATION</div>
          <h2><span className="diameter">⌀</span>{nominal} <span className="hole-text">{holeClass}</span><span className="slash">/</span><span className="shaft-text">{shaftClass}</span></h2>
        </div>
        <span className={`fit-badge ${result.type.toLowerCase()}`}><span className="dot" />{result.type} fit</span>
      </div>
      <div className="fit-metrics">
        <div><span>{metrics[0][0]}</span><strong>{formatMagnitude(metrics[0][1], unit)} <small>{unit}</small></strong></div>
        <span className="metric-connector">{result.type === 'Transition' ? '/' : '⟶'}</span>
        <div><span>{metrics[1][0]}</span><strong>{formatMagnitude(metrics[1][1], unit)} <small>{unit}</small></strong></div>
        <p>{description}</p>
      </div>
    </section>
  );
}
