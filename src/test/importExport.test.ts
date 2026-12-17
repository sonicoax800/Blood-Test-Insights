import { describe, expect, it } from 'vitest';
import { buildExportPackage } from '../services/exportData';
import { prepareImport } from '../services/importData';
import { loadState, saveState } from '../services/persistence';
import { MemoryStorage } from './memoryStorage';
import { ID1, ID2, ID3, bt, m, stateWith, validEnvelope } from './fixtures';
import type { AppState } from '../schemas';

const NOW = new Date('2026-12-15T12:00:00.000Z');

describe('export', () => {
  it('builds a complete v1 envelope', () => {
    const pkg = buildExportPackage(stateWith([bt(ID1, '2026-03-01', { ferritin: m('ferritin', 25) })]), NOW);
    expect(pkg.app).toBe('blood-test-insights');
    expect(pkg.schemaVersion).toBe(1);
    expect(pkg.exportedAt).toBe('2026-12-15T12:00:00.000Z');
    expect(pkg.results).toHaveLength(1);
    expect(pkg.extensions).toEqual({});
  });

  it('exported JSON is importable', () => {
    const state = stateWith([bt(ID1, '2026-03-01', { ferritin: m('ferritin', 25) })]);
    const out = prepareImport(JSON.stringify(buildExportPackage(state, NOW)));
    expect(out.ok).toBe(true);
    if (out.ok) expect(out.state).toEqual(state);
  });
});

describe('import validation', () => {
  it('imports a valid v1 file with a correct preview', () => {
    const out = prepareImport(JSON.stringify(validEnvelope()));
    expect(out.ok).toBe(true);
    if (!out.ok) return;
    expect(out.preview).toMatchObject({ resultCount: 2, firstDate: '2026-03-01', lastDate: '2026-09-01', sourceSchemaVersion: 1 });
  });

  it.each([
    ['missing version', () => { const e = validEnvelope(); delete e.schemaVersion; return e; }, /no schema version/],
    ['future version', () => validEnvelope({ schemaVersion: 2 }), /newer version/],
    ['far-future version', () => validEnvelope({ schemaVersion: 99 }), /newer version/],
    ['non-integer version', () => validEnvelope({ schemaVersion: 1.5 }), /invalid schema version/],
    ['string version', () => validEnvelope({ schemaVersion: '1' }), /invalid schema version/],
    ['zero version', () => validEnvelope({ schemaVersion: 0 }), /invalid schema version/],
    ['wrong app id', () => validEnvelope({ app: 'something-else' }), /not a Blood Test Insights backup/],
    ['invalid result', () => validEnvelope({ results: [{ id: ID1, date: '2026-02-30', measurements: { ferritin: m('ferritin', 1) } }] }), /did not pass validation/],
  ])('rejects %s', (_label, make, message) => {
    const out = prepareImport(JSON.stringify(make()));
    expect(out.ok).toBe(false);
    if (!out.ok) expect(out.error).toMatch(message);
  });

  it('rejects invalid JSON, arrays and prototype-pollution payloads', () => {
    expect(prepareImport('{not json').ok).toBe(false);
    expect(prepareImport('[]').ok).toBe(false);
    const polluted = JSON.stringify(validEnvelope()).replace('"extensions":{}', '"extensions":{"__proto__":{"isAdmin":true}}');
    const out = prepareImport(polluted);
    expect(out.ok).toBe(false);
    expect(({} as Record<string, unknown>).isAdmin).toBeUndefined();
  });

  it('rejects oversized files before parsing', () => {
    const out = prepareImport('{}', 6 * 1024 * 1024);
    expect(out.ok).toBe(false);
  });

  it('a rejected import leaves stored state untouched', () => {
    const storage = new MemoryStorage();
    const existing = stateWith([bt(ID3, '2025-01-01', { ferritin: m('ferritin', 40) })]);
    expect(saveState(storage, existing).ok).toBe(true);
    const before = storage.getItem('blood-test-insights.state');
    expect(prepareImport(JSON.stringify(validEnvelope({ schemaVersion: 2 }))).ok).toBe(false);
    expect(storage.getItem('blood-test-insights.state')).toBe(before);
    const loaded = loadState(storage);
    expect(loaded.status === 'ok' && loaded.state).toEqual(existing);
  });
});

