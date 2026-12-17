import { useId, useRef, useState, type ChangeEvent } from 'react';
import { useAppState } from '../context/AppStateContext';
import { downloadJson, exportCsv } from '../services/download';
import { prepareImport, type ImportPreview } from '../services/importData';
import { LIMITS } from '../services/safeJson';
import { CURRENT_SCHEMA_VERSION, type AppState } from '../schemas';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { PrintSummary } from '../components/PrintSummary';
import { STORAGE_WARNING } from '../clinical/copy';
import { RULESET_META } from '../clinical/rules';
import { APP_VERSION } from '../version';
import { formatDate } from '../services/format';

/** Reads a local file as text (File.text where available, else FileReader). */
function readFileText(file: File): Promise<string> {
  if (typeof file.text === 'function') return file.text();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file);
  });
}

export function SettingsPage() {
  const { state, replaceState, deleteAllData } = useAppState();
  const fileId = useId();
  const fileInput = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<{ state: AppState; preview: ImportPreview } | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [printAt, setPrintAt] = useState<Date>(() => new Date());

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    setStatus(null);
    setPending(null);
    const input = e.currentTarget;
    const file = input.files?.[0];
    // Reset so the same file can be chosen again.
    input.value = '';
    if (!file) return;
    if (file.size > LIMITS.maxBytes) {
      setImportError('This file is larger than the 5 MB limit for backups. Your existing data has not been changed.');
      return;
    }
    let text: string;
    try {
      text = await readFileText(file);
    } catch {
      setImportError('The file could not be read. Your existing data has not been changed.');
      return;
    }
    const outcome = prepareImport(text, file.size);
    if (!outcome.ok) {
      setImportError(`${outcome.error} Your existing data has not been changed.`);
      return;
    }
    setPending({ state: outcome.state, preview: outcome.preview });
  };

  const confirmImport = () => {
    if (!pending) return;
    const res = replaceState(pending.state);
    setPending(null);
    if (res.ok) setStatus(`Backup imported: ${pending.preview.resultCount} result(s).`);
    else setImportError(`${res.message} Your previous data is unchanged.`);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-2xl font-semibold no-print">Settings and data</h1>
      <p role="status" aria-live="polite" className="min-h-[1.5rem] font-medium no-print">
        {status}
      </p>

      <section aria-labelledby="privacy-heading" className="panel no-print">
        <h2 id="privacy-heading" className="text-xl font-semibold">
          Privacy
        </h2>
        <ul className="mt-2 ml-5 list-disc space-y-1">
          <li>
            <strong>Your health figures never leave this device through the app.</strong> The app makes no network
            requests, uses no analytics, advertising or tracking, and loads no external fonts or images.
          </li>
          <li>
            <strong>The website itself is served by a host.</strong> Like any website, the host may log technical
            access information such as your IP address and the time you visited. Those logs do not contain your figures.
          </li>
          <li>
            <strong>Local is not the same as encrypted.</strong> Anyone who can use this browser profile, including
            other people on a shared device, browser extensions or malware, may be able to read your data. Clearing site
            data in your browser deletes it. In private or incognito windows it may be deleted when the window closes.
          </li>
          <li>
            <strong>Backups are plain files.</strong> {STORAGE_WARNING}
          </li>
          <li>Data protection law may still apply to health data even though it is stored locally.</li>
          <li>Your data is never placed in web addresses.</li>
        </ul>
      </section>

      <section aria-labelledby="backup-heading" className="panel no-print">
        <h2 id="backup-heading" className="text-xl font-semibold">
          Back up and export
        </h2>
        <p className="mt-1">{STORAGE_WARNING}</p>
        <p className="mt-1">Browser storage can be lost. Keep a backup somewhere safe if your records matter to you.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className="btn-primary" onClick={() => downloadJson(state)}>
            Download backup (JSON)
          </button>
          <button type="button" className="btn-secondary" onClick={() => exportCsv(state)} disabled={state.results.length === 0}>
            Export results (CSV)
          </button>
          <button
            type="button"
            className="btn-secondary"
            disabled={state.results.length === 0}
            onClick={() => {
              setPrintAt(new Date());
              setTimeout(() => window.print(), 0);
            }}
          >
            Print summary
          </button>
        </div>
      </section>

      <section aria-labelledby="import-heading" className="panel no-print">
        <h2 id="import-heading" className="text-xl font-semibold">
          Restore from backup
        </h2>
        <p className="mt-1">Restoring replaces all current data in this browser after you confirm. {STORAGE_WARNING}</p>
        <label htmlFor={fileId} className="label mt-3">
          Choose a backup file (.json, up to 5 MB)
        </label>
        <input ref={fileInput} id={fileId} type="file" accept="application/json,.json" className="mt-1 block" onChange={onFile} />
        {importError && (
          <p role="alert" className="mt-3 rounded border-2 border-amber-600 bg-amber-50 p-3">
            {importError}
          </p>
        )}
      </section>

      <section aria-labelledby="delete-heading" className="panel no-print">
        <h2 id="delete-heading" className="text-xl font-semibold">
          Delete all data
        </h2>
        <p className="mt-1">Removes your profile, results and settings for this app from this browser. Other websites’ data is not affected. Download a backup first if you may need it.</p>
        <button type="button" className="btn-danger mt-3" onClick={() => setConfirmDelete(true)}>
          Delete all app data…
        </button>
      </section>

      <section aria-labelledby="about-heading" className="panel no-print">
        <h2 id="about-heading" className="text-xl font-semibold">
          About this version
        </h2>
        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
          <dt>App version</dt>
          <dd>{APP_VERSION}</dd>
          <dt>Data schema version</dt>
          <dd>{CURRENT_SCHEMA_VERSION}</dd>
          <dt>Clinical rule set</dt>
          <dd>
            {RULESET_META.id} v{RULESET_META.version}
          </dd>
          <dt>Source list dated</dt>
          <dd>{formatDate(RULESET_META.sourcesListedOn)}</dd>
          <dt>Clinical review</dt>
          <dd>{RULESET_META.lastClinicallyReviewed ? formatDate(RULESET_META.lastClinicallyReviewed) : 'Not yet reviewed'}</dd>
        </dl>
      </section>

      <ConfirmDialog
        open={pending !== null}
        title="Replace your current data?"
        confirmLabel="Replace with backup"
        onCancel={() => setPending(null)}
        onConfirm={confirmImport}
      >
        {pending && (
          <div className="space-y-1">
            <p>
              The backup contains <strong>{pending.preview.resultCount}</strong> result(s)
              {pending.preview.firstDate && pending.preview.lastDate
                ? `, dated ${formatDate(pending.preview.firstDate)} to ${formatDate(pending.preview.lastDate)}`
                : ''}
              , plus a profile and settings. It was exported on {new Date(pending.preview.exportedAt).toLocaleString('en-GB')}.
            </p>
            {pending.preview.preservedExtensionCount > 0 && (
              <p>It also contains additional data fields this version does not use; they will be kept unchanged.</p>
            )}
            <p>
              <strong>This will overwrite</strong> your current {state.results.length} result(s), profile and settings in
              this browser.
            </p>
          </div>
        )}
      </ConfirmDialog>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete all app data?"
        confirmLabel="Delete everything"
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          const res = deleteAllData();
          setConfirmDelete(false);
          setStatus(res.ok ? 'All app data has been deleted from this browser.' : null);
        }}
      >
        This permanently deletes your profile, all {state.results.length} result(s) and settings for this app from this
        browser. It cannot be undone unless you have a backup.
      </ConfirmDialog>

      <PrintSummary state={state} generatedAt={printAt} />
    </div>
  );
}
