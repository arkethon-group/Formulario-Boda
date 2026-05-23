import { useState, useEffect, lazy, Suspense } from 'react';
import {
  getCfg, saveCfg as saveCfgFb, addReg as addRegFb, deleteReg as deleteRegFb,
  updateReg as updateRegFb, onRegsSnapshot, onCfgSnapshot,
  onAgendamientosSnapshot, fbOnAuthChanged,
} from './lib/firebase';
import Landing from './components/Landing';
import GuestForm from './components/GuestForm';
const AdminLogin = lazy(() => import('./components/AdminLogin'));
const AdminPanel = lazy(() => import('./components/AdminPanel'));
import { DEF_CFG, mkId } from './lib/constants';
import type { Config, Registration, Agendamiento, GiftCounts } from './lib/types';

export default function App() {
  const [view, setView] = useState('landing');
  const [cfg, setCfg] = useState<Config | null>(null);
  const [regs, setRegs] = useState<Registration[]>([]);
  const [agendamientos, setAgendamientos] = useState<Agendamiento[]>([]);
  const [ready, setReady] = useState(false);
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    (async () => {
      const raw = await getCfg(DEF_CFG);
      const c: Config = { ...DEF_CFG, ...raw } as Config;

      if (!c.confirmMsgNo) {
        c.confirmMsgNo = '{{Nombre}}, Muchas gracias por notificarnos que no podrás asistir. Agradecemos muchisimo que te hayas tomado el tiempo de responder el formulario para ayudarnos con la organización. Aun asi, si cambias de parecer o cualquier cosa surge, avisanos y llena nuevamente el formulario. Saludos: Amir y Karen';
      }
      if (!c.asistira || c.asistira.length === 0) {
        c.asistira = [
          { id: mkId(), label: 'Sí', color: '#3DAB7A' },
          { id: mkId(), label: 'No', color: '#E55B5B' },
        ];
      }
      // Migrate old per-label messages to per-id keys
      c.asistira.forEach(opt => {
        const key = `confirmMsg_${opt.id}`;
        if (!c[key]) {
          if (opt.label === 'Sí' && c.confirmMsgSi) c[key] = c.confirmMsgSi;
          else if (opt.label === 'No' && c.confirmMsgNo) c[key] = c.confirmMsgNo;
          else if (opt.label === 'No estoy seguro/a' && c.confirmMsgNoSeguro) c[key] = c.confirmMsgNoSeguro;
        }
      });

      setCfg(c);
      setReady(true);
    })();

    const unsub = onRegsSnapshot(docs => setRegs(docs as Registration[]));
    const unsubCfg = onCfgSnapshot(c => setCfg({ ...DEF_CFG, ...c } as Config));

    let unsubAg: (() => void) | null = null;
    const unsubAuth = fbOnAuthChanged(user => {
      setAuthed(!!user);
      if (user) {
        if (unsubAg) unsubAg();
        unsubAg = onAgendamientosSnapshot(docs => setAgendamientos(docs as Agendamiento[]));
      } else {
        if (unsubAg) { unsubAg(); unsubAg = null; }
        setAgendamientos([]);
        setView(v => v === 'admin' ? 'landing' : v);
      }
    });

    const onHash = () => {
      const h = window.location.hash;
      if (h === '#admin') setView('admin');
      else if (h === '#form') setView('form');
      else setView('landing');
    };
    onHash();
    window.addEventListener('hashchange', onHash);

    return () => {
      window.removeEventListener('hashchange', onHash);
      unsub();
      unsubCfg();
      if (unsubAg) unsubAg();
      unsubAuth();
    };
  }, []);

  const saveCfg = async (c: Config) => { setCfg(c); await saveCfgFb(c); };

  const addReg = async (r: Omit<Registration, 'id'>) => {
    const reg = { ...r, ts: new Date().toISOString() };
    return await addRegFb(reg);
  };

  const deleteReg = async (id: string) => { await deleteRegFb(id); };

  const updateReg = async (r: Registration) => {
    const { id, ...data } = r;
    setRegs(prev => prev.map(x => x.id === id ? { ...x, ...data } : x));
    await updateRegFb(id, data);
  };

  const nav = (v: string) => {
    window.location.hash = v === 'form' ? 'form' : v === 'admin' ? 'admin' : '';
    setView(v);
  };

  if (!ready || !cfg) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', fontFamily: 'Plus Jakarta Sans,sans-serif', color: '#8880AA', background: '#FAF8FF' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 36, marginBottom: 12 }}>🎊</div>
        <p>Cargando...</p>
        <p style={{ fontSize: 12, marginTop: 8, color: '#C4BEDB' }}>Conectando con Firebase...</p>
      </div>
    </div>
  );

  const giftCounts: GiftCounts = {};
  regs.forEach(r => { if (r.regalo) giftCounts[r.regalo] = (giftCounts[r.regalo] || 0) + 1; });

  const fallback = <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', fontFamily: 'Plus Jakarta Sans,sans-serif', color: '#8880AA', background: '#FAF8FF' }}><p>Cargando...</p></div>;

  if (view === 'admin' && !authed) return <Suspense fallback={fallback}><AdminLogin cfg={cfg} nav={nav} /></Suspense>;

  return (
    <>
      <style>{`*{box-sizing:border-box;margin:0;padding:0;}html,body{background:${cfg.bgColor};min-height:100vh;}input:focus,textarea:focus{border-color:${cfg.primaryColor}!important;box-shadow:0 0 0 3px ${cfg.primaryColor}18!important;}`}</style>
      {view === 'landing' && <Landing cfg={cfg} nav={nav} regs={regs} />}
      {view === 'form' && <GuestForm cfg={cfg} giftCounts={giftCounts} addReg={addReg} regs={regs} />}
      {view === 'admin' && authed && (
        <Suspense fallback={fallback}>
          <AdminPanel cfg={cfg} regs={regs} giftCounts={giftCounts} saveCfg={saveCfg} nav={nav} deleteReg={deleteReg} updateReg={updateReg} agendamientos={agendamientos} />
        </Suspense>
      )}
    </>
  );
}
