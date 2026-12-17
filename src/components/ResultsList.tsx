import { useState } from 'react';
import { ANALYTES, ANALYTE_KEYS, type BloodTest } from '../schemas';
import { sortByDate } from '../clinical/trends';
import { formatDate, formatNumber } from '../services/format';
import { ConfirmDialog } from './ConfirmDialog';

interface Props {
  results: readonly BloodTest[];
  onEdit: (id: string) => void;
  onDelete: (id: string) => { ok: boolean };
}

export function ResultsList({ results, onEdit, onDelete }: Props) {
  const [pendingDelete, setPendingDelete] = useState<BloodTest | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const sorted = sortByDate(results).reverse();

  if (sorted.length === 0) {
    return <p>No results recorded yet.</p>;
  }

  return (
    <>
      <p role="status" aria-live="polite" className="min-h-[1.5rem]">
        {status}
      </p>
      <ul className="space-y-3">
        {sorted.map((r) => {
          const present = ANALYTE_KEYS.filter((k) => r.measurements[k]);
          return (
            <li key={r.id} className="panel">
              <h3 className="font-semibold">
                {formatDate(r.date)}
                {r.labLabel ? <span className="font-normal text-slate-700"> · {r.labLabel}</span> : null}
              </h3>
              <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
                {present.map((k) => {
                  const m = r.measurements[k]!;
                  return (
                    <div key={k} className="contents">
                      <dt className="text-slate-700">{ANALYTES[k].shortLabel}</dt>
                      <dd className="tabular-nums">
                        {formatNumber(m.value)} {m.unit}
                        {m.labRangeLow !== undefined || m.labRangeHigh !== undefined ? (
                          <span className="text-sm text-slate-700">
                            {' '}
                            (lab range {m.labRangeLow !== undefined ? formatNumber(m.labRangeLow) : '–'}–
                            {m.labRangeHigh !== undefined ? formatNumber(m.labRangeHigh) : '–'})
                          </span>
                        ) : null}
                      </dd>
                    </div>
                  );
                })}
              </dl>
              {r.note && <p className="mt-2 whitespace-pre-wrap break-words text-slate-800">Note: {r.note}</p>}
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className="btn-secondary" onClick={() => onEdit(r.id)}>
                  Edit<span className="sr-only"> result from {formatDate(r.date)}</span>
                </button>
                <button type="button" className="btn-danger" onClick={() => setPendingDelete(r)}>
                  Delete<span className="sr-only"> result from {formatDate(r.date)}</span>
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete this result?"
        confirmLabel="Delete result"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) {
            const res = onDelete(pendingDelete.id);
            setStatus(res.ok ? `Result from ${formatDate(pendingDelete.date)} deleted.` : null);
          }
          setPendingDelete(null);
        }}
      >
        {pendingDelete ? `The result from ${formatDate(pendingDelete.date)} will be permanently removed from this browser.` : null}
      </ConfirmDialog>
    </>
  );
}
