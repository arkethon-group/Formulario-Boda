import { useState } from 'react';
import DraftInput from '../shared/DraftInput';
import { ghostBtn, cardSt, inp, lbl } from '../../lib/styles';
import { mkId } from '../../lib/constants';
import type { Config, GiftCounts } from '../../lib/types';

interface GiftRowProps {
  g: { id: string; name: string; qty: number };
  used: number; exh: boolean; isMobile: boolean; apc: string;
  onNameChange: (id: string, v: string) => void;
  onQtyChange: (id: string, v: string) => void;
  onEdit: (id: string, name: string) => void;
  onDelete: (id: string) => void;
}

function GiftRow({ g, used, exh, isMobile, apc, onNameChange, onQtyChange, onEdit, onDelete }: GiftRowProps) {
  const [hov, setHov] = useState(false);
  return (
    <div
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 10, padding: '10px 13px',
        background: exh ? '#FFF5F5' : hov ? `${apc}0D` : '#FDFBFF',
        borderRadius: 11,
        border: `1px solid ${exh ? '#F8D7D7' : hov ? `${apc}35` : '#EDE9F8'}`,
        boxShadow: hov && !exh ? `0 4px 16px ${apc}20` : '0 2px 8px rgba(123,108,246,.04)',
        transform: hov && !exh ? 'scale(1.012) translateY(-1px)' : 'scale(1) translateY(0)',
        transition: 'background .18s ease, box-shadow .18s ease, border-color .18s ease, transform .18s ease',
        cursor: 'default',
      }}>
      {isMobile
        ? <span onClick={() => onEdit(g.id, g.name)} style={{ flex: 1, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 14, fontWeight: 600, color: '#1A1535', cursor: 'pointer' }}>{g.name}</span>
        : <DraftInput value={g.name} onChange={v => onNameChange(g.id, v)} style={{ flex: 1, border: 'none', background: 'transparent', fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 14, fontWeight: 600, color: '#1A1535', outline: 'none' }} />
      }
      <span style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 12, fontWeight: 800, color: used > 0 ? (exh ? '#E55B5B' : '#3DAB7A') : '#C4BEDB', minWidth: 42, textAlign: 'right' }}>{used}/{g.qty}</span>
      <input type="text" inputMode="numeric" pattern="[0-9]*" value={g.qty} onChange={e => { const v = e.target.value.replace(/[^0-9]/g, ''); onQtyChange(g.id, v === '' ? '0' : v); }} style={{ width: 52, padding: '6px 8px', textAlign: 'center', border: '1.5px solid #E4DFF5', borderRadius: 8, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 14, fontWeight: 700, outline: 'none' }} />
      <button onClick={() => onDelete(g.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#E55B5B', fontSize: 16, flexShrink: 0 }}>✕</button>
    </div>
  );
}

interface Props { cfg: Config; saveCfg: (c: Config) => void; giftCounts: GiftCounts; apc: string; setTabDirty?: (d: boolean) => void; }

