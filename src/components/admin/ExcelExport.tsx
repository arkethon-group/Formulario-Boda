import { useState } from 'react';
import { exportToExcel } from '../../lib/excel';
import { ghostBtn } from '../../lib/styles';
import type { Registration } from '../../lib/types';

interface Props { regs: Registration[]; filename?: string; label?: string; style?: React.CSSProperties; }

export default function ExcelExportBtn({ regs, filename, label, style }: Props) {
  const [confirm, setConfirm] = useState(false);
  return (
    <>
      <button onClick={() => setConfirm(true)} style={style ?? { background: '#1D6F42', color: '#FFF', border: 'none', padding: '8px 16px', borderRadius: 10, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
        📊 {label ?? 'Exportar Excel'}
      </button>
      {confirm && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 99999, padding: 20 }}>
          <div style={{ background: '#FFF', borderRadius: 20, padding: '28px 26px', maxWidth: 340, width: '100%', textAlign: 'center', boxShadow: '0 20px 60px rgba(0,0,0,.2)' }}>
            <div style={{ fontSize: 36, marginBottom: 12 }}>📊</div>
            <h3 style={{ fontFamily: "'Fraunces',Georgia,serif", fontSize: 18, color: '#1A1535', marginBottom: 8 }}>¿Exportar a Excel?</h3>
            <p style={{ fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 13, color: '#8880AA', marginBottom: 22 }}>Se descargará el archivo <strong>{filename ?? 'registros'}.xlsx</strong> con {regs.length} registro(s).</p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => { exportToExcel(regs, filename); setConfirm(false); }} style={{ background: '#1D6F42', color: '#FFF', border: 'none', padding: '11px 20px', borderRadius: 11, fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 14, fontWeight: 700, cursor: 'pointer', flex: 1 }}>✅ Sí, descargar</button>
              <button onClick={() => setConfirm(false)} style={{ ...ghostBtn(), flex: 1 }}>Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
