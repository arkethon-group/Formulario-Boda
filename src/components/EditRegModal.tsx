import { useState } from 'react';
import Dropdown from './Dropdown';
import { ghostBtn, lbl } from '../lib/styles';
import type { Config, Registration, GiftCounts } from '../lib/types';

interface Props { reg: Registration; cfg: Config; onSave: (r: Registration) => void; onClose: () => void; giftCounts: GiftCounts; }

export default function EditRegModal({ reg, cfg, onSave, onClose, giftCounts }: Props) {
  const [d, setD] = useState({ ...reg });
  const pc = cfg.adminPrimaryColor ?? '#7B6CF6';
  const giftOpts = cfg.gifts.map(g => {
    const used = (giftCounts[g.id] ?? 0) - (reg.regalo === g.id ? 1 : 0);
    const available = Math.max(0, g.qty - used);
    return { id: g.id, label: g.name, exhausted: available === 0 && g.qty > 0, color: '#2D2750', qty: g.qty, available };
  });
  const showGift = cfg.tipoRegalo.find(t => t.id === d.tipoId)?.showGift ?? (d.regalo !== null);

  return (
    <div style={{ background: '#FFF', borderRadius: 22, padding: '28px 26px', maxWidth: 460, width: '100%', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,.25)' }}>
      <h3 style={{ fontFamily: "'Fraunces',Georgia,serif", fontSize: 19, color: '#1A1535', marginBottom: 20 }}>Editar Registro</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
        <div><label style={lbl()}>Nombre</label><input value={d.nombre} onChange={e => setD({ ...d, nombre: e.target.value })} style={{ width: '100%', padding: '12px 15px', border: '2px solid #E4DFF5', borderRadius: 13, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 15, outline: 'none' }} /></div>
        <div><label style={lbl()}>Correo</label><input value={d.email ?? ''} onChange={e => setD({ ...d, email: e.target.value })} type="email" style={{ width: '100%', padding: '12px 15px', border: '2px solid #E4DFF5', borderRadius: 13, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 15, outline: 'none' }} /></div>
        <div>
          <label style={lbl()}>Tipo de regalo</label>
          <Dropdown options={cfg.tipoRegalo} value={cfg.tipoRegalo.find(t => t.label === d.tipoLabel)?.id ?? ''} onChange={id => { const o = cfg.tipoRegalo.find(t => t.id === id); setD({ ...d, tipoLabel: o?.label, tipoColor: o?.color, tipoId: id, regalo: null, regaloNombre: null }); }} primaryColor={pc} />
        </div>
        {showGift && (
          <div>
            <label style={lbl()}>Regalo</label>
            <Dropdown options={giftOpts} value={d.regalo ?? ''} onChange={id => { const o = cfg.gifts.find(g => g.id === id); setD({ ...d, regalo: id, regaloNombre: o?.name }); }} primaryColor={pc} showQty />
          </div>
        )}
      </div>
      <div style={{ display: 'flex', gap: 10, marginTop: 22 }}>
        <button onClick={() => onSave(d)} style={{ background: pc, color: '#FFF', border: 'none', padding: '12px 22px', borderRadius: 12, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 14, fontWeight: 700, cursor: 'pointer', flex: 1 }}>Guardar cambios</button>
        <button onClick={onClose} style={ghostBtn()}>Cancelar</button>
      </div>
    </div>
  );
}
