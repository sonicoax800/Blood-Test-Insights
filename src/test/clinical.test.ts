import { describe, expect, it } from 'vitest';
import {
  ferritinBand,
  interpretFerritin,
  interpretHaemoglobin,
  interpretMeasurements,
  interpretTsat,
  isKnownNotPregnant,
} from '../clinical/interpret';
import { FERRITIN_BANDS, HB_RULES, NOTICES, TSAT_RULES } from '../clinical/rules';
import { SOURCES } from '../clinical/sources';
import { adultMan, baseProfile, m, postMenopausalWoman, preMenopausalWoman } from './fixtures';

const ids = (xs: { ruleId: string }[]) => xs.map((x) => x.ruleId);

describe('ferritin band boundaries', () => {
  it.each([
    [14.99, 'below15'],
    [15, 'from15to30'],
    [25, 'from15to30'],
    [29.99, 'from15to30'],
    [30, 'from30to45'],
    [45, 'from30to45'],
    [45.01, 'above45'],
    [150, 'above45'],
    [200, 'above45'],
  ] as const)('%s µg/L → %s', (value, band) => {
    expect(ferritinBand(value)).toBe(band);
    const r = interpretFerritin(m('ferritin', value), postMenopausalWoman, {});
    expect(r.gate).toBeNull();
    expect(ids(r.findings)[0]).toBe(FERRITIN_BANDS[band].id);
  });

  it('never calls a result "normal" and keeps the 15–30 comparison text', () => {
    const r = interpretFerritin(m('ferritin', 25), postMenopausalWoman, {});
    expect(r.findings[0]!.message).toContain('Below 30');
    expect(r.findings[0]!.message).toContain('WHO');
    expect(r.findings[0]!.message).toContain('ASH');
    for (const f of r.findings) expect(f.message.toLowerCase()).not.toMatch(/\byou are (healthy|normal)\b/);
  });
});

describe('high ferritin thresholds depend on known population', () => {
  it('menstruating women: 150 is not above, 150.01 is above', () => {
    expect(ids(interpretFerritin(m('ferritin', 150), preMenopausalWoman, {}).findings)).not.toContain('ferritin-high-who');
    expect(ids(interpretFerritin(m('ferritin', 150.01), preMenopausalWoman, {}).findings)).toContain('ferritin-high-who');
  });
  it('non-menstruating women and men: 200 is not above, 200.01 is above', () => {
    for (const p of [postMenopausalWoman, adultMan]) {
      expect(ids(interpretFerritin(m('ferritin', 200), p, {}).findings)).not.toContain('ferritin-high-who');
      expect(ids(interpretFerritin(m('ferritin', 160), p, {}).findings)).not.toContain('ferritin-high-who');
      expect(ids(interpretFerritin(m('ferritin', 200.01), p, {}).findings)).toContain('ferritin-high-who');
    }
  });
  it('unknown population: no high threshold, explains why', () => {
    const peri = { ...preMenopausalWoman, menopauseStatus: 'peri' as const };
    const r = interpretFerritin(m('ferritin', 300), peri, {});
    expect(ids(r.findings)).not.toContain('ferritin-high-who');
    expect(ids(r.findings)).toContain(NOTICES.highFerritinPopulationUnknown.id);
  });
});

