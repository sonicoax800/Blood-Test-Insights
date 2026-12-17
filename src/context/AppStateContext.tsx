import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { createDefaultState, type AppState, type BloodTest, type Profile, type Settings } from '../schemas';
import { clearAppData, loadState, saveState, type LoadResult, type SaveResult } from '../services/persistence';
import { getBrowserStorage, type StorageLike } from '../services/storage';

/**
 * State contract
 * --------------
 * Every mutation builds the complete next AppState, writes it to storage in
 * ONE operation, and only then updates React state. If the write fails:
 *   - React state (what the app shows as saved) is left unchanged;
 *   - the error is exposed via `saveError` (shown persistently, not a toast);
 *   - the attempted state is kept in `unsavedState` so the user can retry
 *     or export it.
 *
 * `replaceState(next)` is the single entry point for whole-state
 * replacement (used by import after the user confirms). It follows the same
 * contract and never reloads the page.
 */
export interface AppStateApi {
  state: AppState;
  hydration: LoadResult['status'];
  corrupt: { raw: string; reason: string } | null;
  storageAvailable: boolean;
  saveError: string | null;
  unsavedState: AppState | null;
  saveProfile: (profile: Profile) => SaveResult;
  upsertResult: (result: BloodTest) => SaveResult;
  deleteResult: (id: string) => SaveResult;
  updateSettings: (patch: Partial<Settings>) => SaveResult;
  replaceState: (next: AppState) => SaveResult;
  retrySave: () => SaveResult | null;
  deleteAllData: () => SaveResult;
  resetCorruptData: () => SaveResult;
}

const AppStateContext = createContext<AppStateApi | null>(null);

interface ProviderProps {
  children: ReactNode;
  /** Injected in tests; defaults to window.localStorage. `null` = unavailable. */
  storage?: StorageLike | null;
}

export function AppStateProvider({ children, storage: injected }: ProviderProps) {
  const [storage] = useState<StorageLike | null>(() => (injected !== undefined ? injected : getBrowserStorage()));
  const [initial] = useState<LoadResult>(() => loadState(storage));

  const [state, setState] = useState<AppState>(() => (initial.status === 'ok' ? initial.state : createDefaultState()));
  const [hydration, setHydration] = useState<LoadResult['status']>(initial.status);
  const [corrupt, setCorrupt] = useState<{ raw: string; reason: string } | null>(
    initial.status === 'corrupt' ? { raw: initial.raw, reason: initial.reason } : null,
  );
  const [saveError, setSaveError] = useState<string | null>(null);
  const [unsavedState, setUnsavedState] = useState<AppState | null>(null);

  const commit = useCallback(
    (next: AppState): SaveResult => {
      if (corrupt) {
        // Never overwrite corrupt stored data without an explicit reset.
        const msg = 'Stored data could not be read. Export or reset it in the recovery panel before saving new changes.';
        setSaveError(msg);
        setUnsavedState(next);
        return { ok: false, kind: 'invalid', message: msg };
      }
      const res = saveState(storage, next);
      if (res.ok) {
        setState(next);
        setSaveError(null);
        setUnsavedState(null);
        if (hydration === 'empty') setHydration('ok');
      } else {
        setSaveError(res.message);
        setUnsavedState(next);
      }
      return res;
    },
    [storage, corrupt, hydration],
  );

  const base = useCallback(() => unsavedState ?? state, [unsavedState, state]);

  const api = useMemo<AppStateApi>(
    () => ({
      state,
      hydration,
      corrupt,
      storageAvailable: storage !== null,
      saveError,
      unsavedState,
      saveProfile: (profile) => commit({ ...base(), profile }),
      upsertResult: (result) => {
        const current = base();
        const exists = current.results.some((r) => r.id === result.id);
        const results = exists ? current.results.map((r) => (r.id === result.id ? result : r)) : [...current.results, result];
        return commit({ ...current, results });
      },
      deleteResult: (id) => {
        const current = base();
        return commit({ ...current, results: current.results.filter((r) => r.id !== id) });
      },
      updateSettings: (patch) => {
        const current = base();
        return commit({ ...current, settings: { ...current.settings, ...patch } });
      },
      replaceState: (next) => commit(next),
      retrySave: () => (unsavedState ? commit(unsavedState) : null),
      deleteAllData: () => {
        const res = clearAppData(storage);
        if (res.ok) {
          setState(createDefaultState());
          setUnsavedState(null);
          setSaveError(null);
          setCorrupt(null);
          setHydration('empty');
        } else {
          setSaveError(res.message);
        }
        return res;
      },
      resetCorruptData: () => {
        const res = clearAppData(storage);
        if (res.ok) {
          setCorrupt(null);
          setState(createDefaultState());
          setHydration('empty');
          setSaveError(null);
        }
        return res;
      },
    }),
    [state, hydration, corrupt, storage, saveError, unsavedState, commit, base],
  );

  return <AppStateContext.Provider value={api}>{children}</AppStateContext.Provider>;
}

export function useAppState(): AppStateApi {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used inside AppStateProvider');
  return ctx;
}
