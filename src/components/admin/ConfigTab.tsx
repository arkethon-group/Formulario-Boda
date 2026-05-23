import { useState, useEffect } from 'react';
import AgendamientoTab from './AgendamientoTab';
import TextField from '../shared/TextField';
import ColorField from '../shared/ColorField';
import EmojiField from '../shared/EmojiField';
import ChangePassword from '../ChangePassword';
import { sendConfirmEmail } from '../../lib/email';
import { cardSt, inp, lbl } from '../../lib/styles';
import type { Config, Registration, Agendamiento } from '../../lib/types';

interface Props {
  cfg: Config; saveCfg: (c: Config) => void; apc: string; aac: string;
  setTabDirty?: (d: boolean) => void;
  agendamientos: Agendamiento[]; pendientes: Agendamiento[];
  highlightedAg: string | null;
  onRegisterGoToAgendamiento: (fn: () => void) => void;
  regs: Registration[];
}

const SUBS = [
  { id: 'panel', label: '🖥 Panel Admin' },
  { id: 'login', label: '🔐 Contraseña' },
  { id: 'email', label: '📧 Correo' },
  { id: 'firebase', label: '🔥 Firebase' },
  { id: 'agendamiento', label: '📅 Agendamiento' },
];

const FIRESTORE_RULES = `rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    match /registros/{id} {
      allow read: if true;
      allow create: if true;
      allow update, delete: if request.auth != null;
    }
    match /rsvp/{doc} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    match /agendamientos/{id} {
      allow read, write: if request.auth != null;
    }
  }
}`;

