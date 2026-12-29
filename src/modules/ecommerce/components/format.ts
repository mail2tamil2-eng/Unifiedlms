import { downloadBlob, toCsv, UTF8_BOM } from '@/platform/download';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "Dec 8, 2026" */
export function fmtDate(iso?: string) {
  if (!iso) return '—';
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}

/** "Dec 8, 2026 · 10:42" */
export function fmtDateTime(iso?: string) {
  if (!iso) return '—';
  return `${fmtDate(iso)} · ${iso.slice(11, 16)}`;
}

/** Download rows as a CSV file (quoted, UTF-8 with BOM so Excel shows ₹ correctly). */
export function exportCsv(filename: string, header: string[], rows: (string | number)[][]) {
  downloadBlob(filename, new Blob([UTF8_BOM + toCsv([header, ...rows], '\r\n')], { type: 'text/csv;charset=utf-8' }));
}
