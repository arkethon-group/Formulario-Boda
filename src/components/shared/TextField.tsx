import { useState, useEffect, useRef } from 'react';
import { inp, lbl } from '../../lib/styles';

interface Props {
  value: string;
  onSave: (v: string) => void;
  label?: string;
  type?: 'text' | 'textarea';
  rows?: number;
  placeholder?: string;
}

export default function TextField({ value, onSave, label, type, rows, placeholder }: Props) {
  const [local, setLocal] = useState(value ?? '');
  const lastVal = useRef(value ?? '');

  useEffect(() => {
    if (value !== lastVal.current) { setLocal(value ?? ''); lastVal.current = value ?? ''; }
  }, [value]);

  const commit = (v: string) => { if (v !== lastVal.current) { lastVal.current = v; onSave(v); } };

  return (
    <div style={{ marginBottom: 16 }}>
      {label && <label style={lbl()}>{label}</label>}
      {type === 'textarea'
        ? <textarea value={local} onChange={e => setLocal(e.target.value)} onBlur={e => commit(e.target.value)} rows={rows ?? 2} placeholder={placeholder ?? ''} style={{ ...inp(), resize: 'vertical', lineHeight: 1.6 }} />
        : <input type="text" value={local} onChange={e => setLocal(e.target.value)} onBlur={e => commit(e.target.value)} placeholder={placeholder ?? ''} style={inp()} />
      }
    </div>
  );
}
