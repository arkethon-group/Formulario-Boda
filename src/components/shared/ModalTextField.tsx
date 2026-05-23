import { useState, useEffect, useRef } from 'react';
import { inp, lbl, ghostBtn } from '../../lib/styles';

interface Props {
  value: string;
  onSave: (v: string) => void;
  label?: string;
  type?: 'text' | 'textarea';
  rows?: number;
  placeholder?: string;
}

export default function ModalTextField({ value, onSave, label, type, rows, placeholder }: Props) {
  const [open, setOpen] = useState(false);
  const [local, setLocal] = useState(value ?? '');
  const savedRef = useRef(value ?? '');
  const taRef = useRef<HTMLInputElement & HTMLTextAreaElement>(null);

  useEffect(() => {
    if (value !== savedRef.current) { savedRef.current = value ?? ''; setLocal(value ?? ''); }
  }, [value]);

  const openModal = () => { setLocal(savedRef.current); setOpen(true); setTimeout(() => taRef.current?.focus(), 100); };
  const save = () => { savedRef.current = local; onSave(local); setOpen(false); };
  const cancel = () => { setLocal(savedRef.current); setOpen(false); };

  return (
    <div style={{ marginBottom: 16 }}>
      {label && <label style={lbl()}>{label}</label>}
      <div onClick={openModal} style={{ ...inp(), cursor: 'pointer', color: local ? '#1A1535' : '#C4BEDB', display: 'flex', justifyContent: 'space-between', alignItems: 'center', userSelect: 'none' }}>
        <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 14 }}>{local || placeholder || '(vacío)'}</span>
        <span style={{ fontSize: 14, marginLeft: 8, color: '#8880AA', flexShrink: 0 }}>✏️</span>
      </div>
      {open && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(26,21,53,.6)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 99999, padding: 0 }}>
          <div style={{ background: '#FFF', borderRadius: '20px 20px 0 0', padding: '24px 20px 32px', width: '100%', maxWidth: 600, boxShadow: '0 -8px 40px rgba(0,0,0,.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <span style={{ fontFamily: "'Fraunces',Georgia,serif", fontSize: 16, color: '#1A1535', fontWeight: 700 }}>{label ?? 'Editar texto'}</span>
              <button onClick={cancel} style={{ background: '#F5F2FF', border: 'none', borderRadius: 8, width: 32, height: 32, cursor: 'pointer', fontSize: 15, color: '#8880AA' }}>✕</button>
            </div>
            {type === 'textarea'
              ? <textarea ref={taRef as React.RefObject<HTMLTextAreaElement>} value={local} onChange={e => setLocal(e.target.value)} rows={rows ?? 5} placeholder={placeholder ?? ''} style={{ ...inp(), resize: 'none', lineHeight: 1.7, fontSize: 16 }} />
              : <input ref={taRef as React.RefObject<HTMLInputElement>} type="text" value={local} onChange={e => setLocal(e.target.value)} placeholder={placeholder ?? ''} style={{ ...inp(), fontSize: 16 }} />
            }
            <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
              <button onClick={save} style={{ background: '#7B6CF6', color: '#FFF', border: 'none', padding: 13, borderRadius: 12, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 15, fontWeight: 800, cursor: 'pointer', flex: 1 }}>✓ Guardar</button>
              <button onClick={cancel} style={{ ...ghostBtn(), flex: 1 }}>Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
