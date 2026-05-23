import { useState } from 'react';
import { fbChangePassword } from '../lib/firebase';
import { inp, lbl } from '../lib/styles';

interface Props { apc: string; }

export default function ChangePassword({ apc }: Props) {
  const [cur, setCur] = useState('');
  const [newP, setNewP] = useState('');
  const [conf, setConf] = useState('');
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const handleChange = async () => {
    if (!cur.trim()) { setMsg({ type: 'err', text: 'Ingresa tu contraseña actual' }); return; }
    if (newP.length < 6) { setMsg({ type: 'err', text: 'La nueva contraseña debe tener al menos 6 caracteres' }); return; }
    if (newP !== conf) { setMsg({ type: 'err', text: 'Las contraseñas nuevas no coinciden' }); return; }
    setLoading(true); setMsg(null);
    try {
      await fbChangePassword(cur, newP);
      setCur(''); setNewP(''); setConf('');
      setMsg({ type: 'ok', text: '✅ Contraseña cambiada exitosamente' });
      setTimeout(() => setMsg(null), 4000);
    } catch (ex: unknown) {
      const code = (ex as { code?: string }).code ?? '';
      if (code.includes('wrong-password') || code.includes('invalid-credential'))
        setMsg({ type: 'err', text: 'La contraseña actual es incorrecta' });
      else if (code.includes('weak-password'))
        setMsg({ type: 'err', text: 'La nueva contraseña es demasiado débil' });
      else
        setMsg({ type: 'err', text: 'Error al cambiar contraseña' });
    } finally { setLoading(false); }
  };

  return (
    <div style={{ marginTop: 24, borderTop: '1px solid #EDE9F8', paddingTop: 20 }}>
      <h4 style={{ fontFamily: "'Fraunces',Georgia,serif", fontSize: 15, color: '#1A1535', marginBottom: 14 }}>🔑 Cambiar contraseña del panel</h4>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div><label style={lbl()}>Contraseña actual</label><input type="password" value={cur} onChange={e => setCur(e.target.value)} placeholder="••••••••" autoComplete="current-password" style={inp()} /></div>
        <div><label style={lbl()}>Nueva contraseña (mín. 6 caracteres)</label><input type="password" value={newP} onChange={e => setNewP(e.target.value)} placeholder="••••••••" autoComplete="new-password" style={inp()} /></div>
        <div><label style={lbl()}>Confirmar nueva contraseña</label><input type="password" value={conf} onChange={e => setConf(e.target.value)} placeholder="••••••••" autoComplete="new-password" style={inp()} /></div>
        {msg && <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, fontWeight: 700, color: msg.type === 'ok' ? '#3DAB7A' : '#E55B5B' }}>{msg.text}</p>}
        <button onClick={handleChange} disabled={loading} style={{ background: loading ? '#EDE9F8' : apc, color: loading ? '#C4BEDB' : '#FFF', border: 'none', padding: '12px 20px', borderRadius: 12, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 14, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer' }}>
          {loading ? 'Cambiando...' : 'Cambiar contraseña'}
        </button>
      </div>
    </div>
  );
}
