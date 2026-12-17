import { useAppState } from '../context/AppStateContext';
import { downloadJson } from '../services/download';

/** Persistent (not auto-dismissing) save-failure banner with recovery actions. */
export function SaveErrorBanner() {
  const { saveError, unsavedState, retrySave, corrupt } = useAppState();
  if (!saveError) return null;
  return (
    <div role="alert" className="panel mb-4 border-2 border-amber-600 bg-amber-50">
      <h2 className="text-lg font-semibold">Not saved</h2>
      <p className="mt-1">{saveError}</p>
      {unsavedState && (
        <>
          <p className="mt-1">Your latest changes are kept in this tab until you close it. You can try again or download them.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {!corrupt && (
              <button type="button" className="btn-primary" onClick={() => retrySave()}>
                Try saving again
              </button>
            )}
            <button type="button" className="btn-secondary" onClick={() => downloadJson(unsavedState)}>
              Download unsaved changes (JSON)
            </button>
          </div>
        </>
      )}
    </div>
  );
}