describe('ferritin gates', () => {
  it('pregnancy disables automatic categorisation', () => {
    const r = interpretFerritin(m('ferritin', 10), { ...preMenopausalWoman, pregnancyStatus: 'yes' }, {});
    expect(r.gate?.reason).toBe('pregnancy');
    expect(r.findings).toHaveLength(0);
  });
  it('pregnancy "yes" wins even if post-menopause is also set', () => {
    const r = interpretFerritin(m('ferritin', 10), { ...postMenopausalWoman, pregnancyStatus: 'yes' }, {});
    expect(r.gate?.reason).toBe('pregnancy');
  });
  it('inflammation flag disables baseline categorisation; no adjusted ferritin', () => {
    const r = interpretFerritin(m('ferritin', 50), { ...postMenopausalWoman, inflammationFlag: 'yes' }, {});
    expect(r.gate?.reason).toBe('inflammation');
    expect(r.findings).toHaveLength(0);
    expect(r.value).toBe(50);
  });
  it('raised CRP (>5 mg/L) triggers the inflammation gate; 5 exactly does not', () => {
    expect(interpretFerritin(m('ferritin', 50), postMenopausalWoman, { crp: m('crp', 5.1) }).gate?.reason).toBe('inflammation');
    expect(interpretFerritin(m('ferritin', 50), postMenopausalWoman, { crp: m('crp', 5) }).gate).toBeNull();
  });
  it('unknown inflammation still shows thresholds (assumes none known)', () => {
    const r = interpretFerritin(m('ferritin', 25), { ...postMenopausalWoman, inflammationFlag: 'unspecified' }, {});
    expect(r.gate).toBeNull();
  });
  it('unknown pregnancy status in a possibly pregnant user is gated', () => {
    const r = interpretFerritin(m('ferritin', 25), { ...preMenopausalWoman, pregnancyStatus: 'unspecified' }, {});
    expect(r.gate?.reason).toBe('pregnancy-unknown');
  });
  it('sex unspecified with pregnancy unspecified is gated; with pregnancy "no" it applies', () => {
    expect(interpretFerritin(m('ferritin', 25), baseProfile, {}).gate?.reason).toBe('pregnancy-unknown');
    expect(interpretFerritin(m('ferritin', 25), { ...baseProfile, pregnancyStatus: 'no' }, {}).gate).toBeNull();
  });
  it('isKnownNotPregnant rules', () => {
    expect(isKnownNotPregnant(adultMan)).toBe(true);
    expect(isKnownNotPregnant({ ...postMenopausalWoman, pregnancyStatus: 'unspecified' })).toBe(true);
    expect(isKnownNotPregnant({ ...preMenopausalWoman, pregnancyStatus: 'unspecified' })).toBe(false);
  });
});

describe('haemoglobin thresholds', () => {
  it.each([
    [119.9, HB_RULES.belowFemale.id],
    [120, HB_RULES.notBelowFemale.id],
    [124.9, HB_RULES.notBelowFemale.id],
  ])('female %s g/L → %s', (v, id) => {
    expect(ids(interpretHaemoglobin(m('haemoglobin', v), postMenopausalWoman).findings)).toEqual([id]);
  });
  it.each([
    [124.9, HB_RULES.belowMale.id],
    [129.9, HB_RULES.belowMale.id],
    [130, HB_RULES.notBelowMale.id],
  ])('male %s g/L → %s', (v, id) => {
    expect(ids(interpretHaemoglobin(m('haemoglobin', v), adultMan).findings)).toEqual([id]);
  });
  it('sex unspecified: never chooses one cut-off', () => {
    const r = interpretHaemoglobin(m('haemoglobin', 125, { labRangeLow: 115, labRangeHigh: 165 }), { ...baseProfile, pregnancyStatus: 'no' });
    expect(r.gate?.reason).toBe('sex-unspecified');
    expect(r.findings).toHaveLength(0);
    expect(r.labRange).toEqual({ low: 115, high: 165 });
    expect(r.labRangeComparison).toBe('within-lab-range');
  });
  it('pregnancy: not applied', () => {
    expect(interpretHaemoglobin(m('haemoglobin', 105), { ...preMenopausalWoman, pregnancyStatus: 'yes' }).gate?.reason).toBe('pregnancy');
  });
  it('"not below" wording does not claim a normal range', () => {
    const msg = interpretHaemoglobin(m('haemoglobin', 125), postMenopausalWoman).findings[0]!.message;
    expect(msg).toContain('does not by itself mean the result is within a normal range');
  });
});

