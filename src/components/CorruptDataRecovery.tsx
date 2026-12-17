import { useState } from 'react';
import { useAppState } from '../context/AppStateContext';
import { downloadRaw } from '../services/download';
import { ConfirmDialog } from './ConfirmDialog';

export function CorruptDataRecovery() {
  const { corrupt, resetCorruptData } = useAppState();
  const [confirming, setConfirming] = useState(false);
  if (!corrupt) return null;
  return (
    <section aria-labelledby="recovery-heading" className="panel border-2 border-amber-600">
      <h1 id="recovery-heading" className="text-2xl font-semibold">Your stored data could not be read</h1>
      <p className="mt-2">{corrupt.reason}</p>
      <p className="mt-2">
        Nothing has been overwritten. You can download the raw stored text before deciding what to do. The download is
        unvalidated and unencrypted: anyone who obtains the file may be able to read it.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="btn-secondary" onClick={() => downloadRaw(corrupt.raw)}>
          Download raw stored data
        </button>
        <button type="button" className="btn-danger" onClick={() => setConfirming(true)}>
          Reset app data…
        </button>
      </div>
      <ConfirmDialog
        open={confirming}
        title="Reset app data?"
        confirmLabel="Reset and start again"
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          resetCorruptData();
          setConfirming(false);
        }}
      >
        This permanently removes the unreadable stored data for this app from this browser. Download it first if you may
        need it.
      </ConfirmDialog>
    </section>
  );
}
