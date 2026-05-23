import { useState, useEffect, useRef } from 'react';
import type { Registration, Agendamiento } from '../lib/types';

interface Props {
  regs: Registration[];
  pendientes: Agendamiento[];
  onClose: () => void;
  onHighlightReg: (id: string) => void;
  onHighlightAg: (id: string) => void;
  apc: string;
  dismissedTs: number;
  onDismiss: () => void;
}

export default function NotifPanel({ regs, pendientes, onClose, onHighlightReg, onHighlightAg, apc, dismissedTs, onDismiss }: Props) {
  const [section, setSection] = useState<'registros' | 'internas'>('registros');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setTimeout(onClose, 50);
    };
    setTimeout(() => document.addEventListener('pointerup', h), 200);
    return () => document.removeEventListener('pointerup', h);
  }, [onClose]);

  const recent = [...regs].filter(r => {
    if (!r.ts) return false;
    const d = new Date(r.ts).getTime();
    return d > (dismissedTs ?? 0) && (Date.now() - d) < 86400000 * 2;
  }).sort((a, b) => new Date(b.ts!).getTime() - new Date(a.ts!).getTime()).slice(0, 10);

  return (
    <>
      <style>{`
        .notif-panel{position:fixed;right:8px;top:70px;width:min(340px,calc(100vw - 16px));background:#FFF;border-radius:18px;box-shadow:0 12px 48px rgba(123,108,246,.22);z-index:99999;overflow:hidden;border:1px solid #EDE9F8;animation:scaleIn .18s ease;}
        @media(max-width:760px){.notif-panel{top:70px;bottom:auto;right:8px;left:8px;width:auto;border-radius:18px;}}
      `}</style>
      <div ref={ref} className="notif-panel">
        <div style={{ padding: '12px 16px', borderBottom: '1px solid #F0EDF8', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <span style={{ fontFamily: "'Fraunces',Georgia,serif", fontSize: 15, color: '#1A1535', fontWeight: 700 }}>🔔 Notificaciones</span>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <button onClick={onDismiss} style={{ background: '#FFF0F0', border: 'none', borderRadius: 8, padding: '5px 10px', cursor: 'pointer', fontSize: 11, fontWeight: 700, color: '#E55B5B', fontFamily: 'Plus Jakarta Sans,sans-serif' }}>🗑 Borrar</button>
            <button onClick={onClose} style={{ background: '#F5F2FF', border: 'none', borderRadius: 8, width: 28, height: 28, cursor: 'pointer', fontSize: 14, color: '#8880AA' }}>✕</button>
          </div>
        </div>
        <div style={{ display: 'flex', borderBottom: '1px solid #F0EDF8' }}>
          {[{ id: 'registros' as const, label: `Nuevos registros ${recent.length > 0 ? `(${recent.length})` : ''}` }, { id: 'internas' as const, label: `Recordatorios ${pendientes.length > 0 ? `(${pendientes.length})` : ''}` }].map(s => (
            <button key={s.id} onClick={() => setSection(s.id)} style={{ flex: 1, padding: '10px 8px', border: 'none', cursor: 'pointer', fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 12, fontWeight: 700, background: section === s.id ? `${apc}10` : '#FFF', color: section === s.id ? apc : '#8880AA', borderBottom: section === s.id ? `2px solid ${apc}` : '2px solid transparent' }}>
              {s.label}
            </button>
          ))}
        </div>
        <div style={{ maxHeight: 320, overflowY: 'auto' }}>
          {section === 'registros' && (
            recent.length === 0
              ? <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, color: '#C4BEDB', textAlign: 'center', padding: '24px 16px' }}>No hay registros recientes</p>
              : <div>{recent.map(r => (
                  <div key={r.id} onClick={() => onHighlightReg(r.id)} style={{ padding: '12px 16px', borderBottom: '1px solid #F5F2FE', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 36, height: 36, borderRadius: '50%', background: `${apc}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>👤</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, fontWeight: 700, color: '#1A1535', marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.nombre}</p>
                      <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 11, color: '#8880AA' }}>{r.ts ? new Date(r.ts).toLocaleDateString('es', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : ''}</p>
                    </div>
                    <span style={{ padding: '3px 8px', borderRadius: 20, fontSize: 10, fontWeight: 700, background: (r.asistiraColor ?? '#888') + '18', color: r.asistiraColor ?? '#888', whiteSpace: 'nowrap' }}>{r.asistiraLabel ?? '—'}</span>
                  </div>
                ))}</div>
          )}
          {section === 'internas' && (
            pendientes.length === 0
              ? <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, color: '#C4BEDB', textAlign: 'center', padding: '24px 16px' }}>No hay recordatorios pendientes</p>
              : <div>{pendientes.map(ag => (
                  <div key={ag.id} onClick={() => onHighlightAg(ag.id)} style={{ padding: '12px 16px', borderBottom: '1px solid #F5F2FE', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#FFF3E8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>⏰</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, fontWeight: 700, color: '#1A1535', marginBottom: 2 }}>Recordatorio listo</p>
                      <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 11, color: '#8880AA' }}>{new Date(ag.fechaHora).toLocaleDateString('es', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })} · {ag.total ?? 0} personas</p>
                    </div>
                    <span style={{ fontSize: 10, color: '#F0A070', fontFamily: 'Plus Jakarta Sans,sans-serif', fontWeight: 700 }}>Ver →</span>
                  </div>
                ))}</div>
          )}
        </div>
      </div>
    </>
  );
}
