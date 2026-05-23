import { ghostBtn } from '../lib/styles';
import type { Config, Registration, AsistiraOption } from '../lib/types';

interface Props {
  reg: Registration;
  cfg: Config;
  onMove: (reg: Registration, newOpt: AsistiraOption) => void;
  onClose: () => void;
  apc: string;
}

export default function MoveRegModal({ reg, cfg, onMove, onClose }: Props) {
  const currentId = reg.asistiraId ?? cfg.asistira.find(a => a.label.trim() === (reg.asistiraLabel ?? '').trim())?.id;
  const otherOpts = cfg.asistira.filter(a => a.id !== currentId);
  return (
    <div style={{ background: '#FFF', borderRadius: 22, padding: '28px 26px', maxWidth: 380, width: '100%', boxShadow: '0 20px 60px rgba(0,0,0,.25)' }}>
      <h3 style={{ fontFamily: "'Fraunces',Georgia,serif", fontSize: 18, color: '#1A1535', marginBottom: 8 }}>Mover registro</h3>
      <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, color: '#8880AA', marginBottom: 20 }}>
        <strong style={{ color: '#1A1535' }}>{reg.nombre}</strong> está en <span style={{ color: reg.asistiraColor, fontWeight: 700 }}>{reg.asistiraLabel}</span>. ¿A dónde moverlo?
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {otherOpts.map(o => (
          <button key={o.id} onClick={() => onMove(reg, o)} style={{ background: `${o.color}15`, color: o.color, border: `2px solid ${o.color}40`, padding: '12px 20px', borderRadius: 12, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 14, fontWeight: 700, cursor: 'pointer', textAlign: 'left' }}>
            Mover a: {o.label}
          </button>
        ))}
      </div>
      <button onClick={onClose} style={{ ...ghostBtn(), width: '100%', marginTop: 14 }}>Cancelar</button>
    </div>
  );
}
