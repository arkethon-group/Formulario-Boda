import { useState } from 'react';
import Dropdown from './Dropdown';
import ConfirmScreen from './ConfirmScreen';
import RespuestasModal from './RespuestasModal';
import { sendConfirmEmail } from '../lib/email';
import { addRegClaimingGift } from '../lib/firebase';
import { validateName, validateEmail } from '../lib/sanitize';
import { inp, lbl } from '../lib/styles';
import type { Config, Registration, GiftCounts } from '../lib/types';

interface Props {
  cfg: Config;
  giftCounts: GiftCounts;
  addReg: (r: Omit<Registration, 'id'>) => Promise<Registration>;
  regs: Registration[];
}

const SUBMIT_COOLDOWN_MS = 5000;

export default function GuestForm({ cfg, giftCounts, addReg, regs }: Props) {
  const [nombre, setNombre] = useState('');
  const [nameErr, setNameErr] = useState('');
  const [email, setEmail] = useState('');
  const [emailErr, setEmailErr] = useState('');
  const [asistira, setAsistira] = useState('');
  const [tipo, setTipo] = useState('');
  const [regalo, setRegalo] = useState('');
  const [regaloOtro, setRegaloOtro] = useState('');
  const [doneReg, setDoneReg] = useState<Registration | null>(null);
  const [sending, setSending] = useState(false);
  const [sendErr, setSendErr] = useState('');
  const [showResp, setShowResp] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [lastSubmit, setLastSubmit] = useState(0);

  const showGift = cfg.tipoRegalo.find(t => t.id === tipo)?.showGift;

  const rawGiftOpts = cfg.gifts.map(g => {
    const used = giftCounts[g.id] ?? 0;
    const available = Math.max(0, g.qty - used);
    return { id: g.id, label: g.name, exhausted: available === 0 && g.qty > 0, color: '#2D2750', qty: g.qty, available };
  });
  const giftOpts = [
    ...rawGiftOpts.filter(g => !g.exhausted).sort((a, b) => (a.qty - a.available) - (b.qty - b.available)),
    { id: '__otro__', label: 'Otro:', color: '#8880AA', exhausted: false },
    ...rawGiftOpts.filter(g => g.exhausted),
  ];

  const canSend = nombre.trim() && !nameErr && email.trim() && !emailErr && asistira && tipo && (!showGift || regalo) && (regalo !== '__otro__' || regaloOtro.trim());

  const chkName = (v: string) => { setNombre(v); setNameErr(validateName(v)); };
  const chkEmail = (v: string) => { setEmail(v); setEmailErr(validateEmail(v)); };

  const submit = async () => {
    if (!canSend || sending) return;
    const now = Date.now();
    if (now - lastSubmit < SUBMIT_COOLDOWN_MS) return;
    setLastSubmit(now);
    setSending(true);

    const ao = cfg.asistira.find(a => a.id === asistira);
    const to = cfg.tipoRegalo.find(t => t.id === tipo);
    const go = cfg.gifts.find(g => g.id === regalo);
    const isOtro = regalo === '__otro__';
    const reg: Omit<Registration, 'id'> = {
      nombre: nombre.trim(),
      email: email.trim().toLowerCase(),
      asistiraLabel: ao?.label,
      asistiraColor: ao?.color,
      asistiraId: ao?.id,
      tipoLabel: to?.label,
      tipoColor: to?.color,
      tipoId: to?.id,
      regalo: showGift && !isOtro ? regalo : null,
      regaloNombre: showGift ? (isOtro ? regaloOtro.trim() : go?.name) : null,
      ts: new Date().toISOString(),
    };

    try {
      let saved: Registration;
      if (showGift && !isOtro && regalo && go) {
        saved = await addRegClaimingGift(reg, regalo, go.qty);
      } else {
        saved = await addReg(reg);
      }
      if (cfg.ejPublicKey && cfg.ejServiceId && cfg.ejTemplateId) {
        sendConfirmEmail(reg as Registration, cfg).catch(() => {});
      }
      setDoneReg(saved);
    } catch (e) {
      if (e instanceof Error && e.message === 'regalo-agotado') {
        setSendErr('Ese regalo ya fue escogido por alguien más. Por favor elige otro.');
        setShowConfirm(false);
        setRegalo('');
      } else {
        console.error('Error al guardar registro:', e);
        setSendErr('Hubo un error al enviar. Por favor intenta de nuevo.');
      }
    } finally {
      setSending(false);
    }
  };

  if (doneReg) return (
    <ConfirmScreen reg={doneReg} cfg={cfg} isModal={false}
      onNew={() => { setDoneReg(null); setNombre(''); setEmail(''); setNameErr(''); setEmailErr(''); setAsistira(''); setTipo(''); setRegalo(''); setRegaloOtro(''); }} />
  );

  const pc = cfg.primaryColor, bc = cfg.formBorderColor ?? '#E4DFF5';
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px 16px', background: cfg.bgColor, animation: 'fadeInUp .35s ease' }}>
      <div style={{ position: 'fixed', inset: 0, backgroundImage: `radial-gradient(ellipse at 10% 85%, ${pc}12 0%, transparent 55%), radial-gradient(ellipse at 90% 15%, ${cfg.accentColor}10 0%, transparent 55%)`, pointerEvents: 'none' }} />
      <div style={{ maxWidth: 480, width: '100%', background: cfg.cardBg, borderRadius: 24, padding: '34px 30px', boxShadow: '0 8px 40px rgba(123,108,246,.1)', position: 'relative', zIndex: 1 }}>
        <h1 style={{ fontFamily: "'Fraunces',Georgia,serif", fontSize: 24, fontWeight: 700, color: cfg.formTitleColor ?? '#1A1535', marginBottom: 6 }}>{cfg.title}</h1>
        <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 14, color: cfg.formSubtitleColor ?? '#8880AA', lineHeight: 1.65, marginBottom: 26 }}>{cfg.subtitle}</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div>
            <label style={lbl(cfg.formLabelColor ?? '#9B96B8')}>Nombre completo</label>
            <input value={nombre} onChange={e => chkName(e.target.value)} placeholder="Escribe tu nombre completo"
              style={{ ...inp(nameErr ? '#E55B5B' : bc), color: cfg.formInputColor ?? '#1A1535', boxShadow: nameErr ? '0 0 0 3px #E55B5B18' : 'none' }} />
            {nameErr && <p style={{ color: '#E55B5B', fontSize: 12, marginTop: 5, fontFamily: 'Plus Jakarta Sans,sans-serif', fontWeight: 600 }}>{nameErr}</p>}
          </div>
          <div>
            <label style={lbl(cfg.formLabelColor ?? '#9B96B8')}>Correo electrónico</label>
            <input value={email} onChange={e => chkEmail(e.target.value)} type="email" placeholder="ejemplo@correo.com"
              style={{ ...inp(emailErr ? '#E55B5B' : bc), color: cfg.formInputColor ?? '#1A1535', boxShadow: emailErr ? '0 0 0 3px #E55B5B18' : 'none' }} />
            {emailErr && <p style={{ color: '#E55B5B', fontSize: 12, marginTop: 5, fontFamily: 'Plus Jakarta Sans,sans-serif', fontWeight: 600 }}>{emailErr}</p>}
          </div>
          <div>
            <label style={lbl(cfg.formLabelColor ?? '#9B96B8')}>¿Asistirá?</label>
            <Dropdown options={cfg.asistira} value={asistira} onChange={setAsistira} primaryColor={pc} />
          </div>
          <div>
            <label style={lbl(cfg.formLabelColor ?? '#9B96B8')}>Tipo de regalo</label>
            <Dropdown options={cfg.tipoRegalo} value={tipo} onChange={v => { setTipo(v); setRegalo(''); }} primaryColor={pc} />
          </div>
          {showGift && (
            <div>
              <label style={lbl(cfg.formLabelColor ?? '#9B96B8')}>Regalo</label>
              <Dropdown options={giftOpts} value={regalo} onChange={v => { setRegalo(v); if (v !== '__otro__') setRegaloOtro(''); }} primaryColor={pc} showQty />
              {regalo === '__otro__' && (
                <input
                  autoFocus
                  value={regaloOtro}
                  onChange={e => setRegaloOtro(e.target.value)}
                  placeholder="Escribe el nombre del regalo"
                  style={{ ...inp(bc), color: cfg.formInputColor ?? '#1A1535', marginTop: 10 }}
                />
              )}
            </div>
          )}
          {sendErr && <p style={{ color: '#E55B5B', fontSize: 13, fontFamily: 'Plus Jakarta Sans,sans-serif', fontWeight: 600, textAlign: 'center', padding: '10px 0' }}>{sendErr}</p>}
          <button onClick={() => { if (canSend && !sending) setShowConfirm(true); }} disabled={!canSend || sending} style={{ background: canSend ? `linear-gradient(135deg, ${pc}, ${cfg.accentColor})` : '#EDE9F8', color: canSend ? (cfg.formBtnTextColor ?? '#FFF') : '#C4BEDB', border: 'none', padding: '17px 24px', borderRadius: 14, width: '100%', fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 16, fontWeight: 800, cursor: canSend ? 'pointer' : 'not-allowed', marginTop: 4, boxShadow: canSend ? `0 6px 20px ${pc}35` : 'none' }}>
            {sending ? 'Enviando...' : 'Enviar Registro'}
          </button>
          <button onClick={() => setShowResp(true)} style={{ background: 'transparent', border: '1.5px solid #E4DFF5', color: '#8880AA', padding: 11, borderRadius: 12, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
            👀 Ver respuestas de otros ({regs.length})
          </button>
        </div>
      </div>
      {showResp && <RespuestasModal regs={regs} cfg={cfg} onClose={() => setShowResp(false)} />}

      {showConfirm && (() => {
        const ao = cfg.asistira.find(a => a.id === asistira);
        const to = cfg.tipoRegalo.find(t => t.id === tipo);
        const go = cfg.gifts.find(g => g.id === regalo);
        const regaloDisplay = regalo === '__otro__' ? regaloOtro.trim() : go?.name;
        const rows = [
          { label: 'Nombre', value: nombre.trim() },
          { label: 'Correo', value: email.trim() },
          { label: '¿Asistirá?', value: ao?.label ?? '—', color: ao?.color },
          { label: 'Tipo de regalo', value: to?.label ?? '—', color: to?.color },
          ...(showGift && regaloDisplay ? [{ label: 'Regalo escogido', value: regaloDisplay }] : []),
        ];
        return (
          <div onClick={() => setShowConfirm(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(26,21,53,.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: 20, animation: 'fadeIn .18s ease' }}>
            <div onClick={e => e.stopPropagation()} style={{ background: cfg.cardBg, borderRadius: 24, padding: '32px 28px', maxWidth: 420, width: '100%', boxShadow: '0 24px 64px rgba(0,0,0,.28)', animation: 'scaleIn .22s cubic-bezier(.22,.68,0,1.2)' }}>
              <div style={{ textAlign: 'center', marginBottom: 22 }}>
                <div style={{ fontSize: 38, marginBottom: 10 }}>📋</div>
                <h2 style={{ fontFamily: "'Fraunces',Georgia,serif", fontSize: 22, fontWeight: 700, color: cfg.formTitleColor ?? '#1A1535', marginBottom: 6 }}>¿Confirmas tu registro?</h2>
                <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, color: cfg.formSubtitleColor ?? '#8880AA' }}>Revisa tus datos antes de enviar</p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 26 }}>
                {rows.map(row => (
                  <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: '#F8F6FF', borderRadius: 12, gap: 12 }}>
                    <span style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 12, fontWeight: 700, color: '#9B96B8', textTransform: 'uppercase', letterSpacing: '.05em', flexShrink: 0 }}>{row.label}</span>
                    <span style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 14, fontWeight: 800, color: row.color ?? (cfg.formInputColor ?? '#1A1535'), textAlign: 'right' }}>{row.value}</span>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <button onClick={() => { setShowConfirm(false); submit(); }} style={{ background: `linear-gradient(135deg, ${pc}, ${cfg.accentColor})`, color: cfg.formBtnTextColor ?? '#FFF', border: 'none', padding: '16px 24px', borderRadius: 14, width: '100%', fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 16, fontWeight: 800, cursor: 'pointer', boxShadow: `0 6px 20px ${pc}35` }}>
                  ✓ Sí, confirmar
                </button>
                <button onClick={() => setShowConfirm(false)} style={{ background: 'transparent', border: `1.5px solid ${cfg.formBorderColor ?? '#E4DFF5'}`, color: '#8880AA', padding: '14px 24px', borderRadius: 14, width: '100%', fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 15, fontWeight: 700, cursor: 'pointer' }}>
                  Volver al formulario
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