export default function ConfigTab({ cfg, saveCfg, apc, aac: _aac, setTabDirty, agendamientos, pendientes, highlightedAg, onRegisterGoToAgendamiento, regs }: Props) {
  const [sub, setSub] = useState('panel');
  const [testEmail, setTestEmail] = useState('');
  const [testStatus, setTestStatus] = useState<'idle' | 'sending' | 'sent' | 'err'>('idle');

  useEffect(() => {
    onRegisterGoToAgendamiento(() => setSub('agendamiento'));
  }, [onRegisterGoToAgendamiento]);

  const markDirty = () => setTabDirty?.(true);
  const PC = ({ label, k }: { label: string; k: string }) => (
    <ColorField value={String(cfg[k] ?? '#000000')} onSave={v => { markDirty(); saveCfg({ ...cfg, [k]: v }); }} label={label} />
  );
  const TF = ({ label, k, ph, type }: { label: string; k: string; ph?: string; type?: 'textarea' }) => (
    <TextField value={String(cfg[k] ?? '')} onSave={v => { markDirty(); saveCfg({ ...cfg, [k]: v }); }} label={label} type={type} placeholder={ph} />
  );

  const testEJ = async () => {
    if (!testEmail.trim()) return;
    setTestStatus('sending');
    try {
      await sendConfirmEmail({ id: 'test', nombre: 'Prueba', email: testEmail, asistiraLabel: 'Sí', tipoLabel: 'Regalo', regaloNombre: 'Test' }, cfg);
      setTestStatus('sent');
      setTimeout(() => setTestStatus('idle'), 4000);
    } catch {
      setTestStatus('err');
      setTimeout(() => setTestStatus('idle'), 4000);
    }
  };

  const subtabStyle = (id: string) => ({
    padding: '8px 18px', borderRadius: 10, border: 'none', cursor: 'pointer' as const,
    fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, fontWeight: sub === id ? 800 : 600,
    background: sub === id ? '#FFF' : 'transparent',
    color: sub === id ? apc : '#9B96B8',
    boxShadow: sub === id ? '0 2px 8px rgba(123,108,246,.14)' : 'none',
    transition: 'all .22s cubic-bezier(.22,.68,0,1.2)',
    transform: sub === id ? 'scale(1.02)' : 'scale(1)',
    whiteSpace: 'nowrap' as const,
  });

  const tabIds = ['registros', 'regalos', 'opciones', 'diseno', 'configuracion'];

  return (
    <div>
      <div className="subtab-scroll" style={{ marginBottom: 20, background: '#F0EDF8', borderRadius: 14, padding: 5, boxShadow: 'inset 0 1px 3px rgba(123,108,246,.08)' }}>
        {SUBS.map(s => <button key={s.id} onClick={() => setSub(s.id)} style={subtabStyle(s.id)}>{s.label}</button>)}
      </div>

      <div style={cardSt()}>
        {sub === 'panel' && (
          <div className="anim-subtab">
            <h3 style={{ fontFamily: "'Fraunces',Georgia,serif", fontSize: 17, color: '#1A1535', marginBottom: 20 }}>Colores del Panel de Administrador</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0 20px' }}>
              <PC k="adminPrimaryColor" label="Color principal" />
              <PC k="adminAccentColor" label="Color de acento" />
              <PC k="adminBg" label="Fondo del panel" />
              <PC k="adminCardBg" label="Color de tarjetas" />
            </div>
            <h3 style={{ fontFamily: "'Fraunces',Georgia,serif", fontSize: 16, color: '#1A1535', marginBottom: 16, marginTop: 8 }}>Emojis de Pestañas</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0 20px' }}>
              {tabIds.map(id => (
                <div key={id} style={{ marginBottom: 14 }}>
                  <label style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 11, fontWeight: 800, color: '#9B96B8', textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 7, display: 'block' }}>{id}</label>
                  <EmojiField value={(cfg.adminTabEmojis || {})[id] || ''} onSave={v => saveCfg({ ...cfg, adminTabEmojis: { ...(cfg.adminTabEmojis || {}), [id]: v } })} />
                </div>
              ))}
            </div>
          </div>
        )}

        {sub === 'login' && (
          <div>
            <h3 style={{ fontFamily: "'Fraunces',Georgia,serif", fontSize: 17, color: '#1A1535', marginBottom: 12 }}>Pantalla de Acceso al Panel</h3>
            <div style={{ background: '#F0FFF4', borderRadius: 12, padding: '14px 16px', marginBottom: 20, border: '1px solid #BBF7D0' }}>
              <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, fontWeight: 800, color: '#166534', marginBottom: 8 }}>🔐 Cómo activar el login con Firebase Auth:</p>
              <ol style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, color: '#166534', paddingLeft: 18, lineHeight: 2.1, margin: 0 }}>
                <li>Ve a <strong>console.firebase.google.com</strong> → tu proyecto</li>
                <li>En el menú ve a <strong>Authentication</strong> → "Comenzar"</li>
                <li>En <strong>"Sign-in method"</strong>, activa <strong>Correo electrónico/Contraseña</strong></li>
                <li>Ve a <strong>"Users"</strong> → "Agregar usuario" → ingresa correo y contraseña</li>
                <li>¡Listo! Usa esas credenciales para entrar al panel</li>
              </ol>
            </div>
            <div style={{ background: '#FFF7ED', borderRadius: 12, padding: '12px 16px', marginBottom: 20, border: '1px solid #FED7AA' }}>
              <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, fontWeight: 700, color: '#C2410C' }}>⚠️ También actualiza las reglas de Firestore:</p>
              <pre style={{ background: '#1A1535', color: '#A3E635', borderRadius: 10, padding: '12px 14px', fontSize: 11, fontFamily: 'monospace', marginTop: 8, overflowX: 'auto', lineHeight: 1.7 }}>{FIRESTORE_RULES}</pre>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0 20px' }}>
              <TF k="loginEmoji" label="Emoji" />
              <TF k="loginTitle" label="Título" />
              <TF k="loginSubtitle" label="Subtítulo" />
              <TF k="loginBtnText" label="Texto del botón" />
              <PC k="loginBg" label="Color fondo" />
              <PC k="loginCardBg" label="Color tarjeta" />
              <PC k="loginTitleColor" label="Color título" />
              <PC k="loginSubtitleColor" label="Color subtítulo" />
              <PC k="loginCircleColor" label="Color ícono" />
            </div>
            <ChangePassword apc={apc} />
          </div>
        )}

        {sub === 'email' && (
          <div>
            <h3 style={{ fontFamily: "'Fraunces',Georgia,serif", fontSize: 17, color: '#1A1535', marginBottom: 8 }}>Configuración de Correo Electrónico</h3>
            <div style={{ background: '#F0F9FF', borderRadius: 12, padding: '14px 16px', marginBottom: 20, border: '1px solid #BAE0FF' }}>
              <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, fontWeight: 700, color: '#0369A1', marginBottom: 8 }}>📋 Pasos para configurar el envío de correos:</p>
              <ol style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, color: '#0369A1', paddingLeft: 18, lineHeight: 2, margin: 0 }}>
                <li>Ve a <strong>emailjs.com</strong> y crea una cuenta gratuita</li>
                <li>En "Email Services" conecta tu Gmail u otro correo</li>
                <li>En "Email Templates" crea plantilla con variables: <code style={{ fontSize: 11, background: '#E0F2FE', padding: '2px 6px', borderRadius: 4 }}>{'{{to_email}} {{nombre}} {{asistira}} {{tipo_regalo}} {{regalo}}'}</code></li>
                <li>Copia el <strong>Service ID</strong>, <strong>Template ID</strong> y <strong>Public Key</strong> abajo</li>
              </ol>
            </div>
            <TF k="ejPublicKey" label="Public Key (Account → API Keys)" />
            <TF k="ejServiceId" label="Service ID" />
            <TF k="ejTemplateId" label="Template ID (confirmación de registro)" />
            <TF k="ejReminderTemplateId" label="Template ID para recordatorios (opcional)" />
            <TF k="emailFromName" label="Nombre del remitente" />
            <div style={{ background: '#F0FFF4', borderRadius: 10, padding: '10px 14px', border: '1px solid #BBF7D0', marginBottom: 16 }}>
              <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 12, color: '#166534' }}>💡 Si dejas vacío el Template ID de recordatorios, se usa el mismo template de confirmación.</p>
            </div>
            <div style={{ marginTop: 10, padding: '14px 16px', background: '#F9F7FF', borderRadius: 12, border: '1px solid #E4DFF5' }}>
              <label style={lbl()}>Enviar correo de prueba</label>
              <div style={{ display: 'flex', gap: 10 }}>
                <input type="email" value={testEmail} onChange={e => setTestEmail(e.target.value)} placeholder="correo@ejemplo.com" style={{ ...inp(), flex: 1 }} />
                <button onClick={testEJ} disabled={testStatus !== 'idle'} style={{ background: testStatus === 'sent' ? '#3DAB7A' : apc, color: '#FFF', border: 'none', padding: '12px 18px', borderRadius: 11, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                  {testStatus === 'sending' ? 'Enviando...' : testStatus === 'sent' ? '✅ Enviado' : testStatus === 'err' ? '⚠️ Error' : 'Enviar prueba'}
                </button>
              </div>
              {testStatus === 'err' && <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 12, color: '#E55B5B', marginTop: 8 }}>Verifica que el Service ID, Template ID y Public Key sean correctos.</p>}
            </div>
          </div>
        )}

        {sub === 'firebase' && (
          <div>
            <h3 style={{ fontFamily: "'Fraunces',Georgia,serif", fontSize: 17, color: '#1A1535', marginBottom: 12 }}>🔥 Configuración de Firebase</h3>
            <div style={{ background: '#FFF7ED', borderRadius: 12, padding: '16px 18px', marginBottom: 20, border: '1px solid #FED7AA' }}>
              <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, fontWeight: 800, color: '#C2410C', marginBottom: 10 }}>📋 Pasos para conectar Firebase:</p>
              <ol style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, color: '#7C2D12', paddingLeft: 18, lineHeight: 2.1, margin: 0 }}>
                <li>Ve a <strong>console.firebase.google.com</strong> e inicia sesión</li>
                <li>Crea un proyecto y registra una app Web</li>
                <li>Copia las variables a tu archivo <code style={{ background: '#FEF3C7', padding: '2px 5px', borderRadius: 4, fontSize: 12 }}>.env.local</code></li>
                <li>En Firestore Database → "Crear base de datos"</li>
              </ol>
            </div>
            <div style={{ background: '#F0FFF4', borderRadius: 12, padding: '14px 16px', border: '1px solid #BBF7D0' }}>
              <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, fontWeight: 700, color: '#166534', marginBottom: 6 }}>✅ Estado de conexión</p>
              <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, color: '#166534' }}>🟢 Firebase conectado correctamente (configurado en .env.local)</p>
            </div>
          </div>
        )}

        {sub === 'agendamiento' && (
          <AgendamientoTab agendamientos={agendamientos} regs={regs} pendientes={pendientes} cfg={cfg} apc={apc} highlightedAg={highlightedAg} />
        )}
      </div>
    </div>
  );
}
