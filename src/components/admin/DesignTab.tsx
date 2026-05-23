import { useState, useEffect } from 'react';
import ModalTextField from '../shared/ModalTextField';
import ColorField from '../shared/ColorField';
import { cardSt } from '../../lib/styles';
import type { Config } from '../../lib/types';

interface Props { cfg: Config; saveCfg: (c: Config) => void; apc: string; setTabDirty?: (d: boolean) => void; }

const SUBS = [
  { id: 'formulario', label: '📝 Formulario' },
  { id: 'inicio', label: '🏠 Inicio' },
  { id: 'confirmacion', label: '🎉 Confirmación' },
  { id: 'regalos', label: '🎁 Regalos' },
];

export default function DesignTab({ cfg, saveCfg, apc, setTabDirty }: Props) {
  const [sub, setSub] = useState('formulario');
  const [draft, setDraft] = useState<Config>({ ...cfg });
  const [dirty, setDirty] = useState(false);

  useEffect(() => { setDraft({ ...cfg }); setDirty(false); }, [cfg]);

  const upd = (k: string, v: unknown) => { setDraft(d => ({ ...d, [k]: v })); setDirty(true); setTabDirty?.(true); };
  const save = () => { saveCfg(draft); setDirty(false); setTabDirty?.(false); };

  const F = ({ k, label, type, rows, ph }: { k: string; label?: string; type?: 'textarea'; rows?: number; ph?: string }) => (
    <ModalTextField value={String(draft[k] ?? '')} onSave={v => upd(k, v)} label={label} type={type} rows={rows} placeholder={ph} />
  );
  const PC = ({ k, label }: { k: string; label: string }) => (
    <ColorField value={String(draft[k] ?? '#000000')} onSave={v => upd(k, v)} label={label} />
  );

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

  return (
    <div>
      <div className="subtab-scroll" style={{ marginBottom: 20, background: '#F0EDF8', borderRadius: 14, padding: 5, boxShadow: 'inset 0 1px 3px rgba(123,108,246,.08)' }}>
        {SUBS.map(s => <button key={s.id} onClick={() => setSub(s.id)} style={subtabStyle(s.id)}>{s.label}</button>)}
      </div>

      <div style={cardSt()}>
        {sub === 'formulario' && (
          <div className="anim-subtab">
            <h3 style={{ fontFamily: "'Fraunces',Georgia,serif", fontSize: 17, color: '#1A1535', marginBottom: 20 }}>Estilo del Formulario</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0 20px' }}>
              <F k="title" label="Título" />
              <F k="subtitle" label="Subtítulo" type="textarea" />
              <PC k="primaryColor" label="Color principal" />
              <PC k="accentColor" label="Color de acento" />
              <PC k="bgColor" label="Color de fondo" />
              <PC k="cardBg" label="Color de tarjeta" />
              <PC k="formBorderColor" label="Color de bordes" />
              <PC k="formLabelColor" label="Color de etiquetas" />
              <PC k="formInputColor" label="Color texto inputs" />
              <PC k="formTitleColor" label="Color título" />
              <PC k="formSubtitleColor" label="Color subtítulo" />
              <PC k="formBtnTextColor" label="Color texto botón" />
            </div>
          </div>
        )}
        {sub === 'inicio' && (
          <div className="anim-subtab">
            <h3 style={{ fontFamily: "'Fraunces',Georgia,serif", fontSize: 17, color: '#1A1535', marginBottom: 20 }}>Página de Inicio</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0 20px' }}>
              <F k="landingEmoji" label="Emoji principal" /><div />
              <PC k="landingTitleColor" label="Color del título" />
              <PC k="landingSubtitleColor" label="Color del subtítulo" />
            </div>
          </div>
        )}
        {sub === 'confirmacion' && (
          <div className="anim-subtab">
            <h3 style={{ fontFamily: "'Fraunces',Georgia,serif", fontSize: 17, color: '#1A1535', marginBottom: 20 }}>Pantalla de Confirmación</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0 20px' }}>
              <F k="confirmEmoji" label="Emoji principal" />
              <F k="confirmTitle" label="Título" />
              <F k="confirmSubtitle" label="Subtítulo" type="textarea" />
              <F k="confirmNote" label="Nota de pantallazo" type="textarea" />
              <PC k="confirmBg" label="Color fondo" />
              <PC k="confirmCardBg" label="Color tarjeta" />
              <PC k="confirmSummaryBg" label="Color resumen" />
              <PC k="confirmTitleColor" label="Color título" />
              <PC k="confirmTextColor" label="Color texto" />
              <PC k="confirmNoteColor" label="Color nota" />
              <PC k="confirmNoteBg" label="Fondo nota" />
              <PC k="confirmPrimaryColor" label="Color botones" />
            </div>
            <div style={{ marginTop: 20 }}>
              <h4 style={{ fontFamily: "'Fraunces',Georgia,serif", fontSize: 15, color: '#1A1535', marginBottom: 14 }}>Mensajes personalizados por respuesta de asistencia</h4>
              <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 12, color: '#8880AA', marginBottom: 14 }}>
                Usa {'{{Nombre}}'} para insertar el nombre del invitado. Si se deja vacío, se muestra el mensaje estándar.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {cfg.asistira.map(opt => (
                  <ModalTextField
                    key={opt.id}
                    value={String(draft[`confirmMsg_${opt.id}`] ?? '')}
                    onSave={v => upd(`confirmMsg_${opt.id}`, v)}
                    label={`Mensaje si responde "${opt.label}"`}
                    type="textarea"
                    rows={5}
                    placeholder="Dejar vacío para mensaje estándar..."
                  />
                ))}
              </div>
            </div>
          </div>
        )}
        {sub === 'regalos' && (
          <div className="anim-subtab">
            <h3 style={{ fontFamily: "'Fraunces',Georgia,serif", fontSize: 17, color: '#1A1535', marginBottom: 20 }}>Etiquetas de Tarjetas de Regalos</h3>
            <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 12, color: '#8880AA', marginBottom: 18 }}>Cambia el texto de las 3 tarjetas de resumen en la gestión de regalos.</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <F k="giftLabelTotal" label="Tarjeta 1 — Total disponibles" />
              <F k="giftLabelEscogidos" label="Tarjeta 2 — Total escogidos" />
              <F k="giftLabelRestantes" label="Tarjeta 3 — Restantes" />
            </div>
          </div>
        )}
      </div>

      {dirty && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 9999, padding: '10px 16px', background: `linear-gradient(135deg, ${apc}, ${cfg.accentColor || '#F0A070'})`, boxShadow: '0 4px 20px rgba(0,0,0,.15)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <span style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 14, fontWeight: 700, color: '#FFF' }}>⚠️ Cambios sin guardar</span>
          <button onClick={save} style={{ background: '#FFF', color: apc, border: 'none', padding: '9px 20px', borderRadius: 10, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 14, fontWeight: 800, cursor: 'pointer', whiteSpace: 'nowrap' }}>
            💾 Guardar
          </button>
        </div>
      )}
    </div>
  );
}
