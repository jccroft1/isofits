import { useRef, useState } from 'react';
import type { RefObject, SVGProps } from 'react';
import type { FitResult, ToleranceZone } from '../../lib/fits';
import { Link } from 'react-router-dom';
import { calculate, holeClasses, shaftClasses, signed } from '../../lib/fits';

const presets = [
  ['H7', 'g6', 'Sliding'], ['H7', 'h6', 'Locational'], ['H8', 'f7', 'Running'],
  ['H7', 'k6', 'Transition'], ['H7', 'p6', 'Press'],
];

type IconName = 'copy' | 'reset' | 'arrow' | 'download';
type Unit = 'µm' | 'mm';
type ChartZone = [zone: ToleranceZone, x: number, cls: string, kind: 'hole' | 'shaft', color: string];
type LimitsRow = [label: string, format: (zone: ToleranceZone) => string, unit: string];

interface ToleranceChartProps {
  result: FitResult;
  holeClass: string;
  shaftClass: string;
  unit: Unit;
  svgRef: RefObject<SVGSVGElement | null>;
}

interface ClassSelectProps {
  title: string;
  value: string;
  classes: string[];
  onChange: (value: string) => void;
  kind: 'hole' | 'shaft';
}

function Icon({ name, ...props }: SVGProps<SVGSVGElement> & { name: IconName }) {
  const paths = { copy: 'M9 9h11v12H9z M5 15H3V3h11v2', reset: 'M3 10a9 9 0 1 1 2 9 M3 4v6h6', arrow: 'M5 12h14 M13 6l6 6-6 6', download: 'M12 3v12 M7 10l5 5 5-5 M4 17v4h16v-4' };
  return <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}><path d={paths[name]} /></svg>;
}

function ToleranceChart({ result, holeClass, shaftClass, unit, svgRef }: ToleranceChartProps) {
  const { hole, shaft } = result;
  const low = Math.min(...hole, ...shaft, 0);
  const high = Math.max(...hole, ...shaft, 0);
  const span = high - low;
  const y = (v: number) => 52 + (high + span * .22 - v) / (span * 1.44) * 240;
  const label = (v: number) => unit === 'µm' ? signed(v) : `${v > 0 ? '+' : v < 0 ? '−' : ''}${(Math.abs(v) / 1000).toFixed(4).replace(/0$/, '')}`;
  return <svg ref={svgRef} className="tolerance-chart" viewBox="0 0 720 360" role="img" aria-label={`Tolerance zones for ${holeClass} hole and ${shaftClass} shaft, relative to nominal size in ${unit}`} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <pattern id="hole-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#e4efff"/><line y2="7" stroke="#b9d2fa" strokeWidth="2"/></pattern>
      <pattern id="shaft-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#e1f4ed"/><line y2="7" stroke="#b5dfce" strokeWidth="2"/></pattern>
    </defs>
    <rect width="720" height="360" fill="#fff" />
    <g fontFamily="system-ui, sans-serif" fontSize="12" fill="#7a8494">
      {[0, .25, .5, .75, 1].map(t => { const v = high - span * t; return <g key={t}><line x1="70" x2="665" y1={y(v)} y2={y(v)} stroke="#edf0f4"/><text x="54" y={y(v) + 4} textAnchor="end">{label(Number(v.toFixed(2)))}</text></g>; })}
      <line x1="70" x2="665" y1={y(0)} y2={y(0)} stroke="#9aa6b7" strokeDasharray="5 5"/>
      <text x="663" y={y(0) - 9} textAnchor="end" fontSize="11">Nominal size · 0</text>
      {([[hole, 190, holeClass, 'hole', '#3576d6'], [shaft, 430, shaftClass, 'shaft', '#249974']] satisfies ChartZone[]).map(([zone, x, cls, kind, color]) => <g key={kind}>
        <rect x={x} y={y(zone[1])} width="110" height={y(zone[0]) - y(zone[1])} rx="3" fill={`url(#${kind}-hatch)`} stroke={color} strokeWidth="1.5"/>
        <text x={x + 122} y={y(zone[1]) + 4} fill={color} fontWeight="600">{label(zone[1])}</text>
        <text x={x + 122} y={y(zone[0]) + 4} fill={color} fontWeight="600">{label(zone[0])}</text>
        <text x={x + 55} y="327" textAnchor="middle" fill="#253247" fontWeight="600">{kind === 'hole' ? 'Hole' : 'Shaft'} {cls}</text>
      </g>)}
      <text x="25" y="26" fontSize="11">{unit}</text>
    </g>
  </svg>;
}