describe('unknown extension preservation: import → validate → persist → hydrate → export → reimport', () => {
  const withExtensions = () =>
    validEnvelope({
      futureRootField: { level1: { level2: { level3: ['a', { b: 1 }] } } },
      extensions: { pluginA: { settings: { theme: 'x', nested: { deeper: { deepest: 42 } } } } },
      profile: { ...(validEnvelope().profile as object), profileExt: { units: { pref: 'SI' } } },
      settings: { unitDisplay: 'canonical', acknowledgedNotice: true, settingsExt: true },
      results: [
        bt(ID1, '2026-03-01', { ferritin: m('ferritin', 25, { measurementExt: { src: 'lab' } } as never) }, { resultExt: { tags: ['x'] } } as never),
        bt(ID2, '2026-06-01', { haemoglobin: m('haemoglobin', 126) }, { resultExt: { tags: ['y'], meta: { z: { w: 1 } } } } as never),
      ],
    });

  it('preserves every compatible unknown field through the real pipeline', () => {
    // 1. Import (parse, structural check, version check, validate, migrate, validate).
    const first = prepareImport(JSON.stringify(withExtensions()));
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    expect(first.preview.preservedExtensionCount).toBe(1);

    // 2. Persist via the real save path.
    const storage = new MemoryStorage();
    expect(saveState(storage, first.state).ok).toBe(true);

    // 3. Hydrate via the real load path (fresh parse from storage).
    const hydrated = loadState(storage);
    expect(hydrated.status).toBe('ok');
    if (hydrated.status !== 'ok') return;
    const s = hydrated.state as AppState & Record<string, unknown>;
    expect(s.futureRootField).toEqual({ level1: { level2: { level3: ['a', { b: 1 }] } } });
    expect(s.preservedExtensions).toEqual({ pluginA: { settings: { theme: 'x', nested: { deeper: { deepest: 42 } } } } });
    expect((s.profile as Record<string, unknown>).profileExt).toEqual({ units: { pref: 'SI' } });
    expect((s.settings as Record<string, unknown>).settingsExt).toBe(true);
    expect((s.results[0] as Record<string, unknown>).resultExt).toEqual({ tags: ['x'] });
    expect((s.results[1] as Record<string, unknown>).resultExt).toEqual({ tags: ['y'], meta: { z: { w: 1 } } });
    expect((s.results[0]!.measurements.ferritin as Record<string, unknown>).measurementExt).toEqual({ src: 'lab' });

    // 4. Export via the real envelope builder.
    const exported = buildExportPackage(hydrated.state, NOW) as Record<string, unknown>;
    expect(exported.futureRootField).toEqual({ level1: { level2: { level3: ['a', { b: 1 }] } } });
    expect(exported.extensions).toEqual({ pluginA: { settings: { theme: 'x', nested: { deeper: { deepest: 42 } } } } });
    expect(exported.preservedExtensions).toBeUndefined();

    // 5. Reimport the exported file and compare with the first import.
    const second = prepareImport(JSON.stringify(exported));
    expect(second.ok).toBe(true);
    if (second.ok) expect(second.state).toEqual(first.state);
  });

  it('unknown root fields can never override known envelope fields on export', () => {
    const state = { ...stateWith([]), app: 'evil', exportedAt: 'bad' } as unknown as AppState;
    const pkg = buildExportPackage(state, NOW);
    expect(pkg.app).toBe('blood-test-insights');
    expect(pkg.exportedAt).toBe(NOW.toISOString());
  });
});
