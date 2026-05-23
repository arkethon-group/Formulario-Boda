import { useState } from 'react';
import { sendReminderEmail } from '../../lib/email';
import { updateAgendamiento, deleteAgendamiento } from '../../lib/firebase';
import { ghostBtn, inp } from '../../lib/styles';
import EditableRecipients from './EditableRecipients';
import type { Config, Registration, Agendamiento } from '../../lib/types';

interface Props { agendamientos: Agendamiento[]; regs: Registration[]; pendientes: Agendamiento[]; cfg: Config; apc: string; highlightedAg: string | null; }

export default function AgendamientoTab({ agendamientos, regs, pendientes, cfg, apc, highlightedAg }: Props) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [editFecha, setEditFecha] = useState('');
  const [editHora, setEditHora] = useState('');
  const [confirmDelId, setConfirmDelId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [sending, setSending] = useState<string | null>(null);
  const [agView, setAgView] = useState<'pendientes' | 'enviados'>('pendientes');
  const [savingEdit, setSavingEdit] = useState(false);

  const sorted = [...agendamientos].sort((a, b) => new Date(a.fechaHora).getTime() - new Date(b.fechaHora).getTime());
  const listaPendientes = sorted.filter(ag => !ag.ejecutado);
  const listaEnviados = sorted.filter(ag => ag.ejecutado);
  const listaActual = agView === 'pendientes' ? listaPendientes : listaEnviados;

  const fmtFecha = (dt: string) => {
    const d = new Date(dt);
    return d.toLocaleDateString('es', { day: '2-digit', month: 'long', year: 'numeric' }) + ' - ' + d.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' });
  };

  const sendAg = async (ag: Agendamiento) => {
    setSending(ag.id);
    for (const r of (ag.registros ?? [])) {
      const fullReg = regs.find(x => x.id === r.id) ?? (r as unknown as Registration);
      if (!fullReg.email) continue;
      try { await sendReminderEmail(fullReg, cfg); } catch { /* silent */ }
    }
    await updateAgendamiento(ag.id, { ejecutado: true, ejecutadoEn: new Date().toISOString() });
    setSending(null);
  };

  const startEdit = (ag: Agendamiento) => {
    const dt = new Date(ag.fechaHora);
    setEditFecha(`${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`);
    setEditHora(`${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`);
    setEditId(ag.id);
  };

  const saveEdit = async () => {
    if (!editFecha || savingEdit) return;
    setSavingEdit(true);
    try {
      const [y, mo, d] = editFecha.split('-').map(Number);
      const [h, mi] = editHora.split(':').map(Number);
      await updateAgendamiento(editId!, { fechaHora: new Date(y, mo - 1, d, h || 0, mi || 0, 0).toISOString() });
      setEditId(null);
    } catch { /* silent */ } finally { setSavingEdit(false); }
  };

  return (
    <div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {(['pendientes', 'enviados'] as const).map(v => (
          <button key={v} onClick={() => setAgView(v)} style={{ padding: '8px 16px', border: agView === v ? 'none' : '1.5px solid #E4DFF5', borderRadius: 10, cursor: 'pointer', fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, fontWeight: 700, background: agView === v ? `${apc}15` : '#FFF', color: agView === v ? apc : '#8880AA' }}>
            {v === 'pendientes' ? `📅 Pendientes${listaPendientes.length > 0 ? ` (${listaPendientes.length})` : ''}` : `✅ Enviados${listaEnviados.length > 0 ? ` (${listaEnviados.length})` : ''}`}
          </button>
        ))}
      </div>
      {listaActual.length === 0 && (
        <div style={{ textAlign: 'center', padding: '40px 0', color: '#C4BEDB', fontFamily: 'Plus Jakarta Sans,sans-serif' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>{agView === 'pendientes' ? '📅' : '✅'}</div>
          <p>{agView === 'pendientes' ? 'No hay agendamientos pendientes.' : 'No hay agendamientos enviados aún.'}</p>
          {agView === 'pendientes' && <p style={{ fontSize: 12, marginTop: 6 }}>Crea uno desde Registros → 🔔 Recordatorio → Agendar reenvío</p>}
        </div>
      )}
      {pendientes.length > 0 && agView === 'pendientes' && (
        <div style={{ background: '#FFF3CD', borderRadius: 12, padding: '12px 16px', marginBottom: 16, border: '1px solid #FFC107', display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 20 }}>⏰</span>
          <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, fontWeight: 700, color: '#856404' }}>{pendientes.length} agendamiento(s) listo(s) para enviar.</p>
        </div>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {listaActual.map(ag => {
          const isPending = pendientes.find(p => p.id === ag.id);
          const isExpanded = expandedId === ag.id;
          const isEditing = editId === ag.id;
          return (
            <div key={ag.id} style={{ borderRadius: 14, border: `2px solid ${ag.ejecutado ? '#C3F0D6' : isPending ? '#FFC107' : '#EDE9F8'}`, overflow: 'hidden', background: ag.ejecutado ? '#F0FFF7' : isPending ? '#FFFBEA' : '#FFF' }}>
              <div id={`ag-row-${ag.id}`} onClick={() => setExpandedId(isExpanded ? null : ag.id)} className={highlightedAg === ag.id ? 'reg-highlight' : ''} style={{ padding: '14px 16px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 18 }}>{ag.ejecutado ? '✅' : isPending ? '⏰' : '📅'}</span>
                {isEditing ? (
                  <div style={{ display: 'flex', gap: 8, flex: 1, alignItems: 'center', flexWrap: 'wrap' }} onClick={e => e.stopPropagation()}>
                    <input type="date" value={editFecha} onChange={e => setEditFecha(e.target.value)} style={{ ...inp(), flex: 1, minWidth: 120, padding: '8px 10px' }} />
                    <input type="time" value={editHora} onChange={e => setEditHora(e.target.value)} style={{ ...inp(), width: 110, padding: '8px 10px' }} />
                    <button onClick={saveEdit} disabled={savingEdit} style={{ background: '#3DAB7A', color: '#FFF', border: 'none', padding: '8px 14px', borderRadius: 9, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>{savingEdit ? 'Guardando...' : '✓ Guardar'}</button>
                    <button onClick={() => setEditId(null)} style={{ ...ghostBtn(), padding: '8px 12px' }}>✕</button>
                  </div>
                ) : (
                  <div style={{ flex: 1 }}>
                    <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 14, fontWeight: 800, color: '#1A1535', marginBottom: 2 }}>Agendamiento {fmtFecha(ag.fechaHora)}</p>
                    <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 12, color: '#8880AA' }}>{ag.total ?? 0} destinatario(s) · {ag.ejecutado ? 'Enviado ✅' : isPending ? 'Listo para enviar' : 'Programado'}</p>
                  </div>
                )}
                {!isEditing && (
                  <div style={{ display: 'flex', gap: 6 }} onClick={e => e.stopPropagation()}>
                    {!ag.ejecutado && isPending && (
                      <button onClick={() => sendAg(ag)} disabled={sending === ag.id} style={{ background: '#3DAB7A', color: '#FFF', border: 'none', padding: '7px 12px', borderRadius: 9, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
                        {sending === ag.id ? 'Enviando...' : '📧 Enviar ahora'}
                      </button>
                    )}
                    {!ag.ejecutado && <button onClick={() => startEdit(ag)} style={{ background: '#F0EDF8', border: 'none', borderRadius: 9, padding: '7px 10px', cursor: 'pointer', fontSize: 14 }}>✏️</button>}
                    <button onClick={() => setConfirmDelId(ag.id)} style={{ background: '#FFF0F0', border: 'none', borderRadius: 9, padding: '7px 10px', cursor: 'pointer', fontSize: 14 }}>🗑</button>
                  </div>
                )}
              </div>
              {isExpanded && <EditableRecipients ag={ag} regs={regs} apc={apc} readOnly={!!ag.ejecutado} />}
            </div>
          );
        })}
      </div>
      {confirmDelId && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 99999, padding: 20 }}>
          <div style={{ background: '#FFF', borderRadius: 18, padding: '28px 26px', maxWidth: 340, width: '100%', textAlign: 'center', boxShadow: '0 20px 60px rgba(0,0,0,.2)' }}>
            <div style={{ fontSize: 36, marginBottom: 12 }}>🗑</div>
            <h3 style={{ fontFamily: "'Fraunces',Georgia,serif", fontSize: 18, color: '#1A1535', marginBottom: 8 }}>¿Eliminar agendamiento?</h3>
            <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, color: '#8880AA', marginBottom: 22 }}>Esta acción no se puede deshacer.</p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={async () => { setDeleting(true); try { await deleteAgendamiento(confirmDelId); } catch { /* silent */ } finally { setDeleting(false); setConfirmDelId(null); } }} disabled={deleting} style={{ background: '#E55B5B', color: '#FFF', border: 'none', padding: '11px 20px', borderRadius: 11, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 14, fontWeight: 700, cursor: 'pointer', flex: 1 }}>{deleting ? 'Eliminando...' : 'Eliminar'}</button>
              <button onClick={() => setConfirmDelId(null)} style={{ ...ghostBtn(), flex: 1 }}>Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
