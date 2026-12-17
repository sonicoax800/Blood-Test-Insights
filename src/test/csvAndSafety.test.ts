import { describe, expect, it } from 'vitest';
import { buildCsv, csvHeader, escapeCsvCell } from '../services/csv';
import { assertSafeStructure, parseJsonSafely, UnsafeDataError } from '../services/safeJson';
import { ID1, ID2, bt, m } from './fixtures';

describe('CSV escaping and formula-injection safety', () => {
  it.each([
    ['=SUM(A1:A2)', "'=SUM(A1:A2)"],
    ['+44 123', "'+44 123"],
    ['-2+3', "'-2+3"],
    ['@cmd', "'@cmd"],
    ['\tTAB', "'\tTAB"],
    ['plain', 'plain'],
    ['a,b', '"a,b"'],
    ['say "hi"', '"say ""hi"""'],
    ['line1\nline2', '"line1\nline2"'],
    ['line1\r\nline2', '"line1\r\nline2"'],
  ])('%j → %j', (input, expected) => {
    expect(escapeCsvCell(input)).toBe(expected);
  });

  it('handles empty and numeric values', () => {
    expect(escapeCsvCell(undefined)).toBe('');
    expect(escapeCsvCell(null)).toBe('');
    expect(escapeCsvCell(25.5)).toBe('25.5');
    expect(escapeCsvCell(Number.NaN)).toBe('');
  });

  it('builds a date-sorted CSV with header and dangerous notes neutralised', () => {
    const csv = buildCsv([
      bt(ID2, '2026-09-01', { ferritin: m('ferritin', 31) }, { note: '=HYPERLINK("http://evil")' }),
      bt(ID1, '2026-03-01', { ferritin: m('ferritin', 25, { labRangeLow: 13, labRangeHigh: 150 }) }, { labLabel: 'GP, Main St' }),
    ]);
    const lines = csv.replace(/^\uFEFF/, '').trimEnd().split('\r\n');
    expect(lines[0]).toBe(csvHeader().join(','));
    expect(lines[1]!.startsWith('2026-03-01,"GP, Main St",,25,µg/L,13,150')).toBe(true);
    expect(lines[2]).toContain(`"'=HYPERLINK(""http://evil"")"`);
  });
});

describe('structural safety for untrusted JSON', () => {
  it.each(['__proto__', 'constructor', 'prototype'])('rejects key %s at depth', (key) => {
    const text = `{"a":{"b":[{"${key}":{"polluted":true}}]}}`;
    expect(() => parseJsonSafely(text)).toThrow(UnsafeDataError);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });

  it('rejects excessive depth', () => {
    let v: unknown = 1;
    for (let i = 0; i < 40; i += 1) v = { n: v };
    expect(() => assertSafeStructure(v)).toThrow(/nested too deeply/);
  });

  it('rejects over-long strings and oversized input', () => {
    expect(() => assertSafeStructure({ s: 'x'.repeat(20_001) })).toThrow(/over-long/);
    expect(() => parseJsonSafely(' '.repeat(5 * 1024 * 1024 + 1))).toThrow(/5 MB/);
  });

  it('accepts ordinary nested data', () => {
    expect(() => parseJsonSafely('{"a":[1,2,{"b":"c"}]}')).not.toThrow();
  });
});
