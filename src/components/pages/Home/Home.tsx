import './Home.css';
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { calculate } from '../../../lib/fits';
import { serializeSvg } from '../../../lib/svgExport';
import type { FitResult } from '../../../lib/fits';
import { fitMetrics, formatMagnitude, formatSize } from '../../../lib/fitFormatting';
import type { DeviationUnit } from '../../../lib/fitFormatting';
import FitControls from '../../organisms/FitControls/FitControls';
import FitSummary from '../../organisms/FitSummary/FitSummary';
import ToleranceChart from '../../organisms/ToleranceChart/ToleranceChart';
import FitLimits from '../../organisms/FitLimits/FitLimits';
import FitRangeChart from '../../organisms/FitRangeChart/FitRangeChart';

export default function Home() {
  const [nominal, setNominal] = useState('25');
  const [holeClass, setHole] = useState('H7');
  const [shaftClass, setShaft] = useState('h6');
  const [unit, setUnit] = useState<DeviationUnit>('µm');
  const [copyStatus, setCopyStatus] = useState('');
  const svgRef = useRef<SVGSVGElement>(null);
  let result: FitResult | undefined;
  let error: string | undefined;
  try {
    result = calculate(nominal, holeClass, shaftClass);
  } catch (e) {
    error = e instanceof Error ? e.message : 'Unable to calculate this fit.';
  }

  const reset = () => {
    setNominal('25');
    setHole('H7');
    setShaft('h6');
    setUnit('µm');
    setCopyStatus('');
  };

  const copy = async () => {
    if (!result) return;
    const designation = `${nominal} ${holeClass}/${shaftClass}`;
    const metrics = fitMetrics(result)
      .map(([label, value]) => `${label}: ${formatMagnitude(value, unit)} ${unit}`)
      .join('\n');
    const text = `${designation}\n${result.type} fit\nHole: ${formatSize(result.nominal, result.hole[0])}–${formatSize(result.nominal, result.hole[1])} mm\nShaft: ${formatSize(result.nominal, result.shaft[0])}–${formatSize(result.nominal, result.shaft[1])} mm\n${metrics}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus('Results copied');
    } catch {
      setCopyStatus('Copy unavailable. Select the results to copy manually.');
    }
  };

  const download = () => {
    if (!svgRef.current) return;
    const url = URL.createObjectURL(new Blob([serializeSvg(svgRef.current)], { type: 'image/svg+xml' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `fit-${nominal}-${holeClass}-${shaftClass}.svg`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <section className="workspace">
      <div className="calculator-layout">
        <FitControls
          nominal={nominal}
          holeClass={holeClass}
          shaftClass={shaftClass}
          unit={unit}
          error={error}
          onNominalChange={setNominal}
          onHoleChange={setHole}
          onShaftChange={setShaft}
          onUnitChange={setUnit}
          onReset={reset}
        />
        <div className="results" aria-label="Live results">
          {!result ? (
            <div className="panel empty-state" role="alert"><span>⌀</span><h2>Let's define your fit</h2><p>{error}</p></div>
          ) : (
            <>
              <FitSummary result={result} nominal={nominal} holeClass={holeClass} shaftClass={shaftClass} unit={unit} />
              <ToleranceChart result={result} holeClass={holeClass} shaftClass={shaftClass} unit={unit} svgRef={svgRef} onDownload={download} />
              <FitRangeChart result={result} unit={unit} />
              <FitLimits result={result} holeClass={holeClass} shaftClass={shaftClass} unit={unit} copyStatus={copyStatus} onCopy={copy} />
              <div className="result-note">
                <span>ⓘ</span>
                <p>Lookup interval: &gt; {result.step[0]} and ≤ {result.step[1]} mm. Clearance and interference are shown as positive magnitudes. Deviations remain signed relative to nominal size. All values are diametral.</p>
              </div>
            </>
          )}
        </div>
      </div>
      <footer className="workspace-footer">
        <span>ISO 286 IT widths · Selected fit classes · Verify critical dimensions against the applicable standard.</span>
      </footer>
    </section>
  );
}
