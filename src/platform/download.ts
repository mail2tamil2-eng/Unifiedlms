/**
 * File downloads for mock data (Phase 12: replaces five copies across the modules). There is no
 * backend: files are built in the browser and saved through a temporary link.
 */

/** Saves `blob` as `fileName`. The object URL is released after `revokeAfterMs`, once the browser has started the save. */
export function downloadBlob(fileName: string, blob: Blob, revokeAfterMs = 1000): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), revokeAfterMs);
}

/** One CSV cell: always quoted, inner quotes doubled. */
export const csvCell = (value: string | number): string => `"${String(value).replace(/"/g, '""')}"`;

/** Rows to CSV text. `eol` is the line ending: E-Commerce uses `\r\n` (as its source did), Surveys `\n`. */
export const toCsv = (rows: readonly (readonly (string | number)[])[], eol = '\n'): string =>
  rows.map((row) => row.map(csvCell).join(',')).join(eol);

/** UTF-8 byte order mark: lets Excel read ₹ and other non-ASCII characters correctly. */
export const UTF8_BOM = '\uFEFF';