describe('TSAT', () => {
  it('19.9 is below, 20 is not below', () => {
    expect(ids(interpretTsat(m('tsat', 19.9)).findings)).toEqual([TSAT_RULES.below.id]);
    expect(ids(interpretTsat(m('tsat', 20)).findings)).toEqual([TSAT_RULES.notBelow.id]);
  });
  it('≥20% is not presented as reassuring', () => {
    expect(interpretTsat(m('tsat', 35)).findings[0]!.message).toContain('does not by itself mean iron status is adequate');
  });
});

describe('combined notices: key user example', () => {
  it('post-menopausal woman, ferritin 25, Hb 125', () => {
    const r = interpretMeasurements({ ferritin: m('ferritin', 25), haemoglobin: m('haemoglobin', 125) }, postMenopausalWoman);
    expect(r.ferritin?.findings[0]?.ruleId).toBe(FERRITIN_BANDS.from15to30.id);
    expect(r.haemoglobin?.findings[0]?.ruleId).toBe(HB_RULES.notBelowFemale.id);
    const noticeIds = r.notices.map((n) => n.id);
    expect(noticeIds).toContain(NOTICES.ferritinLowHbNotBelow.id);
    expect(noticeIds).toContain(NOTICES.menopausePost.id);
    const all = [...r.notices.map((n) => n.message), ...r.ferritin!.findings.map((f) => f.message), ...r.haemoglobin!.findings.map((f) => f.message)].join(' ');
    expect(all).not.toMatch(/iron deficiency without anaemia/i);
    expect(all).not.toMatch(/no (further )?follow-up/i);
    expect(all).not.toMatch(/supplement|tablet|prescri/i);
  });
  it('pre-menopause does not get the post-menopause notice', () => {
    const r = interpretMeasurements({ ferritin: m('ferritin', 25), haemoglobin: m('haemoglobin', 125) }, preMenopausalWoman);
    expect(r.notices.map((n) => n.id)).not.toContain(NOTICES.menopausePost.id);
    expect(r.notices.map((n) => n.id)).toContain(NOTICES.ferritinLowHbNotBelow.id);
  });
  it('combined notice not shown when Hb is below threshold or ferritin ≥30', () => {
    expect(interpretMeasurements({ ferritin: m('ferritin', 25), haemoglobin: m('haemoglobin', 110) }, postMenopausalWoman).notices.map((n) => n.id)).not.toContain(NOTICES.ferritinLowHbNotBelow.id);
    expect(interpretMeasurements({ ferritin: m('ferritin', 30), haemoglobin: m('haemoglobin', 125) }, postMenopausalWoman).notices.map((n) => n.id)).not.toContain(NOTICES.ferritinLowHbNotBelow.id);
  });
  it('combined notice not shown when Hb rule is gated (sex unspecified)', () => {
    const p = { ...baseProfile, pregnancyStatus: 'no' as const };
    expect(interpretMeasurements({ ferritin: m('ferritin', 25), haemoglobin: m('haemoglobin', 125) }, p).notices.map((n) => n.id)).not.toContain(NOTICES.ferritinLowHbNotBelow.id);
  });
});

describe('provenance', () => {
  it('every rule and notice references only known sources', () => {
    const known = new Set(SOURCES.map((s) => s.id));
    const all = [...Object.values(FERRITIN_BANDS), ...Object.values(HB_RULES), ...Object.values(TSAT_RULES), ...Object.values(NOTICES)];
    for (const r of all) for (const id of r.sourceIds) expect(known.has(id)).toBe(true);
  });
  it('every threshold rule has at least one source', () => {
    for (const r of [...Object.values(FERRITIN_BANDS), ...Object.values(HB_RULES), ...Object.values(TSAT_RULES)]) {
      expect(r.sourceIds.length).toBeGreaterThan(0);
    }
  });
  it('lab-range comparison is reported separately from thresholds', () => {
    const r = interpretFerritin(m('ferritin', 25, { labRangeLow: 13, labRangeHigh: 150 }), postMenopausalWoman, {});
    expect(r.labRangeComparison).toBe('within-lab-range');
    expect(r.findings[0]!.ruleId).toBe(FERRITIN_BANDS.from15to30.id);
  });
});
