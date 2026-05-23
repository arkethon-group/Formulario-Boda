import type { Config, Registration } from '../lib/types';

interface Props { regs: Registration[]; cfg: Config; onClose: () => void; }

export default function RespuestasModal({ regs, cfg, onClose }: Props) {
  const pc = cfg.primaryColor ?? '#7B6CF6';
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(26,21,53,.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: 16, animation: 'fadeIn .2s ease' }} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={{ background: '#FFF', borderRadius: 24, padding: '28px 24px', maxWidth: 500, width: '100%', maxHeight: '85vh', overflowY: 'auto', boxShadow: '0 24px 64px rgba(123,108,246,.22)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h3 style={{ fontFamily: "'Fraunces',Georgia,serif", fontSize: 20, color: '#1A1535' }}>👀 Respuestas de todos</h3>
          <button onClick={onClose} style={{ background: '#F5F2FF', border: 'none', borderRadius: 10, width: 34, height: 34, cursor: 'pointer', fontSize: 16, color: '#8880AA' }}>✕</button>
        </div>
        {regs.length === 0
          ? <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', color: '#C4BEDB', textAlign: 'center', padding: '32px 0' }}>Aún no hay respuestas registradas.</p>
          : <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {regs.map((r, i) => (
                <div key={r.id ?? i} style={{ background: '#FDFBFF', borderRadius: 14, padding: '14px 16px', border: '1px solid #EDE9F8' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <span style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 15, fontWeight: 800, color: '#1A1535' }}>{r.nombre}</span>
                    <span style={{ padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 700, background: (r.asistiraColor ?? '#888') + '18', color: r.asistiraColor ?? '#888' }}>Asistirá: {r.asistiraLabel ?? '—'}</span>
                  </div>
                  {r.tipoLabel && <div style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 12, color: '#8880AA', marginBottom: 2 }}>🎁 {r.tipoLabel}{r.regaloNombre ? ` · ${r.regaloNombre}` : ''}</div>}
                  <div style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 11, color: '#C4BEDB' }}>{r.ts ? new Date(r.ts).toLocaleDateString('es', { day: '2-digit', month: 'short', year: 'numeric' }) : ''}</div>
                </div>
              ))}
            </div>
        }
        <button onClick={onClose} style={{ background: `linear-gradient(135deg,${pc},${cfg.accentColor ?? '#F0A070'})`, color: '#FFF', border: 'none', padding: 13, borderRadius: 13, width: '100%', fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 14, fontWeight: 800, cursor: 'pointer', marginTop: 18 }}>Cerrar</button>
      </div>
    </div>
  );
}
