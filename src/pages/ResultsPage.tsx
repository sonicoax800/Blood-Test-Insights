import { useState } from 'react';
import { useAppState } from '../context/AppStateContext';
import { ResultForm } from '../components/ResultForm';
import { ResultsList } from '../components/ResultsList';

export function ResultsPage() {
  const { state, upsertResult, deleteResult } = useAppState();
  const [editingId, setEditingId] = useState<string | null>(null);
  const editing = editingId ? state.results.find((r) => r.id === editingId) : undefined;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Results</h1>
      <section aria-labelledby="entry-heading" className="panel">
        <h2 id="entry-heading" className="text-xl font-semibold">
          {editing ? 'Edit result' : 'Add a result'}
        </h2>
        <p className="mt-1 text-sm text-slate-700">
          Copy figures exactly as printed on your lab report, including the unit and, if shown, the reference range.
        </p>
        <div className="mt-3">
          <ResultForm
            key={editing?.id ?? 'new'}
            existing={editing}
            onSave={(test) => {
              const res = upsertResult(test);
              if (res.ok && editing) setEditingId(null);
              return res.ok ? { ok: true } : { ok: false, message: res.message };
            }}
            onCancel={editing ? () => setEditingId(null) : undefined}
          />
        </div>
      </section>
      <section aria-labelledby="history-heading">
        <h2 id="history-heading" className="text-xl font-semibold">
          History
        </h2>
        <ResultsList
          results={state.results}
          onEdit={(id) => {
            setEditingId(id);
            document.getElementById('entry-heading')?.scrollIntoView?.({ block: 'start' });
          }}
          onDelete={(id) => {
            const res = deleteResult(id);
            if (res.ok && editingId === id) setEditingId(null);
            return res;
          }}
        />
      </section>
    </div>
  );
}
