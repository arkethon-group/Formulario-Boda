import { useState, useEffect } from 'react';
import { inp, lbl } from '../../lib/styles';

interface Props { value: string; onSave: (v: string) => void; label?: string; }

export default function EmojiField({ value, onSave, label }: Props) {
  const [local, setLocal] = useState(value ?? '');
  useEffect(() => setLocal(value ?? ''), [value]);
  return (
    <div style={{ marginBottom: 14 }}>
      {label && <label style={lbl()}>{label}</label>}
      <input value={local} onChange={e => setLocal(e.target.value)} onBlur={e => onSave(e.target.value)} style={{ ...inp(), maxWidth: 80 }} />
    </div>
  );
}
