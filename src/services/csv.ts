import { ANALYTES, ANALYTE_KEYS } from '../schemas/analytes';
import type { BloodTest } from '../schemas/bloodTest';
import { sortByDate } from '../clinical/trends';

const FORMULA_PREFIX = /^[=+\-@\t\r]/;

/**
 * Escape one CSV cell. Text that a spreadsheet could execute as a formula
 * (starting with = + - @ tab or carriage return) is prefixed with a single
 * quote so it is treated as text. Cells containing commas, quotes or line
 * breaks are quoted with internal quotes doubled.
 */
export function escapeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '';
  let s: string;
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return '';
    s = String(value);
    // Numbers we generate are non-negative; still guard just in case.
    if (FORMULA_PREFIX.test(s)) s = `'${s}`;
  } else {
    s = value;
    if (FORMULA_PREFIX.test(s)) s = `'${s}`;
  }
  if (/[",\r\n]/.test(s) || /^\s|\s$/.test(s)) {
    s = `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function csvHeader(): string[] {
  const cols = ['date', 'lab_or_source', 'note'];
  for (const k of ANALYTE_KEYS) {
    cols.push(`${k}_value`, `${k}_unit`, `${k}_lab_low`, `${k}_lab_high`);
  }
  return cols;
}

export function buildCsv(results: readonly BloodTest[]): string {
  const rows: string[] = [csvHeader().map(escapeCsvCell).join(',')];
  for (const r of sortByDate(results)) {
    const cells: (string | number | undefined)[] = [r.date, r.labLabel, r.note];
    for (const k of ANALYTE_KEYS) {
      const m = r.measurements[k];
      cells.push(m?.value, m ? ANALYTES[k].canonicalUnit : undefined, m?.labRangeLow, m?.labRangeHigh);
    }
    rows.push(cells.map(escapeCsvCell).join(','));
  }
  // CRLF per RFC 4180; BOM so Excel detects UTF-8 (µ symbol).
  return `\uFEFF${rows.join('\r\n')}\r\n`;
}
