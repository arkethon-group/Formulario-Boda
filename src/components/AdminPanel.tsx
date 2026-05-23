import { useState, useEffect, useRef } from 'react';
import { patchCfg, fbSignOut } from '../lib/firebase';
import StatsTab from './admin/StatsTab';
import GiftsTab from './admin/GiftsTab';
import OptionsTab from './admin/OptionsTab';
import DesignTab from './admin/DesignTab';
import ConfigTab from './admin/ConfigTab';
import SyncRegsBtn from './admin/SyncRegsBtn';
import NotifPanel from './NotifPanel';
import UnsavedAlert from './UnsavedAlert';
import ConfirmScreen from './ConfirmScreen';
import EditRegModal from './EditRegModal';
import MoveRegModal from './MoveRegModal';
import type { Config, Registration, GiftCounts, Agendamiento } from '../lib/types';

type ModalPayload = { type: 'viewConfirm' | 'editReg' | 'moveReg'; data: Registration } | null;

interface Props {
  cfg: Config; regs: Registration[]; giftCounts: GiftCounts;
  saveCfg: (c: Config) => void; nav: (v: string) => void;
  deleteReg: (id: string) => void; updateReg: (r: Registration) => void;
  agendamientos: Agendamiento[];
}

const TAB_DEFS = [
  { id: 'registros', label: 'Registros', emoji: '📊' },
  { id: 'regalos', label: 'Regalos', emoji: '🎁' },
  { id: 'opciones', label: 'Opciones', emoji: '⚙️' },
  { id: 'diseno', label: 'Diseño', emoji: '🎨' },
  { id: 'configuracion', label: 'Config.', emoji: '🔧' },
];

const TAB_TITLES: Record<string, string> = {
  registros: 'Lista de Invitados', regalos: 'Gestión de Regalos',
  opciones: 'Opciones del Formulario', diseno: 'Diseño y Colores', configuracion: 'Configuración',
};

