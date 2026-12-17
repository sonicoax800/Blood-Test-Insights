import { describe, expect, it } from 'vitest';
import {
  AppStateSchema,
  BloodTestSchema,
  MAX_RESULTS,
  ProfileSchema,
  isValidIsoDate,
  toCanonical,
} from '../schemas';
import { ID1, ID2, baseProfile, bt, m, postMenopausalWoman, stateWith } from './fixtures';

describe('Profile schema', () => {
  it('accepts a complete and a minimal profile', () => {
    expect(ProfileSchema.safeParse(postMenopausalWoman).success).toBe(true);
    expect(ProfileSchema.safeParse(baseProfile).success).toBe(true);
  });
  it.each([17, 121, 52.5, Number.NaN])('rejects age %s', (age) => {
    expect(ProfileSchema.safeParse({ ...baseProfile, age }).success).toBe(false);
  });
  it('rejects unknown enum values', () => {
    expect(ProfileSchema.safeParse({ ...baseProfile, sexFromLabReference: 'other' }).success).toBe(false);
    expect(ProfileSchema.safeParse({ ...baseProfile, menopauseStatus: 'post-ish' }).success).toBe(false);
  });
  it('preserves unknown extension fields (passthrough)', () => {
    const r = ProfileSchema.parse({ ...baseProfile, futureField: { a: 1 } });
    expect((r as Record<string, unknown>).futureField).toEqual({ a: 1 });
  });
});

describe('BloodTest schema', () => {
  it('accepts partial results (single analyte)', () => {
    expect(BloodTestSchema.safeParse(bt(ID1, '2026-03-01', { ferritin: m('ferritin', 25) })).success).toBe(true);
  });
  it('accepts a complete result set', () => {
    const all = bt(ID1, '2026-03-01', {
      ferritin: m('ferritin', 25),
      haemoglobin: m('haemoglobin', 125),
      tsat: m('tsat', 22),
      serumIron: m('serumIron', 14),
      transferrin: m('transferrin', 2.8),
      tibc: m('tibc', 60),
      mcv: m('mcv', 88),
      mch: m('mch', 29),
      crp: m('crp', 2),
      b12: m('b12', 400),
      folate: m('folate', 8),
    });
    expect(BloodTestSchema.safeParse(all).success).toBe(true);
  });
  it('requires at least one measurement', () => {
    expect(BloodTestSchema.safeParse(bt(ID1, '2026-03-01', {})).success).toBe(false);
  });
  it.each(['2026-02-30', '2026-13-01', '26-01-01', '2026-1-1', 'yesterday', '1899-12-31'])('rejects invalid date %s', (date) => {
    expect(isValidIsoDate(date)).toBe(false);
    expect(BloodTestSchema.safeParse(bt(ID1, date, { ferritin: m('ferritin', 25) })).success).toBe(false);
  });
  it('accepts leap day', () => {
    expect(isValidIsoDate('2024-02-29')).toBe(true);
  });
  it('rejects future dates unless explicitly confirmed', () => {
    const future = bt(ID1, '2199-01-01', { ferritin: m('ferritin', 25) });
    expect(BloodTestSchema.safeParse(future).success).toBe(false);
    expect(BloodTestSchema.safeParse({ ...future, futureDateConfirmed: true }).success).toBe(true);
  });
  it('rejects wrong canonical units', () => {
    expect(BloodTestSchema.safeParse(bt(ID1, '2026-03-01', { haemoglobin: { value: 12.5, unit: 'g/dL' } })).success).toBe(false);
  });
  it.each([
    ['NaN', { ferritin: { value: Number.NaN, unit: 'µg/L' } }],
    ['Infinity', { ferritin: { value: Number.POSITIVE_INFINITY, unit: 'µg/L' } }],
    ['negative ferritin', { ferritin: { value: -1, unit: 'µg/L' } }],
    ['TSAT over 100%', { tsat: { value: 101, unit: '%' } }],
    ['impossible Hb', { haemoglobin: { value: 900, unit: 'g/L' } }],
    ['string value', { ferritin: { value: '25', unit: 'µg/L' } }],
    ['lab low > high', { ferritin: { value: 25, unit: 'µg/L', labRangeLow: 200, labRangeHigh: 10 } }],
    ['unknown analyte key', { vitaminD: { value: 50, unit: 'nmol/L' } }],
  ])('rejects %s', (_label, measurements) => {
    expect(BloodTestSchema.safeParse({ id: ID1, date: '2026-03-01', measurements }).success).toBe(false);
  });
  it('rejects bad UUID and oversized text', () => {
    expect(BloodTestSchema.safeParse(bt('not-a-uuid', '2026-03-01', { ferritin: m('ferritin', 25) })).success).toBe(false);
    expect(BloodTestSchema.safeParse(bt(ID1, '2026-03-01', { ferritin: m('ferritin', 25) }, { note: 'x'.repeat(1001) })).success).toBe(false);
    expect(BloodTestSchema.safeParse(bt(ID1, '2026-03-01', { ferritin: m('ferritin', 25) }, { labLabel: 'x'.repeat(121) })).success).toBe(false);
  });
});

describe('AppState schema', () => {
  it('rejects duplicate UUIDs', () => {
    const s = stateWith([bt(ID1, '2026-01-01', { ferritin: m('ferritin', 20) }), bt(ID1, '2026-02-01', { ferritin: m('ferritin', 21) })]);
    expect(AppStateSchema.safeParse(s).success).toBe(false);
  });
  it('rejects more than the maximum number of results', () => {
    const many = Array.from({ length: MAX_RESULTS + 1 }, (_, i) =>
      bt(`00000000-0000-4000-8000-${String(i).padStart(12, '0')}`, '2026-01-01', { ferritin: m('ferritin', 20) }),
    );
    expect(AppStateSchema.safeParse(stateWith(many)).success).toBe(false);
  });
  it('rejects schema version other than 1', () => {
    expect(AppStateSchema.safeParse({ ...stateWith([]), schemaVersion: 2 }).success).toBe(false);
  });
  it('accepts a valid state', () => {
    expect(AppStateSchema.safeParse(stateWith([bt(ID2, '2026-01-01', { ferritin: m('ferritin', 20) })])).success).toBe(true);
  });
});

describe('unit conversion', () => {
  it('ng/mL equals µg/L for ferritin; g/dL ×10 for Hb', () => {
    expect(toCanonical('ferritin', 25, 'ng/mL')).toBe(25);
    expect(toCanonical('haemoglobin', 12.5, 'g/dL')).toBe(125);
  });
  it('rejects unsupported units', () => {
    expect(() => toCanonical('ferritin', 25, 'mmol/L')).toThrow();
  });
});
