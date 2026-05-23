import { useState } from 'react';
import { getRegs, updateReg } from '../../lib/firebase';
import { cardSt } from '../../lib/styles';
import type { Config, Registration } from '../../lib/types';

interface Props { regs: Registration[]; cfg: Config; apc: string; }

export default function SyncRegsBtn({ regs: _regs, cfg, apc: _apc }: Props) {
  const [status, setStatus] = useState<'idle' | 'syncing' | 'done' | 'error'>('idle');
  const [count, setCount] = useState(0);

  const sync = async () => {
    setStatus('syncing');
    let updated = 0;
    try {
      const regsSnap = await getRegs();
      const idMap: Record<string, { label: string; color: string; id: string }> = {};
      cfg.asistira.forEach(a => { idMap[a.id] = { label: a.label, color: a.color, id: a.id }; });
      for (const r of regsSnap) {
        const opt = idMap[r.asistiraId ?? ''] ?? cfg.asistira.find(a => a.label.trim() === (r.asistiraLabel ?? '').trim());
        if (opt && (r.asistiraLabel !== opt.label || r.asistiraColor !== opt.color || r.asistiraId !== opt.id)) {
          await updateReg(r.id, { asistiraLabel: opt.label, asistiraColor: opt.color, asistiraId: opt.id });
          updated++;
        }
      }
      setCount(updated); setStatus('done'); setTimeout(() => setStatus('idle'), 4000);
    } catch { setStatus('error'); setTimeout(() => setStatus('idle'), 3000); }
  };

  return (
    <div style={{ ...cardSt(), marginBottom: 16, background: '#F0F9FF', border: '1px solid #BAE0FF' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, fontWeight: 800, color: '#0369A1', marginBottom: 2 }}>🔄 Sincronizar registros con opciones actuales</p>
          <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 12, color: '#0369A1' }}>Si cambiaste los labels en Opciones, esto actualiza todos los registros existentes.</p>
        </div>
        <button onClick={sync} disabled={status === 'syncing'} style={{ background: status === 'done' ? '#3DAB7A' : status === 'error' ? '#E55B5B' : '#0369A1', color: '#FFF', border: 'none', padding: '10px 18px', borderRadius: 10, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, fontWeight: 700, cursor: status === 'syncing' ? 'not-allowed' : 'pointer', whiteSpace: 'nowrap', flexShrink: 0 }}>
          {status === 'syncing' ? '⏳ Sincronizando...' : status === 'done' ? `✅ ${count} actualizados` : status === 'error' ? '❌ Error' : '🔄 Sincronizar ahora'}
        </button>
      </div>
    </div>
  );
}