export default function AdminPanel({ cfg, regs, giftCounts, saveCfg, nav, deleteReg, updateReg, agendamientos }: Props) {
  const [tab, setTab] = useState('registros');
  const [modal, setModal] = useState<ModalPayload>(null);
  const [pendingTab, setPendingTab] = useState<string | null>(null);
  const [tabDirty, setTabDirty] = useState(false);
  const [showNotifPanel, setShowNotifPanel] = useState(false);
  const [highlightedReg, setHighlightedReg] = useState<string | null>(null);
  const [highlightedAg, setHighlightedAg] = useState<string | null>(null);
  const [dismissedTs, setDismissedTs] = useState(() => parseInt(localStorage.getItem('notif-dismissed') || '0'));
  const [bellPulse, setBellPulse] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const goToAgendamientoRef = useRef<(() => void) | null>(null);
  const prevBadgeRef = useRef(0);

  const apc = cfg.adminPrimaryColor || '#7B6CF6';
  const aac = cfg.adminAccentColor || '#F0A070';
  const te = cfg.adminTabEmojis || {};
  const tabDefs = TAB_DEFS.map(t => ({ ...t, emoji: te[t.id] || t.emoji }));

  const now = new Date();
  const pendientes = agendamientos.filter(ag => !ag.ejecutado && new Date(ag.fechaHora) <= now);

  useEffect(() => {
    if (cfg?.notifDismissedTs && cfg.notifDismissedTs > dismissedTs) {
      setDismissedTs(cfg.notifDismissedTs);
      localStorage.setItem('notif-dismissed', cfg.notifDismissedTs.toString());
    }
  }, [cfg?.notifDismissedTs]);

  const newRegsCount = regs.filter(r => { const d = new Date(r.ts ?? 0).getTime(); return d > dismissedTs && (Date.now() - d) < 86400000 * 2; }).length;
  const totalBadge = pendientes.length + newRegsCount;

  useEffect(() => {
    if (totalBadge > prevBadgeRef.current) { setBellPulse(true); setTimeout(() => setBellPulse(false), 800); }
    prevBadgeRef.current = totalBadge;
  }, [totalBadge]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 110);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const tryChangeTab = (id: string) => {
    if (tabDirty && id !== tab) { setPendingTab(id); } else { setTab(id); setTabDirty(false); }
  };

  const highlightReg = (id: string) => {
    setShowNotifPanel(false); setHighlightedReg(id); setTab('registros'); setTabDirty(false);
    setTimeout(() => setHighlightedReg(null), 3000);
  };

  const highlightAg = (id: string) => {
    setShowNotifPanel(false); setTab('configuracion'); setTabDirty(false);
    setTimeout(() => {
      goToAgendamientoRef.current?.();
      setHighlightedAg(id);
      const tryScroll = (n = 0) => {
        const el = document.getElementById(`ag-row-${id}`);
        if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
        else if (n < 10) { setTimeout(() => tryScroll(n + 1), 120); }
      };
      setTimeout(() => tryScroll(), 200);
      setTimeout(() => setHighlightedAg(null), 2200);
    }, 200);
  };

  const handleDismiss = () => {
    const ts = Date.now();
    localStorage.setItem('notif-dismissed', ts.toString());
    setDismissedTs(ts);
    patchCfg({ notifDismissedTs: ts });
    setShowNotifPanel(false);
  };

  const handleSignOut = async () => { await fbSignOut(); nav('landing'); };

  const stickyDynCards = [
    { label: 'Total registros', val: regs.length, emoji: '👥', color: apc },
    ...cfg.asistira.map(a => ({ label: a.label, val: regs.filter(r => (r.asistiraLabel || '').trim() === a.label.trim()).length, emoji: '👤', color: a.color })),
    ...cfg.tipoRegalo.map(t => ({ label: t.label, val: regs.filter(r => r.tipoLabel === t.label).length, emoji: '🎁', color: t.color })),
  ];
  const stickyGiftTotal = cfg.gifts.reduce((s, g) => s + (parseInt(String(g.qty)) || 0), 0);
  const stickyGiftUsed = cfg.gifts.reduce((s, g) => s + (giftCounts[g.id] || 0), 0);

  const BellBtn = ({ small = false }: { small?: boolean }) => (
    <div style={{ position: 'relative', flexShrink: 0, marginLeft: small ? 8 : 16 }}>
      <button onClick={() => setShowNotifPanel(p => !p)} className={`${small ? 'sticky-bell-btn' : ''}${bellPulse ? ' bell-pulse' : ''}`}
        style={{ background: showNotifPanel ? `${apc}20` : `${apc}10`, border: `1px solid ${showNotifPanel ? `${apc}50` : `${apc}25`}`, cursor: 'pointer', fontSize: small ? 17 : 18, padding: small ? '8px 10px' : '9px 11px', borderRadius: small ? 12 : 13, position: 'relative', transition: 'all .2s', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        🔔
        {!showNotifPanel && totalBadge > 0 && (
          <span className={small ? 'sticky-bell-badge' : ''} style={{ position: 'absolute', top: -5, right: -5, background: '#E55B5B', color: '#FFF', borderRadius: '50%', width: small ? 17 : 18, height: small ? 17 : 18, fontSize: 9, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Plus Jakarta Sans,sans-serif', border: '2px solid #FFF' }}>{totalBadge}</span>
        )}
      </button>
    </div>
  );

  const curTabDef = tabDefs.find(t => t.id === tab);

  return (
    <div style={{ minHeight: '100vh', background: cfg.adminBg || '#F5F2FF' }}>
      {pendingTab && <UnsavedAlert onStay={() => setPendingTab(null)} onLeave={() => { setTab(pendingTab!); setPendingTab(null); setTabDirty(false); }} apc={apc} />}

      <style>{`
        .adm-root{display:flex;min-height:100vh;}
        .adm-sidebar{width:220px;flex-shrink:0;position:fixed;top:16px;left:12px;bottom:16px;background:${cfg.adminCardBg || '#FFF'};border-radius:20px;border:1px solid #EDE9F8;box-shadow:0 8px 32px rgba(123,108,246,.10);display:flex;flex-direction:column;overflow:hidden;z-index:50;}
        .adm-main{margin-left:244px;flex:1;min-width:0;display:flex;flex-direction:column;}
        .adm-topbar{padding:28px 28px 0;display:flex;align-items:flex-start;justify-content:space-between;position:relative;z-index:40;}
        .adm-content{flex:1;padding:20px 28px 30px;overflow-x:hidden;}
        .adm-sticky-hdr{position:fixed;top:14px;left:278px;right:18px;z-index:45;background:rgba(255,255,255,0.96);backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);border:1px solid rgba(228,223,245,0.85);border-radius:20px;box-shadow:0 8px 32px rgba(123,108,246,.13),0 2px 8px rgba(0,0,0,.05);padding:10px 16px;transition:transform .32s cubic-bezier(.22,.68,0,1.15),opacity .25s ease;}
        .adm-sticky-hdr--hidden{transform:translateY(-130%);opacity:0;pointer-events:none;}
        .adm-sticky-hdr--visible{transform:translateY(0);opacity:1;pointer-events:auto;}
        .sticky-stats-row{display:flex;gap:6px;flex-wrap:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;}
        .sticky-stats-row::-webkit-scrollbar{display:none;}
        .adm-floatbar{display:none;}
        .reg-table-wrap{display:block;}
        .reg-cards-wrap{display:none;}
        @media(max-width:760px){
          .reg-table-wrap{display:none;}
          .reg-cards-wrap{display:flex;flex-direction:column;gap:10px;}
          .adm-sidebar{display:none;}
          .adm-main{margin-left:0;}
          .adm-content{padding:14px 12px 110px;}
          .adm-floatbar{display:flex;position:fixed;bottom:16px;left:50%;transform:translateX(-50%);background:rgba(255,255,255,0.94);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);border-radius:32px;box-shadow:0 8px 32px rgba(123,108,246,.20),0 2px 8px rgba(0,0,0,.07);border:1px solid rgba(228,223,245,0.8);padding:5px 8px;gap:2px;z-index:1000;width:calc(100vw - 28px);max-width:390px;}
          .adm-sticky-hdr{left:10px!important;right:10px!important;top:10px!important;padding:8px 12px!important;border-radius:16px!important;}
          .sticky-stat-label{display:none!important;}
          .sticky-reg-title{font-size:13px!important;}
          .sticky-stat-chip{padding:3px 7px!important;gap:3px!important;}
          .sticky-stat-num{font-size:13px!important;}
          .sticky-gift-label{font-size:9px!important;}
          .sticky-gift-num{font-size:15px!important;}
          .sticky-gift-chip{padding:4px 9px!important;}
          .sticky-bell-btn{padding:5px 6px!important;font-size:14px!important;border-radius:9px!important;}
          .sticky-bell-badge{width:14px!important;height:14px!important;font-size:8px!important;top:-4px!important;right:-4px!important;}
        }
      `}</style>

      <div className="adm-root">
        {/* Sidebar */}
        <div className="adm-sidebar">
          <div style={{ padding: '18px 16px 12px', borderBottom: '1px solid #F0EDF8' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 38, height: 38, borderRadius: 12, background: `linear-gradient(135deg,${apc},${aac})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>💍</div>
              <div>
                <p style={{ fontFamily: "'Fraunces',Georgia,serif", fontSize: 15, color: '#1A1535', fontWeight: 700, lineHeight: 1.1 }}>Panel Admin</p>
                <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 11, color: '#B0AABF', lineHeight: 1 }}>Amir &amp; Karen</p>
              </div>
            </div>
          </div>
          <div style={{ padding: '12px 10px', flex: 1, overflowY: 'auto' }}>
            <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 10, fontWeight: 800, color: '#C4BEDB', textTransform: 'uppercase', letterSpacing: '.09em', marginBottom: 6, paddingLeft: 8 }}>Menú</p>
            {tabDefs.map(t => {
              const active = tab === t.id;
              return (
                <button key={t.id} onClick={() => tryChangeTab(t.id)} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 12, border: 'none', cursor: 'pointer', marginBottom: 2, textAlign: 'left', transition: 'all .18s', background: active ? `linear-gradient(135deg,${apc},${apc}CC)` : 'transparent', color: active ? '#FFF' : '#6B6490', fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 14, fontWeight: active ? 800 : 600, boxShadow: active ? `0 4px 14px ${apc}35` : 'none', transform: active ? 'translateX(2px)' : 'translateX(0)' }}>
                  <span style={{ fontSize: 17, lineHeight: 1 }}>{t.emoji}</span>
                  <span style={{ flex: 1 }}>{t.label}</span>
                  {active && <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'rgba(255,255,255,.7)', flexShrink: 0 }} />}
                </button>
              );
            })}
          </div>
          <div style={{ padding: '10px 10px 14px', borderTop: '1px solid #F0EDF8' }}>
            <button onClick={() => nav('form')} style={{ width: '100%', background: `${apc}10`, color: apc, border: 'none', padding: '9px 12px', borderRadius: 10, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, fontWeight: 700, cursor: 'pointer', marginBottom: 6, textAlign: 'left', display: 'flex', alignItems: 'center', gap: 8 }}>
              <span>📝</span><span>Ver Formulario</span>
            </button>
            <button onClick={handleSignOut} style={{ width: '100%', background: 'transparent', border: '1.5px solid #EDE9F8', color: '#8880AA', padding: '9px 12px', borderRadius: 10, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, fontWeight: 700, cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 8 }}>
              <span>🚪</span><span>Cerrar sesión</span>
            </button>
          </div>
        </div>

        {/* Main area */}
        <div className="adm-main">
          <div className="adm-topbar">
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: `${apc}10`, border: `1px solid ${apc}25`, borderRadius: 20, padding: '4px 12px', marginBottom: 8 }}>
                <span style={{ fontSize: 13 }}>{curTabDef?.emoji}</span>
                <span style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 10, fontWeight: 800, color: apc, textTransform: 'uppercase', letterSpacing: '.1em' }}>{curTabDef?.label}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <h1 style={{ fontFamily: "'Fraunces',Georgia,serif", fontSize: 26, fontWeight: 700, color: '#1A1535', lineHeight: 1.15, margin: 0 }}>{TAB_TITLES[tab]}</h1>
                {tab === 'registros' && <span style={{ background: `${apc}12`, color: apc, border: `1px solid ${apc}28`, borderRadius: 20, padding: '4px 13px', fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 12, fontWeight: 800, whiteSpace: 'nowrap' }}>{regs.length} {regs.length === 1 ? 'invitado' : 'invitados'}</span>}
              </div>
            </div>
            <BellBtn />
          </div>
          <div style={{ margin: '18px 28px 0', height: '1px', background: `linear-gradient(to right,${apc}30,transparent)` }} />
          <div className="adm-content">
            {tab === 'registros' && <SyncRegsBtn regs={regs} cfg={cfg} apc={apc} />}
            <div key={tab} className="anim-fadeinup" style={{ animationDuration: '.28s' }}>
              {tab === 'registros' && <StatsTab regs={regs} cfg={cfg} giftCounts={giftCounts} setModal={setModal} deleteReg={deleteReg} updateReg={updateReg} apc={apc} highlightedReg={highlightedReg} />}
              {tab === 'regalos' && <GiftsTab cfg={cfg} saveCfg={saveCfg} giftCounts={giftCounts} apc={apc} setTabDirty={setTabDirty} />}
              {tab === 'opciones' && <OptionsTab cfg={cfg} saveCfg={saveCfg} apc={apc} setTabDirty={setTabDirty} />}
              {tab === 'diseno' && <DesignTab cfg={cfg} saveCfg={saveCfg} apc={apc} setTabDirty={setTabDirty} />}
              {tab === 'configuracion' && <ConfigTab cfg={cfg} saveCfg={saveCfg} apc={apc} aac={aac} setTabDirty={setTabDirty} agendamientos={agendamientos} pendientes={pendientes} highlightedAg={highlightedAg} onRegisterGoToAgendamiento={fn => { goToAgendamientoRef.current = fn; }} regs={regs} />}
            </div>
          </div>
        </div>
      </div>

      {/* Sticky header */}
      <div className={`adm-sticky-hdr ${scrolled ? 'adm-sticky-hdr--visible' : 'adm-sticky-hdr--hidden'}`}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
          <div style={{ flex: 1, minWidth: 0, overflow: 'hidden' }}>
            {tab === 'registros' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="sticky-reg-title" style={{ fontFamily: "'Fraunces',Georgia,serif", fontSize: 16, fontWeight: 700, color: '#1A1535', whiteSpace: 'nowrap' }}>Lista de Invitados</span>
                  <span style={{ background: `${apc}12`, color: apc, border: `1px solid ${apc}25`, borderRadius: 20, padding: '2px 10px', fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 11, fontWeight: 800, whiteSpace: 'nowrap', flexShrink: 0 }}>{regs.length} {regs.length === 1 ? 'invitado' : 'invitados'}</span>
                </div>
                <div className="sticky-stats-row">
                  {stickyDynCards.map((c, i) => (
                    <div key={i} className="sticky-stat-chip" style={{ display: 'flex', alignItems: 'center', gap: 5, background: `${c.color}12`, border: `1px solid ${c.color}22`, borderRadius: 10, padding: '4px 10px', flexShrink: 0 }}>
                      <span style={{ fontSize: 12, lineHeight: 1 }}>{c.emoji}</span>
                      <span className="sticky-stat-num" style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 15, fontWeight: 800, color: c.color }}>{c.val}</span>
                      <span className="sticky-stat-label" style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 10, fontWeight: 600, color: '#8880AA', whiteSpace: 'nowrap' }}>{c.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {tab === 'regalos' && (
              <div className="sticky-stats-row">
                {[
                  { label: cfg.giftLabelTotal || 'Total disponibles', val: stickyGiftTotal, color: '#3DAB7A', bg: '#F0FFF7', border: '#C3F0D6' },
                  { label: cfg.giftLabelEscogidos || 'Total escogidos', val: stickyGiftUsed, color: apc, bg: '#F5F2FF', border: `${apc}30` },
                  { label: cfg.giftLabelRestantes || 'Restantes', val: stickyGiftTotal - stickyGiftUsed, color: '#F0A070', bg: '#FFF8F0', border: '#FED7AA' },
                ].map((s, i) => (
                  <div key={i} className="sticky-gift-chip" style={{ display: 'flex', alignItems: 'center', gap: 8, background: s.bg, border: `1px solid ${s.border}`, borderRadius: 12, padding: '6px 14px', flexShrink: 0 }}>
                    <div>
                      <p className="sticky-gift-label" style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 10, fontWeight: 800, color: s.color, textTransform: 'uppercase', marginBottom: 1 }}>{s.label}</p>
                      <p className="sticky-gift-num" style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 20, fontWeight: 800, color: s.color, lineHeight: 1 }}>{s.val}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {(tab === 'opciones' || tab === 'diseno' || tab === 'configuracion') && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 16 }}>{curTabDef?.emoji}</span>
                <span style={{ fontFamily: "'Fraunces',Georgia,serif", fontSize: 18, fontWeight: 700, color: '#1A1535', whiteSpace: 'nowrap' }}>{TAB_TITLES[tab]}</span>
              </div>
            )}
          </div>
          <BellBtn small />
        </div>
      </div>

      {/* Mobile bottom bar */}
      <div className="adm-floatbar">
        {tabDefs.map(t => {
          const active = tab === t.id;
          return (
            <button key={t.id} onClick={() => tryChangeTab(t.id)} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, padding: '7px 4px', border: 'none', cursor: 'pointer', borderRadius: 24, transition: 'all .2s cubic-bezier(.22,.68,0,1.2)', background: active ? `${apc}15` : 'transparent', transform: active ? 'translateY(-1px)' : 'translateY(0)' }}>
              <span style={{ fontSize: active ? 21 : 19, lineHeight: 1 }}>{t.emoji}</span>
              <span style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 10, fontWeight: active ? 800 : 500, color: active ? apc : '#9B96B8', whiteSpace: 'nowrap' }}>{t.label}</span>
              {active && <span style={{ width: 16, height: 3, borderRadius: 2, background: apc, marginTop: 1, animation: 'scaleInFast .2s ease' }} />}
            </button>
          );
        })}
      </div>

      {showNotifPanel && (
        <NotifPanel regs={regs} pendientes={pendientes} onClose={() => setShowNotifPanel(false)} onHighlightReg={highlightReg} onHighlightAg={highlightAg} apc={apc} dismissedTs={dismissedTs} onDismiss={handleDismiss} />
      )}

      {modal && (
        <div onClick={e => { if (e.target === e.currentTarget) setModal(null); }} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: 20 }}>
          {modal.type === 'viewConfirm' && (
            <div style={{ background: cfg.confirmCardBg || '#FFF', borderRadius: 22, padding: '30px 26px', maxWidth: 460, width: '100%', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,.25)' }}>
              <ConfirmScreen reg={modal.data} cfg={cfg} isModal onClose={() => setModal(null)} />
            </div>
          )}
          {modal.type === 'editReg' && (
            <EditRegModal reg={modal.data} cfg={cfg} onSave={r => { updateReg(r); setModal(null); }} onClose={() => setModal(null)} giftCounts={giftCounts} />
          )}
          {modal.type === 'moveReg' && (
            <MoveRegModal reg={modal.data} cfg={cfg} onMove={(reg, newOpt) => { updateReg({ ...reg, asistiraLabel: newOpt.label, asistiraColor: newOpt.color, asistiraId: newOpt.id }); setModal(null); }} onClose={() => setModal(null)} apc={apc} />
          )}
        </div>
      )}
    </div>
  );
}
