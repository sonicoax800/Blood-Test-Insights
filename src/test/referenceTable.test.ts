import { describe, expect, it } from 'vitest';
import * as ref from '../clinical/referenceTable';
import { SOURCES } from '../clinical/sources';

describe('static reference table', () => {
  it('is data only: exports no functions that could apply thresholds to results', () => {
    for (const [name, value] of Object.entries(ref)) {
      expect(typeof value, name).not.toBe('function');
    }
  });

  it('every row cites at least one known source', () => {
    const known = new Set(SOURCES.map((s) => s.id));
    for (const g of ref.REFERENCE_TABLE) {
      for (const r of g.rows) {
        expect(r.sourceIds.length, r.id).toBeGreaterThan(0);
        for (const id of r.sourceIds) expect(known.has(id), `${r.id} → ${id}`).toBe(true);
      }
    }
  });

  it('lists UK, WHO and ASH ferritin figures separately (not averaged)', () => {
    const ferritin = ref.REFERENCE_TABLE.find((g) => g.analyte === 'ferritin')!;
    const ids = ferritin.rows.map((r) => r.id);
    expect(ids).toEqual(expect.arrayContaining(['ferritin-bsg-15', 'ferritin-bsg-30', 'ferritin-bsg-45', 'ferritin-who-15', 'ferritin-who-70', 'ferritin-who-high', 'ferritin-ash-30']));
    expect(ferritin.rows.find((r) => r.id === 'ferritin-who-high')!.meaning).toMatch(/does not diagnose iron overload/);
  });

  it('never attributes a numeric threshold to the HSE', () => {
    for (const g of ref.REFERENCE_TABLE) for (const r of g.rows) expect(r.sourceIds).not.toContain('hse-ida');
  });

  it('is not marked as clinically reviewed', () => {
    expect(ref.REFERENCE_META.lastClinicallyReviewed).toBeNull();
  });
});
