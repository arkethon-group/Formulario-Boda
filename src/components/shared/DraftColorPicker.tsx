import { useState, useEffect, useRef, type MouseEvent } from 'react';

interface Props { value: string; onChange: (v: string) => void; }

export default function DraftColorPicker({ value, onChange }: Props) {
  const [local, setLocal] = useState(value ?? '#888888');
  const [changed, setChanged] = useState(false);
  const savedRef = useRef(value ?? '#888888');

  useEffect(() => {
    if (value !== savedRef.current) {
      savedRef.current = value ?? '#888888';
      setLocal(value ?? '#888888');
      setChanged(false);
    }
  }, [value]);

  const accept = (e: MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    savedRef.current = local;
    onChange(local);
    setChanged(false);
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
      <input type="color" value={local}
        onChange={e => { setLocal(e.target.value); setChanged(true); }}
        style={{ width: 44, height: 44, border: `2px solid ${changed ? '#7B6CF6' : '#E4DFF5'}`, borderRadius: 10, cursor: 'pointer', padding: 3, flexShrink: 0 }} />
      <button onMouseDown={accept}
        style={{ background: changed ? '#3DAB7A' : '#C4BEDB', color: '#FFF', border: 'none', padding: '6px 10px', borderRadius: 8, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 12, fontWeight: 700, cursor: changed ? 'pointer' : 'default', whiteSpace: 'nowrap', transition: 'background .2s' }}>
        ✓
      </button>
    </div>
  );
}
