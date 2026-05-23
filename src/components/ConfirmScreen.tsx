import { useState } from 'react';
import { sendConfirmEmail } from '../lib/email';
import { ghostBtn } from '../lib/styles';
import type { Config, Registration } from '../lib/types';

interface Props {
  reg: Registration;
  cfg: Config;
  onNew?: () => void;
  isModal?: boolean;
  onClose?: () => void;
}

export default function ConfirmScreen({ reg, cfg, onNew, isModal = false, onClose }: Props) {
  const [estat, setEstat] = useState<'idle' | 'sending' | 'sent' | 'err'>('idle');
  const [confirmResend, setConfirmResend] = useState(false);
  const c = cfg;

  const resend = async () => {
    setConfirmResend(false); setEstat('sending');
    try { await sendConfirmEmail(reg, cfg); setEstat('sent'); setTimeout(() => setEstat('idle'), 3000); }
    catch { setEstat('err'); setTimeout(() => setEstat('idle'), 3000); }
  };

  const getCustomMsg = (): string => {
    if (reg.asistiraId && c[`confirmMsg_${reg.asistiraId}`]) return c[`confirmMsg_${reg.asistiraId}`] as string;
    if (cfg.asistira && reg.asistiraLabel) {
      const opt = cfg.asistira.find(a => a.label.trim() === (reg.asistiraLabel ?? '').trim());
      if (opt && c[`confirmMsg_${opt.id}`]) return c[`confirmMsg_${opt.id}`] as string;
    }
    if (reg.asistiraLabel === 'No' && c.confirmMsgNo) return c.confirmMsgNo;
    if (reg.asistiraLabel === 'Sí' && c.confirmMsgSi) return c.confirmMsgSi;
    return '';
  };

  const rawMsg = getCustomMsg();
  const customMsg = rawMsg ? rawMsg.replace(/\{\{Nombre\}\}/g, reg.nombre ?? '') : '';

  const rows = [
    { label: 'Nombre', val: reg.nombre },
    { label: 'Correo', val: reg.email },
    { label: '¿Asistirá?', val: reg.asistiraLabel, color: reg.asistiraColor },
    { label: 'Tipo de regalo', val: reg.tipoLabel, color: reg.tipoColor },
    ...(reg.regaloNombre ? [{ label: 'Regalo escogido', val: reg.regaloNombre }] : []),
  ];

  const inner = (
    <div style={{ maxWidth: 460, width: '100%' }}>
      <div style={{ textAlign: 'center', marginBottom: 22 }}>
        <div style={{ fontSize: 50, marginBottom: 10 }}>{c.confirmEmoji ?? '🎉'}</div>
        <h2 style={{ fontFamily: "'Fraunces',Georgia,serif", fontSize: isModal ? 20 : 24, fontWeight: 700, color: c.confirmTitleColor ?? '#1A1535', marginBottom: 7 }}>{c.confirmTitle}</h2>
        {customMsg
          ? <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 14, color: c.confirmTextColor ?? '#8880AA', lineHeight: 1.7 }}>{customMsg}</p>
          : <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 14, color: c.confirmTextColor ?? '#8880AA', lineHeight: 1.7 }}>{c.confirmSubtitle} <strong style={{ color: c.confirmTitleColor ?? '#1A1535' }}>{reg.nombre}</strong>.</p>
        }
      </div>
      <div style={{ background: c.confirmNoteBg ?? '#FFF3E8', borderRadius: 12, padding: '13px 18px', marginBottom: 18, border: `1.5px solid ${c.confirmNoteColor ?? '#F0A070'}40` }}>
        <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 14, fontWeight: 700, color: c.confirmNoteColor ?? '#C05A20', textAlign: 'center', lineHeight: 1.55 }}>{c.confirmNote}</p>
      </div>
      <div style={{ background: c.confirmSummaryBg ?? '#F9F7FF', borderRadius: 13, padding: '16px 18px', marginBottom: 18 }}>
        <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 10, fontWeight: 800, color: '#9B96B8', textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 12 }}>Resumen de tu registro</p>
        {rows.map(row => (
          <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #EDE9F8' }}>
            <span style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, color: '#9B96B8', fontWeight: 600 }}>{row.label}</span>
            <span style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 14, fontWeight: 700, color: row.color ?? c.confirmTitleColor ?? '#1A1535' }}>{row.val ?? '—'}</span>
          </div>
        ))}
      </div>
      {reg.email && (
        <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 12, color: '#9B96B8', textAlign: 'center', marginBottom: 16 }}>
          {estat === 'sent' ? '✅ Correo enviado exitosamente' : estat === 'err' ? '⚠️ No se pudo enviar' : estat === 'sending' ? 'Enviando correo...' : cfg.ejPublicKey ? '📧 Se envió un correo a tu email' : ''}
        </p>
      )}
      {!isModal
        ? <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
            <button onClick={onNew} style={{ background: c.confirmPrimaryColor ?? '#7B6CF6', color: '#FFF', border: 'none', padding: '12px 22px', borderRadius: 12, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>+ Otra persona</button>
          </div>
        : <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            {confirmResend
              ? <div style={{ display: 'flex', gap: 8, width: '100%', justifyContent: 'center' }}>
                  <button onClick={resend} style={{ background: '#3DAB7A', color: '#FFF', border: 'none', padding: '10px 18px', borderRadius: 12, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>✅ Sí, enviar</button>
                  <button onClick={() => setConfirmResend(false)} style={ghostBtn()}>Cancelar</button>
                </div>
              : <button onClick={() => setConfirmResend(true)} disabled={estat !== 'idle'} style={{ background: estat === 'sent' ? '#3DAB7A' : (c.confirmPrimaryColor ?? '#7B6CF6'), color: '#FFF', border: 'none', padding: '11px 20px', borderRadius: 12, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 14, fontWeight: 700, cursor: 'pointer', opacity: estat !== 'idle' ? 0.7 : 1 }}>
                  {estat === 'sending' ? 'Enviando...' : estat === 'sent' ? '✅ Enviado' : '📧 Reenviar correo'}
                </button>
            }
            {onClose && <button onClick={onClose} style={ghostBtn()}>Cerrar</button>}
          </div>
      }
    </div>
  );

  if (isModal) return inner;
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: c.confirmBg ?? '#FAF8FF', padding: 20 }}>
      {inner}
    </div>
  );
}
