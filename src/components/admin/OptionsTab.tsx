import { useState, useRef, useEffect } from 'react';
import DraftInput from '../shared/DraftInput';
import DraftColorPicker from '../shared/DraftColorPicker';
import { getRegs, updateReg } from '../../lib/firebase';
import { inp, dangerBtn, cardSt } from '../../lib/styles';
import { mkId } from '../../lib/constants';
import type { Config, AsistiraOption, TipoRegaloOption } from '../../lib/types';

interface Props { cfg: Config; saveCfg: (c: Config) => void; apc: string; setTabDirty?: (d: boolean) => void; }

interface Draft { asistira: AsistiraOption[]; tipoRegalo: TipoRegaloOption[]; }

function SecCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={cardSt()}>
      <h3 style={{ fontFamily: "'Fraunces',Georgia,serif", fontSize: 17, color: '#1A1535', marginBottom: 18 }}>{title}</h3>
      {children}
    </div>
  );
}

export default function OptionsTab({ cfg, saveCfg, apc, setTabDirty }: Props) {
  const [draft, setDraft] = useState<Draft>({ asistira: [...cfg.asistira], tipoRegalo: [...cfg.tipoRegalo] });
  const [dirty, setDirty] = useState(false);
  const [newA, setNewA] = useState('');
  const [newT, setNewT] = useState('');
  const newARef = useRef<HTMLInputElement>(null);
  const newTRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!dirty) setDraft({ asistira: [...cfg.asistira], tipoRegalo: [...cfg.tipoRegalo] });
  }, [cfg.asistira, cfg.tipoRegalo, dirty]);

  const markDirty = () => { setDirty(true); setTabDirty?.(true); };
  const upA = (id: string, f: keyof AsistiraOption, v: string) => { markDirty(); setDraft(d => ({ ...d, asistira: d.asistira.map(a => a.id === id ? { ...a, [f]: v } : a) })); };
  const delA = (id: string) => { markDirty(); setDraft(d => ({ ...d, asistira: d.asistira.filter(a => a.id !== id) })); };
  const addA = () => { if (!newA.trim()) return; markDirty(); setDraft(d => ({ ...d, asistira: [...d.asistira, { id: mkId(), label: newA.trim(), color: '#888888' }] })); setNewA(''); setTimeout(() => newARef.current?.focus(), 50); };

  const upT = (id: string, f: keyof TipoRegaloOption, v: string | boolean) => { markDirty(); setDraft(d => ({ ...d, tipoRegalo: d.tipoRegalo.map(t => t.id === id ? { ...t, [f]: v } : t) })); };
  const addT = () => { if (!newT.trim()) return; markDirty(); setDraft(d => ({ ...d, tipoRegalo: [...d.tipoRegalo, { id: mkId(), label: newT.trim(), color: '#888888', showGift: true }] })); setNewT(''); setTimeout(() => newTRef.current?.focus(), 50); };
  const delT = (id: string) => { markDirty(); setDraft(d => ({ ...d, tipoRegalo: d.tipoRegalo.filter(t => t.id !== id) })); };

  const save = async () => {
    setTabDirty?.(false);
    await saveCfg({ ...cfg, ...draft });
    try {
      const regsSnap = await getRegs();
      const idMap: Record<string, AsistiraOption> = {};
      const labelMap: Record<string, AsistiraOption> = {};
      draft.asistira.forEach(na => {
        idMap[na.id] = na;
        labelMap[na.label.trim()] = na;
        const old = cfg.asistira.find(oa => oa.id === na.id);
        if (old) labelMap[old.label.trim()] = na;
      });
      for (const r of regsSnap) {
        const opt = (r.asistiraId ? idMap[r.asistiraId] : undefined) || labelMap[(r.asistiraLabel || '').trim()];
        if (opt && (r.asistiraLabel !== opt.label || r.asistiraColor !== opt.color || r.asistiraId !== opt.id)) {
          await updateReg(r.id, { asistiraLabel: opt.label, asistiraColor: opt.color, asistiraId: opt.id });
        }
      }
    } catch { /* silent */ }
    setDirty(false);
  };

  return (
    <div>
      <SecCard title='Opciones de "¿Asistirá?"'>
        <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 12, color: '#8880AA', marginBottom: 14 }}>Puedes agregar, editar el texto y color, o eliminar opciones.</p>
        {draft.asistira.map(a => (
          <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <DraftInput value={a.label} onChange={v => upA(a.id, 'label', v)} style={{ flex: 1, ...inp() }} />
            <DraftColorPicker value={a.color} onChange={v => upA(a.id, 'color', v)} />
            <button onClick={() => delA(a.id)} style={dangerBtn}>✕</button>
          </div>
        ))}
        <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
          <input ref={newARef} value={newA} onChange={e => setNewA(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addA(); } }} placeholder="Nueva opción..." style={{ flex: 1, ...inp() }} />
          <button onClick={addA} style={{ background: apc, color: '#FFF', border: 'none', padding: '11px 18px', borderRadius: 11, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>+ Agregar</button>
        </div>
      </SecCard>

      <SecCard title='Opciones de "Tipo de regalo"'>
        <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 12, color: '#8880AA', marginBottom: 14 }}>Activa "Mostrar lista" para que aparezca el campo de regalo.</p>
        {draft.tipoRegalo.map(t => (
          <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
            <DraftInput value={t.label} onChange={v => upT(t.id, 'label', v)} style={{ minWidth: 120, flex: 1, ...inp() }} />
            <DraftColorPicker value={t.color} onChange={v => upT(t.id, 'color', v)} />
            <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, color: '#6A6580', cursor: 'pointer', whiteSpace: 'nowrap', userSelect: 'none' }}>
              <input type="checkbox" checked={t.showGift} onChange={e => upT(t.id, 'showGift', e.target.checked)} style={{ width: 16, height: 16, accentColor: apc }} />
              Mostrar lista de regalos
            </label>
            <button onClick={() => delT(t.id)} style={dangerBtn}>✕</button>
          </div>
        ))}
        <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
          <input ref={newTRef} value={newT} onChange={e => setNewT(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addT(); } }} placeholder="Nueva opción..." style={{ flex: 1, ...inp() }} />
          <button onClick={addT} style={{ background: apc, color: '#FFF', border: 'none', padding: '11px 18px', borderRadius: 11, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>+ Agregar</button>
        </div>
      </SecCard>

      {dirty && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 9999, padding: '10px 16px', background: `linear-gradient(135deg, ${apc}, ${cfg.accentColor || '#F0A070'})`, boxShadow: '0 4px 20px rgba(0,0,0,.15)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <span style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 14, fontWeight: 700, color: '#FFF' }}>⚠️ Cambios sin guardar</span>
          <button onClick={save} style={{ background: '#FFF', color: apc, border: 'none', padding: '9px 20px', borderRadius: 10, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 14, fontWeight: 800, cursor: 'pointer', whiteSpace: 'nowrap' }}>
            💾 Guardar
          </button>
        </div>
      )}
    </div>
  );
}
