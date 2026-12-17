import type { AppState } from '../schemas';
import { buildExportPackage, exportFileName } from './exportData';
import { buildCsv } from './csv';

/** Triggers a local file download. No network involved. */
export function downloadText(fileName: string, text: string, mime: string): void {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadJson(state: AppState, now: Date = new Date()): void {
  const pkg = buildExportPackage(state, now);
  downloadText(exportFileName('blood-test-insights-backup', 'json', now), JSON.stringify(pkg, null, 2), 'application/json');
}

export function exportCsv(state: AppState, now: Date = new Date()): void {
  downloadText(exportFileName('blood-test-insights-results', 'csv', now), buildCsv(state.results), 'text/csv;charset=utf-8');
}

/** For corrupt-state recovery: downloads the raw stored text unchanged. */
export function downloadRaw(raw: string, now: Date = new Date()): void {
  downloadText(exportFileName('blood-test-insights-raw-unvalidated', 'txt', now), raw, 'text/plain');
}
