import './FitControls.css';
import { availableClasses, holeClasses, shaftClasses } from '../../../lib/fits';
import { maxNominal } from '../../../lib/data/it-widths';
import type { DeviationUnit } from '../../../lib/fitFormatting';
import Icon from '../../atoms/Icon/Icon';
import ClassSelect from '../../molecules/ClassSelect/ClassSelect';

const presets = [
  ['H7', 'h6', 'Zero-line shaft'], ['H7', 'js6', 'Centered shaft'],
  ['JS7', 'h6', 'Centered hole'], ['JS7', 'js6', 'Centered zones'],
];

interface FitControlsProps {
  nominal: string;
  holeClass: string;
  shaftClass: string;
  unit: DeviationUnit;
  error?: string;
  onNominalChange: (value: string) => void;
  onHoleChange: (value: string) => void;
  onShaftChange: (value: string) => void;
  onUnitChange: (value: DeviationUnit) => void;
  onReset: () => void;
}

export default function FitControls({ nominal, holeClass, shaftClass, unit, error, onNominalChange, onHoleChange, onShaftChange, onUnitChange, onReset }: FitControlsProps) {
  const nominalValue = Number(nominal);
  const sliderValue = Number.isFinite(nominalValue) ? Math.min(maxNominal, Math.max(1, Math.round(nominalValue))) : 1;
  const availableHoles = availableClasses(nominal, true);
  const availableShafts = availableClasses(nominal, false);

  return (
    <aside className="controls panel" aria-label="Fit controls">
      <div className="panel-heading">
        <h2>Define your fit</h2>
        <button className="icon-button" onClick={onReset} title="Reset all controls" aria-label="Reset all controls"><Icon name="reset" /></button>
      </div>
      <label className="nominal-label" htmlFor="nominal">Nominal size</label>
      <div className={`number-input ${error ? 'invalid' : ''}`}>
        <span>⌀</span>
        <input id="nominal" type="number" min="0" max={maxNominal} step="any" value={nominal} onChange={e => onNominalChange(e.target.value)} aria-invalid={!!error} aria-describedby="nominal-hint" />
        <span>mm</span>
      </div>
      <input
        className="nominal-slider"
        type="range"
        min="1"
        max={maxNominal}
        step="1"
        value={sliderValue}
        onChange={e => onNominalChange(e.target.value)}
        aria-label="Nominal size"
        aria-valuetext={`${sliderValue} mm`}
        aria-describedby="nominal-hint"
      />
      <p className="input-hint" id="nominal-hint">Nominal range: &gt; 0 to {maxNominal} mm. Extracted H/h and JS/js classes only; grades depend on size.</p>
      <ClassSelect title="Hole" kind="hole" value={holeClass} classes={holeClasses} available={availableHoles} onChange={onHoleChange} />
      <ClassSelect title="Shaft" kind="shaft" value={shaftClass} classes={shaftClasses} available={availableShafts} onChange={onShaftChange} />
      <div className="quick-fits">
        <h3>Example fits</h3>
        <div className="preset-grid">
          {presets.map(([h, s, label]) => (
            <button key={`${h}/${s}`} disabled={!availableHoles.includes(h) || !availableShafts.includes(s)} className={h === holeClass && s === shaftClass ? 'preset active' : 'preset'} onClick={() => { onHoleChange(h); onShaftChange(s); }}>
              <strong>{h}/{s}</strong><span>{label}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="unit-control">
        <span>Deviation units</span>
        <div className="segmented" role="group" aria-label="Deviation units">
          {(['µm', 'mm'] satisfies DeviationUnit[]).map(u => <button key={u} aria-pressed={u === unit} className={u === unit ? 'selected' : ''} onClick={() => onUnitChange(u)}>{u}</button>)}
        </div>
      </div>
    </aside>
  );
}
