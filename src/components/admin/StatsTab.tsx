import { useState, useEffect } from 'react';
import { ghostBtn, cardSt, inp } from '../../lib/styles';
import ExcelExportBtn from './ExcelExport';
import BulkReminderPanel from './BulkReminderPanel';
import type { Config, Registration, GiftCounts } from '../../lib/types';

type ModalPayload = { type: 'viewConfirm' | 'editReg' | 'moveReg'; data: Registration };

interface RegRowProps {
  r: Registration; i: number; showMoveBtn?: boolean; apc: string;
  highlightedReg: string | null;
  onView: (r: Registration) => void;
  onEdit: (r: Registration) => void;
  onMove: (r: Registration) => void;
  onDelete: (id: string) => void;
}

function RegRow({ r, i, showMoveBtn = false, apc, highlightedReg, onView, onEdit, onMove, onDelete }: RegRowProps) {
  const [hov, setHov] = useState(false);
  const bc = r.asistiraColor || '#C4BEDB';
  const isHighlighted = highlightedReg === r.id;
  const cols = `40px 1.2fr 1.4fr 112px 108px 1.2fr 72px ${showMoveBtn ? '148px' : '120px'}`;
  return (
    <div id={`reg-row-${r.id}`}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      className={isHighlighted ? 'reg-highlight' : ''}
      style={{
        display: 'grid', gridTemplateColumns: cols, alignItems: 'center', gap: 0,
        background: isHighlighted ? '' : hov ? `${apc}0D` : '#FFF',
        borderRadius: 14,
        borderTop: `1px solid ${isHighlighted ? apc : hov ? `${apc}35` : '#EDE9F8'}`,
        borderRight: `1px solid ${isHighlighted ? apc : hov ? `${apc}35` : '#EDE9F8'}`,
        borderBottom: `1px solid ${isHighlighted ? apc : hov ? `${apc}35` : '#EDE9F8'}`,
        borderLeft: `4px solid ${bc}`,
        boxShadow: isHighlighted ? '' : hov ? `0 4px 16px ${apc}20` : '0 2px 8px rgba(123,108,246,.06)',
        marginBottom: 8,
        transform: hov && !isHighlighted ? 'scale(1.013) translateY(-1px)' : 'scale(1) translateY(0)',
        transition: 'background .18s ease, box-shadow .18s ease, border-color .18s ease, transform .18s ease',
        fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, overflow: 'hidden', cursor: 'default',
      }}>
      <div style={{ padding: '13px 10px 13px 14px', color: '#C4BEDB', fontWeight: 800, fontSize: 11 }}>{i + 1}</div>
      <div style={{ padding: '13px 8px', fontWeight: 800, color: '#1A1535', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.nombre}</div>
      <div style={{ padding: '13px 8px', color: '#8880AA', fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.email || '—'}</div>
      <div style={{ padding: '13px 8px' }}>
        <span style={{ padding: '5px 11px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: bc + '22', color: bc, display: 'inline-block', whiteSpace: 'nowrap' }}>{r.asistiraLabel || '—'}</span>
      </div>
      <div style={{ padding: '13px 8px' }}>
        {r.tipoLabel
          ? <span style={{ padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: (r.tipoColor || '#8880AA') + '18', color: r.tipoColor || '#8880AA', whiteSpace: 'nowrap' }}>🎁 {r.tipoLabel}</span>
          : <span style={{ color: '#C4BEDB' }}>—</span>}
      </div>
      <div style={{ padding: '13px 8px', color: '#6A6580', fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.regaloNombre || <span style={{ color: '#C4BEDB' }}>—</span>}</div>
      <div style={{ padding: '13px 8px', color: '#C4BEDB', fontSize: 11, whiteSpace: 'nowrap' }}>{r.ts ? new Date(r.ts).toLocaleDateString('es', { day: '2-digit', month: 'short' }) : '—'}</div>
      <div style={{ padding: '13px 14px 13px 8px', display: 'flex', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 5, flexShrink: 0 }}>
          <button title="Ver confirmación" onClick={() => onView(r)} style={{ background: `${apc}15`, border: 'none', borderRadius: 8, padding: '5px 8px', cursor: 'pointer', fontSize: 13 }}>👁</button>
          <button title="Editar" onClick={() => onEdit(r)} style={{ background: '#F0EDF8', border: 'none', borderRadius: 8, padding: '5px 8px', cursor: 'pointer', fontSize: 13 }}>✏️</button>
          {showMoveBtn && <button title="Mover" onClick={() => onMove(r)} style={{ background: '#FFF8E6', border: 'none', borderRadius: 8, padding: '5px 8px', cursor: 'pointer', fontSize: 13 }}>↕️</button>}
          <button title="Eliminar" onClick={() => onDelete(r.id)} style={{ background: '#FFF0F0', border: 'none', borderRadius: 8, padding: '5px 8px', cursor: 'pointer', fontSize: 13 }}>🗑</button>
        </div>
      </div>
    </div>
  );
}

interface RegCardProps {
  r: Registration; i: number; showMoveBtn?: boolean; apc: string;
  highlightedReg: string | null;
  onView: (r: Registration) => void;
  onEdit: (r: Registration) => void;
  onMove: (r: Registration) => void;
  onDelete: (id: string) => void;
}

function RegCard({ r, i, showMoveBtn = false, apc, highlightedReg, onView, onEdit, onMove, onDelete }: RegCardProps) {
  const borderColor = r.asistiraColor || '#C4BEDB';
  const isHighlighted = highlightedReg === r.id;
  return (
    <div id={`reg-row-${r.id}`} onClick={() => onView(r)} className={isHighlighted ? 'reg-highlight' : ''}
      style={{
        background: isHighlighted ? '' : '#FFF', borderRadius: 14,
        border: `1px solid ${isHighlighted ? apc : '#EDE9F8'}`,
        borderLeft: `4px solid ${borderColor}`,
        boxShadow: isHighlighted ? '' : '0 2px 8px rgba(123,108,246,.06)',
        padding: '14px 14px 12px', cursor: 'pointer', position: 'relative',
      }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 6 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 0 }}>
          <span style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 11, fontWeight: 800, color: '#C4BEDB', flexShrink: 0 }}>#{i + 1}</span>
          <span style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 15, fontWeight: 800, color: '#1A1535', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.nombre}</span>
        </div>
        <span style={{ padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: borderColor + '22', color: borderColor, whiteSpace: 'nowrap', flexShrink: 0 }}>{r.asistiraLabel || '—'}</span>
      </div>
      {r.email && <div style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 12, color: '#8880AA', marginBottom: 5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>✉️ {r.email}</div>}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10, flexWrap: 'wrap' }}>
        {r.tipoLabel && <span style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 11, color: r.tipoColor || '#8880AA', fontWeight: 700, background: (r.tipoColor || '#8880AA') + '18', padding: '3px 9px', borderRadius: 20 }}>🎁 {r.tipoLabel}</span>}
        {r.regaloNombre && <span style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 11, color: '#6A6580', background: '#F5F2FF', padding: '3px 9px', borderRadius: 20 }}>{r.regaloNombre}</span>}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
        <span style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 11, color: '#C4BEDB', fontWeight: 600 }}>
          {r.ts ? new Date(r.ts).toLocaleDateString('es', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
        </span>
        <div style={{ display: 'flex', gap: 6 }} onClick={e => e.stopPropagation()}>
          <button title="Editar" onClick={() => onEdit(r)} style={{ background: '#F0EDF8', border: 'none', borderRadius: 8, padding: '6px 10px', cursor: 'pointer', fontSize: 14 }}>✏️</button>
          {showMoveBtn && <button title="Mover" onClick={() => onMove(r)} style={{ background: '#FFF8E6', border: 'none', borderRadius: 8, padding: '6px 10px', cursor: 'pointer', fontSize: 14 }}>↕️</button>}
          <button title="Eliminar" onClick={() => onDelete(r.id)} style={{ background: '#FFF0F0', border: 'none', borderRadius: 8, padding: '6px 10px', cursor: 'pointer', fontSize: 14 }}>🗑</button>
        </div>
      </div>
    </div>
  );
}

