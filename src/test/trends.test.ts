import { describe, expect, it } from 'vitest';
import { formatSigned, seriesFor, sortByDate, summariseTrend } from '../clinical/trends';
import { ID1, ID2, ID3, ID4, bt, m } from './fixtures';

const results = [
  bt(ID3, '2026-09-01', { ferritin: m('ferritin', 31), haemoglobin: m('haemoglobin', 128) }),
  bt(ID1, '2026-01-01', { ferritin: m('ferritin', 20) }),
  bt(ID2, '2026-05-01', { haemoglobin: m('haemoglobin', 124) }),
];

describe('trend calculations', () => {
  it('sorts by test date, not insertion order', () => {
    expect(sortByDate(results).map((r) => r.date)).toEqual(['2026-01-01', '2026-05-01', '2026-09-01']);
  });

  it('is stable for duplicate dates', () => {
    const dup = [
      bt(ID2, '2026-02-01', { ferritin: m('ferritin', 22) }),
      bt(ID1, '2026-02-01', { ferritin: m('ferritin', 21) }),
    ];
    expect(sortByDate(dup).map((r) => r.id)).toEqual([ID2, ID1]);
    const s = summariseTrend(dup, 'ferritin');
    expect(s.status).toBe('ok');
    if (s.status === 'ok') expect(s.absoluteChange).toBe(-1);
  });

  it('skips records missing the optional analyte', () => {
    expect(seriesFor(results, 'ferritin').map((p) => p.value)).toEqual([20, 31]);
    expect(seriesFor(results, 'tsat')).toEqual([]);
  });

  it('computes absolute and percentage change', () => {
    const s = summariseTrend(results, 'ferritin');
    expect(s.status).toBe('ok');
    if (s.status !== 'ok') return;
    expect(s.first.date).toBe('2026-01-01');
    expect(s.last.date).toBe('2026-09-01');
    expect(s.absoluteChange).toBe(11);
    expect(s.percentChange).toBe(55);
  });

  it('handles negative change', () => {
    const s = summariseTrend([bt(ID1, '2026-01-01', { ferritin: m('ferritin', 40) }), bt(ID2, '2026-02-01', { ferritin: m('ferritin', 30) })], 'ferritin');
    expect(s.status === 'ok' && s.absoluteChange).toBe(-10);
    expect(s.status === 'ok' && s.percentChange).toBe(-25);
  });

  it('zero baseline: percentage unavailable, never 0%', () => {
    const s = summariseTrend([bt(ID1, '2026-01-01', { tsat: m('tsat', 0) }), bt(ID2, '2026-02-01', { tsat: m('tsat', 15) })], 'tsat');
    expect(s.status).toBe('ok');
    if (s.status !== 'ok') return;
    expect(s.percentChange).toBeNull();
    expect(s.percentUnavailableReason).toMatch(/Percentage unavailable/);
  });

  it('single point: insufficient data', () => {
    const s = summariseTrend([bt(ID1, '2026-01-01', { ferritin: m('ferritin', 25) })], 'ferritin');
    expect(s).toMatchObject({ status: 'insufficient', count: 1 });
  });

  it('no data: insufficient data with clear message', () => {
    const s = summariseTrend([], 'ferritin');
    expect(s.status).toBe('insufficient');
    if (s.status === 'insufficient') expect(s.message).toMatch(/no results/);
  });

  it('applies inclusive date windows', () => {
    const many = [
      bt(ID1, '2026-01-01', { ferritin: m('ferritin', 10) }),
      bt(ID2, '2026-02-01', { ferritin: m('ferritin', 20) }),
      bt(ID3, '2026-03-01', { ferritin: m('ferritin', 30) }),
      bt(ID4, '2026-04-01', { ferritin: m('ferritin', 40) }),
    ];
    const s = summariseTrend(many, 'ferritin', { from: '2026-02-01', to: '2026-03-01' });
    expect(s.status === 'ok' && [s.first.value, s.last.value, s.count]).toEqual([20, 30, 2]);
  });

  it('ignores non-finite values defensively', () => {
    const bad = [
      bt(ID1, '2026-01-01', { ferritin: m('ferritin', Number.NaN) }),
      bt(ID2, '2026-02-01', { ferritin: m('ferritin', Number.POSITIVE_INFINITY) }),
      bt(ID3, '2026-03-01', { ferritin: m('ferritin', 30) }),
    ];
    expect(seriesFor(bad, 'ferritin')).toHaveLength(1);
    expect(summariseTrend(bad, 'ferritin').status).toBe('insufficient');
  });

  it('formats signed numbers without implying direction is good or bad', () => {
    expect(formatSigned(5)).toBe('+5');
    expect(formatSigned(-5)).toBe('−5');
    expect(formatSigned(0)).toBe('0');
  });
});