function ClassSelect({ title, value, classes, onChange, kind }: ClassSelectProps) {
  const position = value.match(/^[a-z]+/i)?.[0] ?? '';
  const grade = value.slice(position.length);
  const positions = [...new Set(classes.map(cls => cls.match(/^[a-z]+/i)?.[0] ?? ''))];
  const grades = classes.filter(cls => cls.startsWith(position) && cls.match(/^[a-z]+/i)?.[0] === position).map(cls => cls.slice(position.length));
  return <fieldset className={`class-control ${kind}`}><legend><span className="dot" />{title}<span className="class-chip">{value}</span></legend>
    <div className="select-row"><label>Deviation<select value={position} onChange={e => { const next = e.target.value; const nextClass = classes.includes(next + grade) ? next + grade : classes.find(cls => cls.match(/^[a-z]+/i)?.[0] === next); if (nextClass) onChange(nextClass); }}>{positions.map(p => <option key={p}>{p}</option>)}</select></label>
      <label>IT grade<select value={grade} onChange={e => onChange(position + e.target.value)}>{grades.map(g => <option key={g} value={g}>IT{g}</option>)}</select></label></div>
  </fieldset>;
}

export default function Home() {
  const [nominal, setNominal] = useState('25');
  const [holeClass, setHole] = useState('H7');
  const [shaftClass, setShaft] = useState('g6');
  const [unit, setUnit] = useState<Unit>('µm');
  const [copyStatus, setCopyStatus] = useState('');
  const svgRef = useRef<SVGSVGElement>(null);
  let result: FitResult | undefined;
  let error: string | undefined;
  try { result = calculate(nominal, holeClass, shaftClass); } catch (e) { error = e instanceof Error ? e.message : 'Unable to calculate this fit.'; }
  const deviation = (v: number) => unit === 'µm' ? signed(v) : `${v > 0 ? '+' : v < 0 ? '−' : ''}${(Math.abs(v) / 1000).toFixed(4).replace(/0$/, '')}`;
  const reset = () => { setNominal('25'); setHole('H7'); setShaft('g6'); setUnit('µm'); setCopyStatus(''); };
  const designation = `${nominal} ${holeClass}/${shaftClass}`;
  const copy = async () => {
    if (!result) return;
    const text = `${designation}\n${result.type} fit\nHole: ${(result.nominal + result.hole[0] / 1000).toFixed(4)}–${(result.nominal + result.hole[1] / 1000).toFixed(4)} mm\nShaft: ${(result.nominal + result.shaft[0] / 1000).toFixed(4)}–${(result.nominal + result.shaft[1] / 1000).toFixed(4)} mm\nSigned fit: ${deviation(result.min)} to ${deviation(result.max)} ${unit}`;
    try { await navigator.clipboard.writeText(text); setCopyStatus('Results copied'); } catch { setCopyStatus('Copy unavailable. Select the results to copy manually.'); }
  };
  const download = () => {
    if (!svgRef.current) return;
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svgRef.current)], { type: 'image/svg+xml' }));
    const a = document.createElement('a'); a.href = url; a.download = `fit-${nominal}-${holeClass}-${shaftClass}.svg`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return <section className="workspace">
    <div className="page-heading"><div><div className="eyebrow">PRECISION, WITHOUT THE GUESSWORK</div><h1>Limits & fits calculator<span>.</span></h1><p>Find the right fit. Explore tolerances, limits, and clearances in real time.</p></div><span className="standard-tag">ISO 286 <span>·</span> Metric</span></div>
    <div className="calculator-layout">
      <aside className="controls panel" aria-label="Fit controls">
        <div className="panel-heading"><h2>Define your fit</h2><button className="icon-button" onClick={reset} title="Reset all controls" aria-label="Reset all controls"><Icon name="reset" /></button></div>
        <label className="nominal-label" htmlFor="nominal">Nominal size</label><div className={`number-input ${error ? 'invalid' : ''}`}><span>⌀</span><input id="nominal" type="number" min="0" max="500" step="any" value={nominal} onChange={e => setNominal(e.target.value)} aria-invalid={!!error} aria-describedby="nominal-hint"/><span>mm</span></div>
        <p className="input-hint" id="nominal-hint">Supported range: &gt; 0 to 500 mm</p>
        <ClassSelect title="Hole" kind="hole" value={holeClass} classes={holeClasses} onChange={setHole}/>
        <ClassSelect title="Shaft" kind="shaft" value={shaftClass} classes={shaftClasses} onChange={setShaft}/>
        <div className="quick-fits"><h3>Common fits</h3><div className="preset-grid">{presets.map(([h,s,label]) => <button key={s} className={h === holeClass && s === shaftClass ? 'preset active' : 'preset'} onClick={() => { setHole(h); setShaft(s); }}><strong>{h}/{s}</strong><span>{label}</span></button>)}</div></div>
        <div className="unit-control"><span>Deviation units</span><div className="segmented" role="group" aria-label="Deviation units">{(['µm','mm'] satisfies Unit[]).map(u => <button key={u} aria-pressed={u === unit} className={u === unit ? 'selected' : ''} onClick={() => setUnit(u)}>{u}</button>)}</div></div>
        <Link className="guide-callout" to="/help"><span className="book-icon">↗</span><span>New to limits & fits?<small>Explore the engineering guide</small></span><Icon name="arrow"/></Link>
      </aside>
      <div className="results" aria-label="Live results">
        {!result ? <div className="panel empty-state" role="alert"><span>⌀</span><h2>Let’s define your fit</h2><p>{error}</p></div> : <>
          <section className="panel result-summary"><div className="summary-heading"><div><div className="eyebrow">YOUR FIT DESIGNATION</div><h2><span className="diameter">⌀</span>{nominal} <span className="hole-text">{holeClass}</span><span className="slash">/</span><span className="shaft-text">{shaftClass}</span></h2></div><span className={`fit-badge ${result.type.toLowerCase()}`}><span className="dot"/>{result.type} fit</span></div>
            <div className="fit-metrics"><div><span>Minimum signed fit</span><strong>{deviation(result.min)} <small>{unit}</small></strong></div><span className="metric-connector">⟶</span><div><span>Maximum signed fit</span><strong>{deviation(result.max)} <small>{unit}</small></strong></div><p>{result.type === 'Clearance' ? (result.min === 0 ? 'Line-to-line contact is possible. No interference.' : 'The shaft is always smaller than the hole.') : result.type === 'Transition' ? 'Either clearance or interference is possible.' : result.max === 0 ? 'Line-to-line contact is possible. No positive clearance.' : 'The shaft is always larger than the hole.'}</p></div>
          </section>
          <section className="panel chart-panel"><div className="panel-heading"><div><h2>Tolerance zones</h2><p>Deviations from the nominal size</p></div><button className="text-button" onClick={download}><Icon name="download"/><span>Export SVG</span></button></div><ToleranceChart result={result} holeClass={holeClass} shaftClass={shaftClass} unit={unit} svgRef={svgRef}/><div className="chart-footer"><span><i className="legend-square hole-square"/>Hole tolerance</span><span><i className="legend-square shaft-square"/>Shaft tolerance</span><span className="scale-note">Zones shown to scale</span></div></section>
          <section className="panel limits-panel"><div className="panel-heading"><h2>Limits & deviations</h2><button className="text-button" onClick={copy}><Icon name="copy"/>Copy results</button></div><div className="limits-scroll"><table className="limits-table"><thead><tr><th>Dimension</th><th><span className="dot hole-dot"/>Hole {holeClass}</th><th><span className="dot shaft-dot"/>Shaft {shaftClass}</th></tr></thead><tbody>{([
            ['Maximum size', z => (result.nominal + z[1] / 1000).toFixed(4).replace(/0$/, ''), 'mm'],
            ['Minimum size', z => (result.nominal + z[0] / 1000).toFixed(4).replace(/0$/, ''), 'mm'],
            ['Upper deviation', z => deviation(z[1]), unit], ['Lower deviation', z => deviation(z[0]), unit],
            ['Tolerance width', z => deviation(z[1] - z[0]).replace('+',''), unit],
          ] satisfies LimitsRow[]).map(([label, format, u]) => <tr key={label}><th scope="row">{label}</th>{[result.hole, result.shaft].map((z, i) => <td key={i}>{format(z)} <small>{u}</small></td>)}</tr>)}</tbody></table></div><div className="copy-status" role="status">{copyStatus}</div></section>
          <div className="result-note"><span>ⓘ</span><p>Size interval: &gt; {result.step[0]}–{result.step[1]} mm. Positive fit = clearance; negative fit = interference. All values are diametral.</p></div>
        </>}
      </div>
    </div>
    <footer className="workspace-footer"><span>Built for a better fit.</span><span>Reference subset of ISO 286 · Verify critical dimensions against the applicable standard.</span><Link to="/help">Data & methodology ↗</Link></footer>
  </section>;
}
