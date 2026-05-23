import * as XLSX from 'xlsx';
import type { Registration } from './types';

export function exportToExcel(regs: Registration[], filename = 'registros'): void {
  const data = regs.map((r, i) => ({
    '#': i + 1,
    'Nombre': r.nombre ?? '',
    'Correo': r.email ?? '',
    '¿Asistirá?': r.asistiraLabel ?? '',
    'Tipo de regalo': r.tipoLabel ?? '',
    'Regalo escogido': r.regaloNombre ?? '',
    'Fecha': r.ts ? new Date(r.ts).toLocaleDateString('es', { day: '2-digit', month: 'short', year: 'numeric' }) : '',
  }));
  const ws = XLSX.utils.json_to_sheet(data);
  ws['!cols'] = [{ wch: 5 }, { wch: 25 }, { wch: 30 }, { wch: 18 }, { wch: 18 }, { wch: 30 }, { wch: 14 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Registros');
  XLSX.writeFile(wb, `${filename}.xlsx`);
}
