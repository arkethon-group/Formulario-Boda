import { useState } from 'react';
import { fbSignIn } from '../lib/firebase';
import { inp, lbl } from '../lib/styles';
import type { Config } from '../lib/types';

interface Props { cfg: Config; nav: (v: string) => void; }

export default function AdminLogin({ cfg, nav }: Props) {
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const pc = cfg.loginCircleColor ?? '#7B6CF6';

  const tryLogin = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!email.trim() || !pass.trim()) { setErr('Ingresa tu correo y contraseña'); return; }
    setLoading(true); setErr('');
    try {
      await fbSignIn(email.trim(), pass);
    } catch (ex: unknown) {
      const code = (ex as { code?: string }).code ?? '';
      if (code.includes('user-not-found') || code.includes('wrong-password') || code.includes('invalid-credential'))
        setErr('Correo o contraseña incorrectos');
      else if (code.includes('too-many-requests'))
        setErr('Demasiados intentos. Intenta más tarde');
      else if (code.includes('invalid-email'))
        setErr('Correo no válido');
      else
        setErr('Error al iniciar sesión. Verifica tus datos');
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, background: cfg.loginBg ?? '#FAF8FF' }}>
      <div style={{ maxWidth: 360, width: '100%', background: cfg.loginCardBg ?? '#FFF', borderRadius: 24, padding: '40px 32px', boxShadow: '0 8px 40px rgba(123,108,246,.12)', textAlign: 'center' }}>
        <div style={{ width: 74, height: 74, background: `${pc}15`, borderRadius: 22, margin: '0 auto 20px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, border: `2px solid ${pc}25` }}>
          {cfg.loginEmoji ?? '🔐'}
        </div>
        <h2 style={{ fontFamily: "'Fraunces',Georgia,serif", fontSize: 22, color: cfg.loginTitleColor ?? '#1A1535', marginBottom: 6 }}>{cfg.loginTitle ?? 'Panel de Administrador'}</h2>
        <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, color: cfg.loginSubtitleColor ?? '#8880AA', marginBottom: 24 }}>{cfg.loginSubtitle ?? 'Ingresa con tu cuenta de administrador'}</p>
        <form onSubmit={tryLogin} style={{ display: 'flex', flexDirection: 'column', gap: 14, textAlign: 'left' }}>
          <div>
            <label style={lbl()}>Correo electrónico</label>
            <input type="email" value={email} onChange={e => { setEmail(e.target.value); setErr(''); }}
              placeholder="admin@ejemplo.com" autoComplete="email" style={{ ...inp(), width: '100%', color: '#1A1535' }} />
          </div>
          <div>
            <label style={lbl()}>Contraseña</label>
            <input type="password" value={pass} onChange={e => { setPass(e.target.value); setErr(''); }}
              placeholder="••••••••" autoComplete="current-password" style={{ ...inp(), width: '100%', color: '#1A1535' }} />
          </div>
          {err && <p style={{ color: '#E55B5B', fontSize: 13, fontFamily: 'Plus Jakarta Sans,sans-serif', fontWeight: 600, textAlign: 'center', margin: 0 }}>{err}</p>}
          <button type="submit" disabled={loading} style={{ background: loading ? '#EDE9F8' : `linear-gradient(135deg,${pc},${pc}BB)`, color: loading ? '#C4BEDB' : '#FFF', border: 'none', padding: 14, borderRadius: 13, width: '100%', fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 15, fontWeight: 800, cursor: loading ? 'not-allowed' : 'pointer', boxShadow: loading ? 'none' : `0 6px 20px ${pc}35`, marginTop: 4 }}>
            {loading ? 'Verificando...' : cfg.loginBtnText ?? 'Ingresar'}
          </button>
        </form>
        <button onClick={() => nav('landing')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#C4BEDB', fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, fontWeight: 600, marginTop: 18, display: 'block', width: '100%' }}>← Volver al inicio</button>
      </div>
    </div>
  );
}
