import { useState } from 'react';
import RespuestasModal from './RespuestasModal';
import type { Config, Registration } from '../lib/types';

interface Props { cfg: Config; nav: (v: string) => void; regs: Registration[]; }

export default function Landing({ cfg, nav, regs }: Props) {
  const [copied, setCopied] = useState('');
  const [showResp, setShowResp] = useState(false);
  const url = typeof window !== 'undefined' ? window.location.href.split('#')[0] : '';
  const copy = (v: string, k: string) => { navigator.clipboard?.writeText(v); setCopied(k); setTimeout(() => setCopied(''), 2500); };
  const pc = cfg.primaryColor, ac = cfg.accentColor;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, background: cfg.bgColor, position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'fixed', inset: 0, backgroundImage: `radial-gradient(ellipse at 20% 30%, ${pc}18 0%, transparent 55%), radial-gradient(ellipse at 80% 70%, ${ac}14 0%, transparent 55%)`, pointerEvents: 'none' }} />
      <div style={{ maxWidth: 460, width: '100%', position: 'relative' }}>
        <div style={{ textAlign: 'center', marginBottom: 34 }}>
          <div style={{ width: 82, height: 82, background: `linear-gradient(135deg, ${pc}, ${ac})`, borderRadius: 26, margin: '0 auto 20px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38, boxShadow: `0 12px 32px ${pc}30` }}>{cfg.landingEmoji ?? '🎊'}</div>
          <h1 style={{ fontFamily: "'Fraunces',Georgia,serif", fontSize: 30, fontWeight: 700, color: cfg.landingTitleColor ?? '#1A1535', marginBottom: 10, lineHeight: 1.2 }}>{cfg.title}</h1>
          <p style={{ color: cfg.landingSubtitleColor ?? '#8880AA', fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 15, lineHeight: 1.65 }}>{cfg.subtitle}</p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <button onClick={() => nav('form')} style={{ background: `linear-gradient(135deg, ${pc}, ${ac})`, color: '#fff', border: 'none', padding: '18px 24px', borderRadius: 16, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 16, fontWeight: 800, cursor: 'pointer', width: '100%', boxShadow: `0 8px 24px ${pc}35` }}>
            📝 &nbsp;Ir al Formulario de Registro
          </button>
          <button onClick={() => setShowResp(true)} style={{ background: 'transparent', color: pc, border: `2px solid ${pc}`, padding: '14px 24px', borderRadius: 16, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 15, fontWeight: 700, cursor: 'pointer', width: '100%' }}>
            👀 &nbsp;Ver respuestas ({regs.length})
          </button>
          <button onClick={() => nav('admin')} style={{ background: 'transparent', color: '#8880AA', border: '2px solid #E4DFF5', padding: '14px 24px', borderRadius: 16, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 15, fontWeight: 700, cursor: 'pointer', width: '100%' }}>
            🔐 &nbsp;Panel de Administrador
          </button>
        </div>
        <div style={{ marginTop: 26, background: '#F5F2FF', borderRadius: 16, padding: 18, border: '1px solid #E4DFF5' }}>
          <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 11, fontWeight: 800, color: '#8880AA', textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 10 }}>📤 Links para compartir</p>
          <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 12, color: '#3DAB7A', fontWeight: 700, marginBottom: 12 }}>✅ Quien abra el link irá directo al formulario</p>
          {[
            { label: 'Link del formulario (compartir con invitados):', val: url + '#form', key: 'form', color: pc },
            { label: 'Link del administrador (solo tú):', val: url + '#admin', key: 'admin', color: ac },
          ].map(({ label, val, key, color }) => (
            <div key={key} style={{ marginBottom: key === 'form' ? 12 : 0 }}>
              <span style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 11, color: '#AAA5C0', display: 'block', marginBottom: 4 }}>{label}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <code style={{ fontFamily: 'monospace', fontSize: 10, color, flex: 1, wordBreak: 'break-all', background: '#FFF', padding: '6px 10px', borderRadius: 8, border: '1px solid #E4DFF5' }}>{val}</code>
                <button onClick={() => copy(val, key)} style={{ background: copied === key ? '#E8F8EF' : '#FFF', border: `1px solid ${copied === key ? '#3DAB7A' : '#E4DFF5'}`, borderRadius: 8, padding: '6px 10px', cursor: 'pointer', fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 11, color: copied === key ? '#3DAB7A' : '#8880AA', whiteSpace: 'nowrap', fontWeight: 700 }}>
                  {copied === key ? '✓ Copiado' : 'Copiar'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
      {showResp && <RespuestasModal regs={regs} cfg={cfg} onClose={() => setShowResp(false)} />}
    </div>
  );
}