interface TableWrapperProps {
  rows: Registration[]; showMove?: boolean; apc: string; highlightedReg: string | null;
  onView: (r: Registration) => void; onEdit: (r: Registration) => void;
  onMove: (r: Registration) => void; onDelete: (id: string) => void;
}

function TableWrapper({ rows, showMove = false, apc, highlightedReg, onView, onEdit, onMove, onDelete }: TableWrapperProps) {
  if (rows.length === 0) return <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', color: '#C4BEDB', textAlign: 'center', padding: '30px 0' }}>Sin registros en esta categoría</p>;
  return (
    <>
      <div className="reg-table-wrap">
        <div style={{ display: 'grid', gridTemplateColumns: `40px 1.2fr 1.4fr 112px 108px 1.2fr 72px ${showMove ? '148px' : '120px'}`, alignItems: 'center', gap: 0, padding: '0 0 8px 0', marginBottom: 4 }}>
          {['#', 'Nombre', 'Correo', 'Asistirá', 'Tipo', 'Regalo', 'Fecha', 'Acciones'].map((h, idx) => (
            <div key={h} style={{ padding: idx === 0 ? '0 8px 0 18px' : '0 8px', color: '#9B96B8', fontWeight: 800, fontSize: 10, textTransform: 'uppercase', letterSpacing: '.06em', whiteSpace: 'nowrap', fontFamily: 'Plus Jakarta Sans,sans-serif' }}>{h}</div>
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {rows.map((r, i) => <RegRow key={r.id} r={r} i={i} showMoveBtn={showMove} apc={apc} highlightedReg={highlightedReg} onView={onView} onEdit={onEdit} onMove={onMove} onDelete={onDelete} />)}
        </div>
      </div>
      <div className="reg-cards-wrap">
        {rows.map((r, i) => <RegCard key={r.id} r={r} i={i} showMoveBtn={showMove} apc={apc} highlightedReg={highlightedReg} onView={onView} onEdit={onEdit} onMove={onMove} onDelete={onDelete} />)}
      </div>
    </>
  );
}

interface Props {
  regs: Registration[]; cfg: Config; giftCounts: GiftCounts;
  setModal: (m: ModalPayload | null) => void;
  deleteReg: (id: string) => void;
  updateReg: (r: Registration) => void;
  apc: string;
  highlightedReg: string | null;
}

export default function StatsTab({ regs, cfg, giftCounts: _giftCounts, setModal, deleteReg, apc, highlightedReg }: Props) {
  const [showReminder, setShowReminder] = useState(false);
  const [searchGeneral, setSearchGeneral] = useState('');
  const [searchAsist, setSearchAsist] = useState('');
  const [confirmDel, setConfirmDel] = useState<string | null>(null);
  const [asistTab, setAsistTab] = useState<'general' | 'asistencia'>('general');
  const [sort, setSort] = useState<'ts_asc' | 'ts_desc' | 'az'>('ts_asc');

  useEffect(() => {
    if (!highlightedReg) return;
    const tryScroll = (n = 0) => {
      const el = document.getElementById(`reg-row-${highlightedReg}`);
      if (el) {
        const rect = el.getBoundingClientRect();
        window.scrollTo({ top: Math.max(0, rect.top + window.scrollY - window.innerHeight / 2 + el.offsetHeight / 2), behavior: 'smooth' });
      } else if (n < 20) { setTimeout(() => tryScroll(n + 1), 100); }
    };
    const t = setTimeout(() => tryScroll(), 520);
    return () => clearTimeout(t);
  }, [highlightedReg]);

  const dynCards = [
    { label: 'Total registros', val: regs.length, emoji: '👥', color: apc },
    ...cfg.asistira.map(a => ({ label: a.label, val: regs.filter(r => (r.asistiraLabel || '').trim() === a.label.trim()).length, emoji: '👤', color: a.color })),
    ...cfg.tipoRegalo.map(t => ({ label: t.label, val: regs.filter(r => r.tipoLabel === t.label).length, emoji: '🎁', color: t.color })),
  ];

  const subTabs = [{ id: 'general', label: '📋 Lista general' }, { id: 'asistencia', label: '✅ Confirmación de asistencia' }];

  const sortRegs = (arr: Registration[]) => {
    const s = [...arr];
    if (sort === 'az') s.sort((a, b) => (a.nombre || '').localeCompare(b.nombre || '', 'es'));
    else if (sort === 'ts_desc') s.sort((a, b) => new Date(b.ts ?? 0).getTime() - new Date(a.ts ?? 0).getTime());
    else s.sort((a, b) => new Date(a.ts ?? 0).getTime() - new Date(b.ts ?? 0).getTime());
    return s;
  };

  const sortBtn = (active: boolean) => ({
    padding: '9px 14px', borderRadius: 10, border: `1.5px solid ${active ? apc : '#E4DFF5'}`,
    background: active ? `${apc}15` : '#FFF', color: active ? apc : '#9B96B8',
    fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 12, fontWeight: 700,
    cursor: 'pointer', whiteSpace: 'nowrap' as const,
  });

  const onView = (r: Registration) => setModal({ type: 'viewConfirm', data: r });
  const onEdit = (r: Registration) => setModal({ type: 'editReg', data: r });
  const onMove = (r: Registration) => setModal({ type: 'moveReg', data: r });
  const onDelete = (id: string) => setConfirmDel(id);

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px,1fr))', gap: 12, marginBottom: 18 }}>
        {dynCards.map((c, i) => (
          <div key={i} className="anim-cardpop" style={{ ...cardSt('#FFF', { marginBottom: 0 }), textAlign: 'center', padding: 18, animationDelay: `${i * 0.06}s`, animationFillMode: 'both' }}>
            <div style={{ fontSize: 20, marginBottom: 7 }}>{c.emoji}</div>
            <div style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 30, fontWeight: 800, color: c.color }}>{c.val}</div>
            <div style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 11, color: '#8880AA', fontWeight: 700, marginTop: 4 }}>{c.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 4, marginBottom: 18, background: '#F0EDF8', borderRadius: 14, padding: 5, width: 'fit-content', boxShadow: 'inset 0 1px 3px rgba(123,108,246,.08)' }}>
        {subTabs.map(s => (
          <button key={s.id} onClick={() => setAsistTab(s.id as 'general' | 'asistencia')} style={{
            padding: '8px 18px', borderRadius: 10, border: 'none', cursor: 'pointer',
            fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, fontWeight: asistTab === s.id ? 800 : 600,
            background: asistTab === s.id ? '#FFF' : 'transparent',
            color: asistTab === s.id ? apc : '#9B96B8',
            boxShadow: asistTab === s.id ? '0 2px 8px rgba(123,108,246,.14)' : 'none',
            transition: 'all .22s cubic-bezier(.22,.68,0,1.2)',
            transform: asistTab === s.id ? 'scale(1.02)' : 'scale(1)',
          }}>{s.label}</button>
        ))}
      </div>

      {asistTab === 'general' && (
        <div style={cardSt()}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 10 }}>
            <h3 style={{ fontFamily: "'Fraunces',Georgia,serif", fontSize: 18, color: '#1A1535' }}>Lista de Registros</h3>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button onClick={() => setShowReminder(true)} style={{ background: '#F0A070', color: '#FFF', border: 'none', padding: '8px 14px', borderRadius: 10, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
                🔔 Recordatorio
              </button>
              <ExcelExportBtn regs={regs} filename="registros_completos" label="Exportar Excel" />
            </div>
          </div>
          <div style={{ position: 'sticky', top: 0, zIndex: 10, background: '#FFF', paddingBottom: 10, marginBottom: 4 }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <div style={{ flex: 1 }}>
                <input value={searchGeneral} onChange={e => setSearchGeneral(e.target.value)} placeholder="🔍 Buscar por nombre o correo..." style={inp()} />
              </div>
              <button onClick={() => setSort(s => s === 'az' ? 'ts_asc' : 'az')} style={sortBtn(sort === 'az')}>A → Z</button>
              <button onClick={() => setSort(s => s === 'ts_desc' ? 'ts_asc' : 'ts_desc')} style={sortBtn(sort === 'ts_desc')}>
                {sort === 'ts_desc' ? '↓ Reciente' : '↑ Antiguo'}
              </button>
            </div>
          </div>
          {regs.length === 0
            ? <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', color: '#C4BEDB', textAlign: 'center', padding: '40px 0' }}>Aún no hay registros</p>
            : <TableWrapper rows={sortRegs(regs).filter(r => (r.nombre || '').toLowerCase().includes(searchGeneral.toLowerCase()) || (r.email || '').toLowerCase().includes(searchGeneral.toLowerCase()))} showMove={false} apc={apc} highlightedReg={highlightedReg} onView={onView} onEdit={onEdit} onMove={onMove} onDelete={onDelete} />
          }
        </div>
      )}

      {showReminder && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(26,21,53,.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9998, padding: 16 }}>
          <div style={{ background: '#FFF', borderRadius: 24, padding: '24px 20px', maxWidth: 600, width: '100%', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 24px 64px rgba(0,0,0,.25)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h3 style={{ fontFamily: "'Fraunces',Georgia,serif", fontSize: 20, color: '#1A1535' }}>🔔 Enviar Recordatorio</h3>
              <button onClick={() => setShowReminder(false)} style={{ background: '#F5F2FF', border: 'none', borderRadius: 10, width: 34, height: 34, cursor: 'pointer', fontSize: 16, color: '#8880AA' }}>✕</button>
            </div>
            <BulkReminderPanel regs={regs} cfg={cfg} apc={apc} onClose={() => setShowReminder(false)} />
          </div>
        </div>
      )}

      {asistTab === 'asistencia' && (
        <div>
          <div style={{ position: 'sticky', top: 0, zIndex: 10, background: cfg.adminBg || '#F5F2FF', paddingBottom: 10, marginBottom: 4 }}>
            <input value={searchAsist} onChange={e => setSearchAsist(e.target.value)} placeholder="🔍 Buscar por nombre o correo..." style={{ ...inp() }} />
          </div>
          {(() => {
            const q = searchAsist.toLowerCase();
            const filterRegs = (arr: Registration[]) => q ? arr.filter(r => (r.nombre || '').toLowerCase().includes(q) || (r.email || '').toLowerCase().includes(q)) : arr;
            const getOpt = (r: Registration) => cfg.asistira.find(a => a.id === r.asistiraId || (a.label.trim() === (r.asistiraLabel || '').trim()));
            const huerfanos = filterRegs(sortRegs(regs).filter(r => !getOpt(r)));
            return (
              <>
                {cfg.asistira.map(opt => {
                  const filtered = filterRegs(sortRegs(regs).filter(r => r.asistiraId ? r.asistiraId === opt.id : (r.asistiraLabel || '').trim() === opt.label.trim()));
                  return (
                    <div key={opt.id} style={{ ...cardSt(), marginBottom: 16 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
                        <span style={{ width: 12, height: 12, borderRadius: '50%', background: opt.color, flexShrink: 0, display: 'inline-block' }} />
                        <h3 style={{ fontFamily: "'Fraunces',Georgia,serif", fontSize: 16, color: '#1A1535' }}>{opt.label}</h3>
                        <span style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 12, color: '#8880AA', fontWeight: 700, background: '#F5F2FF', padding: '2px 10px', borderRadius: 20 }}>{filtered.length} personas</span>
                        <ExcelExportBtn regs={filtered} filename={'asistencia_' + opt.label.replace(/\s/g, '_')} label="Excel" style={{ marginLeft: 'auto', background: '#1D6F42', color: '#FFF', border: 'none', padding: '6px 12px', borderRadius: 8, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 12, fontWeight: 700, cursor: 'pointer' }} />
                      </div>
                      <TableWrapper rows={filtered} showMove={true} apc={apc} highlightedReg={highlightedReg} onView={onView} onEdit={onEdit} onMove={onMove} onDelete={onDelete} />
                    </div>
                  );
                })}
                {huerfanos.length > 0 && (
                  <div style={{ ...cardSt(), marginBottom: 16, border: '2px dashed #F0A070' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8, flexWrap: 'wrap' }}>
                      <h3 style={{ fontFamily: "'Fraunces',Georgia,serif", fontSize: 16, color: '#C05A20' }}>⚠️ Sin categoría ({huerfanos.length})</h3>
                    </div>
                    <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 12, color: '#8880AA', marginBottom: 12 }}>Estos registros tienen un label anterior. Usa "Sincronizar" o muévelos con ↕️.</p>
                    <TableWrapper rows={huerfanos} showMove={true} apc={apc} highlightedReg={highlightedReg} onView={onView} onEdit={onEdit} onMove={onMove} onDelete={onDelete} />
                  </div>
                )}
              </>
            );
          })()}
        </div>
      )}

      {confirmDel && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
          <div style={{ background: '#FFF', borderRadius: 18, padding: '28px 26px', maxWidth: 340, width: '100%', textAlign: 'center', boxShadow: '0 20px 60px rgba(0,0,0,.2)' }}>
            <div style={{ fontSize: 36, marginBottom: 12 }}>🗑</div>
            <h3 style={{ fontFamily: "'Fraunces',Georgia,serif", fontSize: 18, color: '#1A1535', marginBottom: 8 }}>¿Eliminar registro?</h3>
            <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, color: '#8880AA', marginBottom: 22 }}>Esta acción no se puede deshacer.</p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => { deleteReg(confirmDel); setConfirmDel(null); }} style={{ background: '#E55B5B', color: '#FFF', border: 'none', padding: '11px 20px', borderRadius: 11, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 14, fontWeight: 700, cursor: 'pointer', flex: 1 }}>Eliminar</button>
              <button onClick={() => setConfirmDel(null)} style={{ ...ghostBtn(), flex: 1 }}>Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
