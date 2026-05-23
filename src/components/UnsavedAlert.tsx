import { ghostBtn } from '../lib/styles';

interface Props { onStay: () => void; onLeave: () => void; apc: string; }

export default function UnsavedAlert({ onStay, onLeave }: Props) {
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 99999, padding: 20 }}>
      <div style={{ background: '#FFF', borderRadius: 20, padding: '28px 26px', maxWidth: 360, width: '100%', textAlign: 'center', boxShadow: '0 20px 60px rgba(0,0,0,.25)' }}>
        <div style={{ fontSize: 40, marginBottom: 12 }}>⚠️</div>
        <h3 style={{ fontFamily: "'Fraunces',Georgia,serif", fontSize: 19, color: '#1A1535', marginBottom: 8 }}>Cambios sin guardar</h3>
        <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, color: '#8880AA', marginBottom: 22, lineHeight: 1.6 }}>Tienes cambios que no se han guardado. ¿Quieres salir de todas formas?</p>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={onLeave} style={{ background: '#E55B5B', color: '#FFF', border: 'none', padding: '11px 20px', borderRadius: 11, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 14, fontWeight: 700, cursor: 'pointer', flex: 1 }}>Salir sin guardar</button>
          <button onClick={onStay} style={{ ...ghostBtn(), flex: 1 }}>Volver y guardar</button>
        </div>
      </div>
    </div>
  );
}