export default function GiftsTab({ cfg, saveCfg, giftCounts, apc }: Props) {
  const [confirmDel, setConfirmDel] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [sortAZ, setSortAZ] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [modalName, setModalName] = useState('');
  const [modalQty, setModalQty] = useState('1');
  const [editModal, setEditModal] = useState<{ id: string; name: string } | null>(null);

  const isMobile = typeof window !== 'undefined' && window.innerWidth <= 760;

  const upQty = (id: string, qty: string) => saveCfg({ ...cfg, gifts: cfg.gifts.map(g => g.id === id ? { ...g, qty: Math.max(0, parseInt(qty) || 0) } : g) });
  const upName = (id: string, name: string) => saveCfg({ ...cfg, gifts: cfg.gifts.map(g => g.id === id ? { ...g, name } : g) });
  const remove = (id: string) => saveCfg({ ...cfg, gifts: cfg.gifts.filter(g => g.id !== id) });

  const openAdd = () => { setModalName(''); setModalQty('1'); setShowAddModal(true); };
  const confirmAdd = () => {
    if (!modalName.trim()) return;
    const qty = Math.max(1, parseInt(modalQty) || 1);
    saveCfg({ ...cfg, gifts: [{ id: mkId(), name: modalName.trim(), qty }, ...cfg.gifts] });
    setShowAddModal(false);
  };
  const confirmEdit = () => {
    if (editModal && editModal.name.trim()) { upName(editModal.id, editModal.name.trim()); setEditModal(null); }
  };

  const totalQty = cfg.gifts.reduce((s, g) => s + (parseInt(String(g.qty)) || 0), 0);
  const totalUsed = cfg.gifts.reduce((s, g) => s + (giftCounts[g.id] || 0), 0);

  let filtered = cfg.gifts.filter(g => g.name.toLowerCase().includes(search.toLowerCase()));
  if (sortAZ) filtered = [...filtered].sort((a, b) => a.name.localeCompare(b.name, 'es'));

  return (
    <div style={cardSt()}>
      {showAddModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(26,21,53,.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 99999, padding: 20, animation: 'fadeIn .18s ease' }}>
          <div style={{ background: '#FFF', borderRadius: 24, padding: '32px 28px', maxWidth: 380, width: '100%', boxShadow: '0 24px 64px rgba(123,108,246,.22)', animation: 'scaleIn .2s ease' }}>
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <div style={{ fontSize: 36, marginBottom: 8 }}>🎁</div>
              <h3 style={{ fontFamily: "'Fraunces',Georgia,serif", fontSize: 20, color: '#1A1535', marginBottom: 4 }}>Nuevo regalo</h3>
              <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, color: '#8880AA' }}>Completa los datos del regalo</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={lbl()}>Nombre del regalo</label>
                <input autoFocus value={modalName} onChange={e => setModalName(e.target.value)} onKeyDown={e => e.key === 'Enter' && confirmAdd()} placeholder="Ej: Juego de sábanas" style={{ ...inp(), color: '#1A1535' }} />
              </div>
              <div>
                <label style={lbl()}>Cantidad disponible</label>
                <input type="text" inputMode="numeric" pattern="[0-9]*" value={modalQty} onChange={e => setModalQty(e.target.value.replace(/[^0-9]/g, ''))} onKeyDown={e => e.key === 'Enter' && confirmAdd()} min={1} placeholder="1" style={{ ...inp(), color: '#1A1535', textAlign: 'center', fontSize: 22, fontWeight: 800 }} />
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                <button onClick={confirmAdd} disabled={!modalName.trim()} style={{ flex: 1, background: modalName.trim() ? `linear-gradient(135deg,${apc},${apc}BB)` : '#EDE9F8', color: modalName.trim() ? '#FFF' : '#C4BEDB', border: 'none', padding: '14px', borderRadius: 13, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 15, fontWeight: 800, cursor: modalName.trim() ? 'pointer' : 'not-allowed', transition: 'all .2s' }}>
                  + Agregar regalo
                </button>
                <button onClick={() => setShowAddModal(false)} style={{ ...ghostBtn(), padding: '14px 18px' }}>Cancelar</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18, flexWrap: 'wrap', gap: 10 }}>
        <h3 style={{ fontFamily: "'Fraunces',Georgia,serif", fontSize: 18, color: '#1A1535' }}>Gestión de Regalos</h3>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 12, color: '#8880AA', fontWeight: 600 }}>{cfg.gifts.length} items</span>
          <button onClick={() => setSortAZ(p => !p)} style={{ background: sortAZ ? apc : '#F5F2FF', color: sortAZ ? '#FFF' : apc, border: 'none', padding: '6px 12px', borderRadius: 8, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
            {sortAZ ? '✓ A→Z' : 'A→Z'}
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        {[
          { key: 'giftLabelTotal' as const, fallback: 'Total disponibles', val: totalQty, color: '#3DAB7A', bg: '#F0FFF7', border: '#C3F0D6' },
          { key: 'giftLabelEscogidos' as const, fallback: 'Total escogidos', val: totalUsed, color: apc, bg: '#F5F2FF', border: '#E4DFF5' },
          { key: 'giftLabelRestantes' as const, fallback: 'Restantes', val: totalQty - totalUsed, color: '#F0A070', bg: '#FFF8F0', border: '#FED7AA' },
        ].map(s => (
          <div key={s.key} style={{ flex: 1, background: s.bg, borderRadius: 12, padding: '12px 16px', border: `1px solid ${s.border}`, minWidth: 120 }}>
            <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 10, fontWeight: 800, color: s.color, textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 4 }}>{cfg[s.key] || s.fallback}</p>
            <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 24, fontWeight: 800, color: s.color }}>{s.val}</p>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 18, alignItems: 'center' }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Buscar regalo..." style={{ ...inp(), flex: 1, marginBottom: 0 }} />
        <button onClick={openAdd} style={{ background: `linear-gradient(135deg,${apc},${apc}BB)`, color: '#FFF', border: 'none', padding: '12px 18px', borderRadius: 11, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 14, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0 }}>+ Agregar</button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {filtered.map(g => {
          const used = giftCounts[g.id] || 0;
          const exh = used >= g.qty && g.qty > 0;
          return (
            <GiftRow key={g.id} g={g} used={used} exh={exh} isMobile={isMobile} apc={apc}
              onNameChange={upName} onQtyChange={upQty}
              onEdit={(id, name) => setEditModal({ id, name })}
              onDelete={setConfirmDel} />
          );
        })}
        {filtered.length === 0 && <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', color: '#C4BEDB', textAlign: 'center', padding: '20px 0' }}>No se encontraron resultados</p>}
      </div>
      <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 12, color: '#8880AA', marginTop: 12 }}>💡 Número izquierdo = escogidos · Número derecho = disponibles (editable)</p>

      {editModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(26,21,53,.55)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', zIndex: 99999, padding: '60px 16px 0', animation: 'fadeIn .18s ease' }}>
          <div style={{ background: '#FFF', borderRadius: 24, padding: '28px 24px', width: '100%', maxWidth: 480, boxShadow: '0 8px 40px rgba(123,108,246,.22)' }}>
            <h3 style={{ fontFamily: "'Fraunces',Georgia,serif", fontSize: 18, color: '#1A1535', marginBottom: 4 }}>✏️ Editar nombre</h3>
            <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, color: '#8880AA', marginBottom: 16 }}>Escribe el nuevo nombre del regalo</p>
            <input autoFocus value={editModal.name} onChange={e => setEditModal(m => m ? { ...m, name: e.target.value } : m)} onKeyDown={e => e.key === 'Enter' && confirmEdit()} style={{ ...inp(), color: '#1A1535', fontSize: 16, marginBottom: 16 }} />
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={confirmEdit} disabled={!editModal.name.trim()} style={{ flex: 1, background: editModal.name.trim() ? `linear-gradient(135deg,${apc},${apc}BB)` : '#EDE9F8', color: editModal.name.trim() ? '#FFF' : '#C4BEDB', border: 'none', padding: '14px', borderRadius: 13, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 15, fontWeight: 800, cursor: 'pointer' }}>Guardar</button>
              <button onClick={() => setEditModal(null)} style={{ ...ghostBtn(), padding: '14px 20px' }}>Cancelar</button>
            </div>
          </div>
        </div>
      )}

      {confirmDel && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
          <div style={{ background: '#FFF', borderRadius: 18, padding: '28px 26px', maxWidth: 340, width: '100%', textAlign: 'center', boxShadow: '0 20px 60px rgba(0,0,0,.2)' }}>
            <div style={{ fontSize: 36, marginBottom: 12 }}>🎁</div>
            <h3 style={{ fontFamily: "'Fraunces',Georgia,serif", fontSize: 18, color: '#1A1535', marginBottom: 8 }}>¿Eliminar este regalo?</h3>
            <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, color: '#8880AA', marginBottom: 22 }}>Esta acción no se puede deshacer.</p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => { remove(confirmDel); setConfirmDel(null); }} style={{ background: '#E55B5B', color: '#FFF', border: 'none', padding: '11px 20px', borderRadius: 11, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 14, fontWeight: 700, cursor: 'pointer', flex: 1 }}>Eliminar</button>
              <button onClick={() => setConfirmDel(null)} style={{ ...ghostBtn(), flex: 1 }}>Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
