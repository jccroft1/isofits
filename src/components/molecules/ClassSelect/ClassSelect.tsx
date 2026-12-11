import './ClassSelect.css';

interface ClassSelectProps {
  title: string;
  value: string;
  classes: string[];
  available?: string[];
  onChange: (value: string) => void;
  kind: 'hole' | 'shaft';
}

export default function ClassSelect({ title, value, classes, available = classes, onChange, kind }: ClassSelectProps) {
  const position = value.match(/^[a-z]+/i)?.[0] ?? '';
  const grade = value.slice(position.length);
  const positions = [...new Set(classes.map(cls => cls.match(/^[a-z]+/i)?.[0] ?? ''))];
  const grades = classes.filter(cls => cls.startsWith(position) && cls.match(/^[a-z]+/i)?.[0] === position).map(cls => cls.slice(position.length));

  const changePosition = (next: string) => {
    const nextClass = available.includes(next + grade)
      ? next + grade
      : available.find(cls => cls.match(/^[a-z]+/i)?.[0] === next);
    if (nextClass) onChange(nextClass);
  };

  return (
    <fieldset className={`class-control ${kind}`}>
      <legend><span className="dot" />{title}<span className="class-chip">{value}</span></legend>
      <div className="select-row">
        <label>Deviation
          <select value={position} onChange={e => changePosition(e.target.value)}>
            {positions.map(p => <option key={p} disabled={!available.some(cls => cls.match(/^[a-z]+/i)?.[0] === p)}>{p}</option>)}
          </select>
        </label>
        <label>IT grade
          <select value={grade} onChange={e => onChange(position + e.target.value)}>
            {grades.map(g => <option key={g} value={g} disabled={!available.includes(position + g)}>IT{g}</option>)}
          </select>
        </label>
      </div>
    </fieldset>
  );
}
