import { useState } from 'react';
import { sendReminderEmail } from '../../lib/email';
import { addAgendamiento } from '../../lib/firebase';
import { ghostBtn, inp, lbl } from '../../lib/styles';
import type { Config, Registration } from '../../lib/types';

interface Props { regs: Registration[]; cfg: Config; apc: string; onClose: () => void; }

export default function BulkReminderPanel({ regs, cfg, apc, onClose }: Props) {
  const [selected, setSelected] = useState(new Set(regs.map(r => r.id)));
  const [mode, setMode] = useState<null | 'confirm' | 'schedule'>(null);
  const [fecha, setFecha] = useState('');
  const [hora, setHora] = useState('09:00');
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  const allSelected = selected.size === regs.length;
  const toggleAll = () => setSelected(allSelected ? new Set() : new Set(regs.map(r => r.id)));
  const toggle = (id: string) => setSelected(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s; });
  const selectedRegs = regs.filter(r => selected.has(r.id));

  const sendNow = async () => {
    setSending(true);
    for (const r of selectedRegs) {
      if (!r.email) continue;
      try { await sendReminderEmail(r, cfg); } catch { /* silent */ }
    }
    setSending(false); setDone(true);
    setTimeout(() => { setDone(false); setMode(null); onClose(); }, 3000);
  };

  const schedule = async () => {
    if (!fecha) return;
    await addAgendamiento({
      fechaHora: `${fecha}T${hora}:00`,
      registros: selectedRegs.map(r => ({ id: r.id, nombre: r.nombre, email: r.email })),
      total: selectedRegs.length, creado: new Date().toISOString(), ejecutado: false,
    });
    setMode(null); onClose();
  };

  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ background: `${apc}10`, borderRadius: 14, padding: '14px 16px', marginBottom: 12, border: `1.5px solid ${apc}30`, display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, fontWeight: 700, color: apc }}>
          <input type="checkbox" checked={allSelected} onChange={toggleAll} style={{ width: 16, height: 16, accentColor: apc }} />
          Seleccionar todos ({selected.size}/{regs.length})
        </label>
        <div style={{ display: 'flex', gap: 8, marginLeft: 'auto', flexWrap: 'wrap' }}>
          <button onClick={() => setMode('confirm')} disabled={selected.size === 0} style={{ background: apc, color: '#FFF', border: 'none', padding: '9px 16px', borderRadius: 10, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, fontWeight: 700, cursor: selected.size === 0 ? 'not-allowed' : 'pointer', opacity: selected.size === 0 ? 0.5 : 1 }}>📧 Reenviar recordatorio</button>
          <button onClick={() => setMode('schedule')} disabled={selected.size === 0} style={{ background: '#F0A070', color: '#FFF', border: 'none', padding: '9px 16px', borderRadius: 10, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, fontWeight: 700, cursor: selected.size === 0 ? 'not-allowed' : 'pointer', opacity: selected.size === 0 ? 0.5 : 1 }}>📅 Agendar reenvío</button>
          <button onClick={onClose} style={{ ...ghostBtn(), padding: '9px 14px' }}>Cancelar</button>
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 320, overflowY: 'auto' }}>
        {regs.map(r => (
          <label key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', background: selected.has(r.id) ? '#F5F2FF' : '#FDFBFF', borderRadius: 11, border: `1px solid ${selected.has(r.id) ? apc + '40' : '#EDE9F8'}`, cursor: 'pointer' }}>
            <input type="checkbox" checked={selected.has(r.id)} onChange={() => toggle(r.id)} style={{ width: 16, height: 16, accentColor: apc, flexShrink: 0 }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <span style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 14, fontWeight: 700, color: '#1A1535' }}>{r.nombre}</span>
              <span style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 12, color: '#8880AA', marginLeft: 8 }}>{r.email || 'Sin correo'}</span>
            </div>
            <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: (r.asistiraColor ?? '#888') + '18', color: r.asistiraColor ?? '#888', whiteSpace: 'nowrap' }}>{r.asistiraLabel ?? '—'}</span>
          </label>
        ))}
      </div>
      {mode === 'confirm' && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 99999, padding: 20 }}>
          <div style={{ background: '#FFF', borderRadius: 20, padding: '28px 26px', maxWidth: 380, width: '100%', textAlign: 'center', boxShadow: '0 20px 60px rgba(0,0,0,.2)' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>📧</div>
            <h3 style={{ fontFamily: "'Fraunces',Georgia,serif", fontSize: 18, color: '#1A1535', marginBottom: 8 }}>{done ? '¡Enviados!' : '¿Enviar recordatorio?'}</h3>
            {done
              ? <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, color: '#3DAB7A', marginBottom: 20 }}>✅ Correos enviados exitosamente</p>
              : <>
                  <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, color: '#8880AA', marginBottom: 22 }}>Se enviará un correo recordatorio a <strong>{selectedRegs.filter(r => r.email).length}</strong> persona(s) seleccionada(s).</p>
                  <div style={{ display: 'flex', gap: 10 }}>
                    <button onClick={sendNow} disabled={sending} style={{ background: apc, color: '#FFF', border: 'none', padding: '11px 20px', borderRadius: 11, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 14, fontWeight: 700, cursor: 'pointer', flex: 1 }}>{sending ? 'Enviando...' : '✅ Sí, enviar'}</button>
                    <button onClick={() => setMode(null)} style={{ ...ghostBtn(), flex: 1 }}>Cancelar</button>
                  </div>
                </>
            }
          </div>
        </div>
      )}
      {mode === 'schedule' && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 99999, padding: 16 }}>
          <div style={{ background: '#FFF', borderRadius: 20, padding: '28px 24px', width: '100%', maxWidth: 380, boxShadow: '0 20px 60px rgba(0,0,0,.2)' }}>
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <div style={{ fontSize: 36, marginBottom: 8 }}>📅</div>
              <h3 style={{ fontFamily: "'Fraunces',Georgia,serif", fontSize: 18, color: '#1A1535' }}>Agendar reenvío</h3>
              <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 12, color: '#8880AA', marginTop: 4 }}>Para <strong>{selectedRegs.length}</strong> persona(s) seleccionada(s)</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div><label style={lbl()}>Fecha</label><input type="date" value={fecha} onChange={e => setFecha(e.target.value)} min={new Date().toISOString().split('T')[0]} style={{ ...inp(), fontSize: 15, width: '100%' }} /></div>
              <div><label style={lbl()}>Hora</label><input type="time" value={hora} onChange={e => setHora(e.target.value)} style={{ ...inp(), fontSize: 15, width: '100%' }} /></div>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
              <button onClick={schedule} disabled={!fecha} style={{ background: '#F0A070', color: '#FFF', border: 'none', padding: '14px 20px', borderRadius: 11, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 14, fontWeight: 700, cursor: fecha ? 'pointer' : 'not-allowed', flex: 1, opacity: fecha ? 1 : 0.5 }}>✅ Aceptar</button>
              <button onClick={() => setMode(null)} style={{ ...ghostBtn(), flex: 1, padding: '14px 20px' }}>Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
