/**
 * Test fixtures. Kept free of runtime schema imports so pure-logic tests
 * stay fast; types are checked against the Zod-inferred types.
 */
import type { AppState, BloodTest, Measurement, Profile } from '../schemas';

export const ID1 = '11111111-1111-4111-8111-111111111111';
export const ID2 = '22222222-2222-4222-8222-222222222222';
export const ID3 = '33333333-3333-4333-8333-333333333333';
export const ID4 = '44444444-4444-4444-8444-444444444444';

const UNITS = {
  ferritin: 'µg/L',
  haemoglobin: 'g/L',
  tsat: '%',
  crp: 'mg/L',
  serumIron: 'µmol/L',
  transferrin: 'g/L',
  tibc: 'µmol/L',
  mcv: 'fL',
  mch: 'pg',
  b12: 'ng/L',
  folate: 'µg/L',
} as const;

export function m(key: keyof typeof UNITS, value: number, extra: Partial<Measurement> = {}): Measurement {
  return { value, unit: UNITS[key], ...extra };
}

export const baseProfile: Profile = {
  age: null,
  sexFromLabReference: 'unspecified',
  menopauseStatus: 'unspecified',
  pregnancyStatus: 'unspecified',
  diet: 'unspecified',
  bloodDonor: 'unspecified',
  inflammationFlag: 'unspecified',
};

/** The key user example: post-menopausal woman in her early 50s. */
export const postMenopausalWoman: Profile = {
  ...baseProfile,
  age: 52,
  sexFromLabReference: 'female',
  menopauseStatus: 'post',
  pregnancyStatus: 'no',
  inflammationFlag: 'no',
};

export const preMenopausalWoman: Profile = {
  ...baseProfile,
  age: 34,
  sexFromLabReference: 'female',
  menopauseStatus: 'pre',
  pregnancyStatus: 'no',
  inflammationFlag: 'no',
};

export const adultMan: Profile = {
  ...baseProfile,
  age: 45,
  sexFromLabReference: 'male',
  menopauseStatus: 'na',
  pregnancyStatus: 'no',
  inflammationFlag: 'no',
};

export function bt(id: string, date: string, measurements: BloodTest['measurements'], extra: Partial<BloodTest> = {}): BloodTest {
  return { id, date, measurements, ...extra };
}

export function stateWith(results: BloodTest[], profile: Profile = postMenopausalWoman): AppState {
  return {
    schemaVersion: 1,
    profile,
    results,
    settings: { unitDisplay: 'canonical', acknowledgedNotice: false },
    preservedExtensions: {},
  };
}

export function validEnvelope(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    app: 'blood-test-insights',
    schemaVersion: 1,
    exportedAt: '2026-12-01T10:00:00.000Z',
    profile: postMenopausalWoman,
    results: [
      bt(ID1, '2026-03-01', { ferritin: m('ferritin', 25), haemoglobin: m('haemoglobin', 125) }),
      bt(ID2, '2026-09-01', { ferritin: m('ferritin', 31) }),
    ],
    settings: { unitDisplay: 'canonical', acknowledgedNotice: true },
    extensions: {},
    ...overrides,
  };
}
