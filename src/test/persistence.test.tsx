import { describe, expect, it, vi } from 'vitest';
import { act, renderHook, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { AppStateProvider, useAppState } from '../context/AppStateContext';
import { loadState, saveState } from '../services/persistence';
import { removeAppKeys, STATE_KEY } from '../services/storage';
import { MemoryStorage, quotaError, securityError } from './memoryStorage';
import { ID1, ID2, bt, m, stateWith } from './fixtures';
import { renderApp, seed } from './renderApp';

function wrapperFor(storage: MemoryStorage | null) {
  return ({ children }: { children: ReactNode }) => <AppStateProvider storage={storage}>{children}</AppStateProvider>;
}

describe('storage service', () => {
  it('get/set/remove round trip and only app keys are removed', () => {
    const s = new MemoryStorage();
    s.setItem('other-site-key', 'keep');
    s.setItem('blood-test-insights.state', '{}');
    s.setItem('blood-test-insights.extra', 'x');
    expect(removeAppKeys(s).sort()).toEqual(['blood-test-insights.extra', 'blood-test-insights.state']);
    expect(s.getItem('other-site-key')).toBe('keep');
    expect(s.length).toBe(1);
  });

  it('save reports quota errors without throwing', () => {
    const s = new MemoryStorage();
    vi.spyOn(s, 'setItem').mockImplementation(() => {
      throw quotaError();
    });
    const res = saveState(s, stateWith([]));
    expect(res).toMatchObject({ ok: false, kind: 'quota' });
  });

  it('save reports denied storage', () => {
    const s = new MemoryStorage();
    vi.spyOn(s, 'setItem').mockImplementation(() => {
      throw securityError();
    });
    expect(saveState(s, stateWith([]))).toMatchObject({ ok: false, kind: 'denied' });
  });

  it('load handles denied getItem as unavailable', () => {
    const s = new MemoryStorage();
    vi.spyOn(s, 'getItem').mockImplementation(() => {
      throw securityError();
    });
    expect(loadState(s).status).toBe('unavailable');
  });

  it('save refuses invalid state', () => {
    const s = new MemoryStorage();
    const bad = { ...stateWith([]), results: [{ id: 'x' }] } as never;
    expect(saveState(s, bad)).toMatchObject({ ok: false, kind: 'invalid' });
    expect(s.getItem(STATE_KEY)).toBeNull();
  });

  it.each([
    ['not JSON', '{oops'],
    ['wrong shape', '[1,2,3]'],
    ['invalid record', JSON.stringify({ ...stateWith([]), results: [{ id: ID1, date: 'bad', measurements: {} }] })],
    ['newer version', JSON.stringify({ ...stateWith([]), schemaVersion: 5 })],
    ['pollution', '{"schemaVersion":1,"__proto__":{"x":1}}'],
  ])('corrupt legacy state (%s) is reported, not overwritten', (_label, raw) => {
    const s = new MemoryStorage();
    s.setItem(STATE_KEY, raw);
    const r = loadState(s);
    expect(r.status).toBe('corrupt');
    if (r.status === 'corrupt') expect(r.raw).toBe(raw);
    expect(s.getItem(STATE_KEY)).toBe(raw);
  });
});

describe('context: React state updates only after successful persistent write', () => {
  it('success updates state and storage', () => {
    const storage = new MemoryStorage();
    const { result } = renderHook(() => useAppState(), { wrapper: wrapperFor(storage) });
    let res!: ReturnType<typeof result.current.upsertResult>;
    act(() => {
      res = result.current.upsertResult(bt(ID1, '2026-03-01', { ferritin: m('ferritin', 25) }));
    });
    expect(res.ok).toBe(true);
    expect(result.current.state.results).toHaveLength(1);
    expect(result.current.saveError).toBeNull();
    expect(JSON.parse(storage.getItem(STATE_KEY)!).results).toHaveLength(1);
  });

  it('failure does not update displayed state, shows error and retains work for retry', () => {
    const storage = new MemoryStorage();
    const spy = vi.spyOn(storage, 'setItem').mockImplementation(() => {
      throw quotaError();
    });
    const { result } = renderHook(() => useAppState(), { wrapper: wrapperFor(storage) });
    act(() => {
      const r = result.current.upsertResult(bt(ID1, '2026-03-01', { ferritin: m('ferritin', 25) }));
      expect(r.ok).toBe(false);
    });
    expect(result.current.state.results).toHaveLength(0);
    expect(result.current.saveError).toMatch(/full/);
    expect(result.current.unsavedState?.results).toHaveLength(1);

    // Storage recovers; retry commits the retained work.
    spy.mockRestore();
    act(() => {
      expect(result.current.retrySave()?.ok).toBe(true);
    });
    expect(result.current.state.results).toHaveLength(1);
    expect(result.current.saveError).toBeNull();
    expect(result.current.unsavedState).toBeNull();
  });

  it('unavailable storage never claims success', () => {
    const { result } = renderHook(() => useAppState(), { wrapper: wrapperFor(null) });
    act(() => {
      expect(result.current.updateSettings({ acknowledgedNotice: true }).ok).toBe(false);
    });
    expect(result.current.saveError).toMatch(/not available/);
  });

  it('replaceState follows the same contract (no reload)', () => {
    const storage = new MemoryStorage();
    const { result } = renderHook(() => useAppState(), { wrapper: wrapperFor(storage) });
    const next = stateWith([bt(ID2, '2026-04-01', { haemoglobin: m('haemoglobin', 130) })]);
    act(() => {
      expect(result.current.replaceState(next).ok).toBe(true);
    });
    expect(result.current.state).toEqual(next);
  });

  it('corrupt stored data blocks saving until an explicit reset', () => {
    const storage = new MemoryStorage();
    storage.setItem(STATE_KEY, '{broken');
    const { result } = renderHook(() => useAppState(), { wrapper: wrapperFor(storage) });
    expect(result.current.hydration).toBe('corrupt');
    act(() => {
      expect(result.current.updateSettings({ acknowledgedNotice: true }).ok).toBe(false);
    });
    expect(storage.getItem(STATE_KEY)).toBe('{broken');
    act(() => {
      result.current.resetCorruptData();
    });
    expect(storage.getItem(STATE_KEY)).toBeNull();
    act(() => {
      expect(result.current.updateSettings({ acknowledgedNotice: true }).ok).toBe(true);
    });
  });
});

describe('UI save failure and corrupt recovery', () => {
  it('shows a persistent "Not saved" alert when storage is full', async () => {
    const storage = new MemoryStorage();
    vi.spyOn(storage, 'setItem').mockImplementation(() => {
      throw quotaError();
    });
    const { user } = renderApp({ route: '/results', storage });
    await user.type(screen.getByLabelText('Ferritin result (µg/L)'), '25');
    await user.click(screen.getByRole('button', { name: 'Save result' }));
    expect(await screen.findByRole('heading', { name: 'Not saved' })).toBeInTheDocument();
    expect(screen.queryByText('Result saved.')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Try saving again' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Download unsaved changes/ })).toBeInTheDocument();
    // The typed value is still in the form for another attempt.
    expect(screen.getByLabelText('Ferritin result (µg/L)')).toHaveValue('25');
  });

  it('offers raw export and reset for corrupt stored data', () => {
    const storage = new MemoryStorage();
    storage.setItem(STATE_KEY, '{broken');
    renderApp({ storage });
    expect(screen.getByRole('heading', { name: /could not be read/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Download raw stored data' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Reset app data/ })).toBeInTheDocument();
  });

  it('hydrates saved data on load', () => {
    const storage = new MemoryStorage();
    seed(storage, stateWith([bt(ID1, '2026-03-01', { ferritin: m('ferritin', 25), haemoglobin: m('haemoglobin', 125) })]));
    renderApp({ storage });
    expect(screen.getByRole('heading', { name: 'Latest recorded values' })).toBeInTheDocument();
  });
});
