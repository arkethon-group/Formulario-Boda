import { useState, useEffect } from 'react';
import { updateAgendamiento } from '../../lib/firebase';
import { inp } from '../../lib/styles';
import { mkId } from '../../lib/constants';
import type { Agendamiento, AgendamientoRecipient, Registration } from '../../lib/types';

interface Props { ag: Agendamiento; regs: Registration[]; apc: string; readOnly?: boolean; }

export default function EditableRecipients({ ag, regs, apc, readOnly = false }: Props) {
  const [list, setList] = useState<AgendamientoRecipient[]>((ag.registros ?? []).map(r => ({ ...r })));
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveOk, setSaveOk] = useState(false);
  const [saveErr, setSaveErr] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');

  useEffect(() => { if (!dirty) setList((ag.registros ?? []).map(r => ({ ...r }))); }, [ag.registros, dirty]);

  const remove = (i: number) => { if (readOnly) return; setList(l => l.filter((_, idx) => idx !== i)); setDirty(true); setSaveOk(false); setSaveErr(false); };
  const addManual = () => {
    if (readOnly || !newEmail.trim()) return;
    setList(l => [...l, { id: mkId(), nombre: newName.trim() || newEmail.trim(), email: newEmail.trim() }]);
    setNewEmail(''); setNewName(''); setDirty(true);
  };
  const addFromReg = (r: Registration) => {
    if (readOnly || list.find(x => x.id === r.id)) return;
    setList(l => [...l, { id: r.id, nombre: r.nombre, email: r.email }]);
    setDirty(true);
  };
  const save = async () => {
    if (saving) return;
    setSaving(true); setSaveErr(false);
    try { await updateAgendamiento(ag.id, { registros: list, total: list.length }); setDirty(false); setSaveOk(true); setTimeout(() => setSaveOk(false), 3000); }
    catch { setSaveErr(true); setTimeout(() => setSaveErr(false), 4000); }
    finally { setSaving(false); }
  };

  const notIncluded = regs.filter(r => r.email && !list.find(x => x.id === r.id));

  return (
    <div style={{ borderTop: '1px solid #F0EDF8', padding: '14px 16px', background: '#FDFBFF' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
        <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 11, fontWeight: 800, color: '#9B96B8', textTransform: 'uppercase' }}>Destinatarios ({list.length}){readOnly && <span style={{ marginLeft: 8, color: '#3DAB7A', fontSize: 10 }}> · Solo lectura</span>}</p>
        {!readOnly && (dirty || saveOk || saveErr) && (
          <button onClick={save} disabled={saving} style={{ background: saveErr ? '#E55B5B' : saveOk ? '#3DAB7A' : '#3DAB7A', color: '#FFF', border: 'none', padding: '6px 14px', borderRadius: 8, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 12, fontWeight: 700, cursor: saving ? 'not-allowed' : 'pointer' }}>
            {saving ? '⏳ Guardando...' : saveErr ? '❌ Error' : saveOk ? '✅ Guardado' : '💾 Guardar cambios'}
          </button>
        )}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 12 }}>
        {list.map((r, i) => (
          <div key={r.id ?? i} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '8px 10px', background: '#FFF', borderRadius: 8, border: '1px solid #EDE9F8' }}>
            <span style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, fontWeight: 700, color: '#1A1535', flex: 1 }}>{r.nombre}</span>
            <span style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 12, color: '#8880AA', flex: 1 }}>{r.email || 'Sin correo'}</span>
            {!readOnly && list.length > 1 && <button onClick={() => remove(i)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#E55B5B', fontSize: 14, padding: '2px 6px' }}>✕</button>}
          </div>
        ))}
      </div>
      {!readOnly && notIncluded.length > 0 && (
        <div style={{ marginBottom: 10 }}>
          <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 11, fontWeight: 800, color: '#9B96B8', textTransform: 'uppercase', marginBottom: 6 }}>Agregar de registros</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {notIncluded.slice(0, 8).map(r => (
              <button key={r.id} onClick={() => addFromReg(r)} style={{ background: `${apc}10`, color: apc, border: `1px solid ${apc}30`, padding: '5px 10px', borderRadius: 8, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>+ {r.nombre}</button>
            ))}
          </div>
        </div>
      )}
      {!readOnly && (
        <div>
          <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 11, fontWeight: 800, color: '#9B96B8', textTransform: 'uppercase', marginBottom: 6 }}>Agregar manualmente</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input value={newName} onChange={e => setNewName(e.target.value)} placeholder="Nombre" style={{ ...inp(), flex: 1, minWidth: 100, padding: '8px 10px' }} />
            <input value={newEmail} onChange={e => setNewEmail(e.target.value)} placeholder="correo@ejemplo.com" type="email" style={{ ...inp(), flex: 2, minWidth: 140, padding: '8px 10px' }} />
            <button onClick={addManual} style={{ background: apc, color: '#FFF', border: 'none', padding: '8px 14px', borderRadius: 9, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}>+ Agregar</button>
          </div>
        </div>
      )}
    </div>
  );
}
