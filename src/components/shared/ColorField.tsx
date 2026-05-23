import { useState, useEffect, useRef, type MouseEvent } from 'react';
import { inp, lbl } from '../../lib/styles';

interface Props { value: string; onSave: (v: string) => void; label?: string; }

export default function ColorField({ value, onSave, label }: Props) {
  const [local, setLocal] = useState(value ?? '#000000');
  const [changed, setChanged] = useState(false);
  const savedVal = useRef(value ?? '#000000');

  useEffect(() => {
    if (value !== savedVal.current) {
      savedVal.current = value ?? '#000000';
      setLocal(value ?? '#000000');
      setChanged(false);
    }
  }, [value]);

  const handleAccept = (e: MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    savedVal.current = local; onSave(local); setChanged(false);
  };

  return (
    <div style={{ marginBottom: 16 }}>
      {label && <label style={lbl()}>{label}</label>}
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'nowrap', width: '100%' }}>
        <input type="color" value={local} onChange={e => { setLocal(e.target.value); setChanged(true); }}
          style={{ width: 40, height: 40, border: `2px solid ${changed ? '#7B6CF6' : '#E4DFF5'}`, borderRadius: 10, cursor: 'pointer', padding: 2, flexShrink: 0 }} />
        <input value={local} onChange={e => { setLocal(e.target.value); setChanged(true); }}
          style={{ ...inp(), flex: 1, minWidth: 0, borderColor: changed ? '#7B6CF6' : '#E4DFF5', padding: '10px 10px' }} />
        <button onMouseDown={handleAccept}
          style={{ background: changed ? '#3DAB7A' : '#C4BEDB', color: '#FFF', border: 'none', padding: '10px 12px', borderRadius: 9, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, fontWeight: 700, cursor: changed ? 'pointer' : 'default', whiteSpace: 'nowrap', transition: 'background .2s', flexShrink: 0 }}>
          ✓
        </button>
      </div>
      {changed && <div style={{ width: 24, height: 24, borderRadius: 6, background: local, border: '2px solid #E4DFF5', marginTop: 6 }} />}
    </div>
  );
}
