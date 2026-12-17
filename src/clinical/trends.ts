/**
 * Neutral numerical trend calculations. No danger categories, no
 * "rapid decline" labels, no interpretation from a percentage alone.
 */
import type { AnalyteKey } from '../schemas/analytes';
import type { BloodTest } from '../schemas/bloodTest';

export interface TrendPoint {
  id: string;
  date: string;
  value: number;
}

export interface DateWindow {
  /** Inclusive YYYY-MM-DD bounds; omit for open-ended. */
  from?: string;
  to?: string;
}

/**
 * Sort by actual test date ascending. Ties keep their original relative
 * order (Array.prototype.sort is stable in ES2019+), then id as a final
 * deterministic tie-breaker for records with identical dates.
 */
export function sortByDate<T extends { date: string; id: string }>(items: readonly T[]): T[] {
  return items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => {
      if (a.item.date < b.item.date) return -1;
      if (a.item.date > b.item.date) return 1;
      return a.index - b.index;
    })
    .map((x) => x.item);
}

export function seriesFor(results: readonly BloodTest[], analyte: AnalyteKey, window: DateWindow = {}): TrendPoint[] {
  const points: TrendPoint[] = [];
  for (const r of sortByDate(results)) {
    if (window.from && r.date < window.from) continue;
    if (window.to && r.date > window.to) continue;
    const m = r.measurements[analyte];
    if (!m || typeof m.value !== 'number' || !Number.isFinite(m.value)) continue;
    points.push({ id: r.id, date: r.date, value: m.value });
  }
  return points;
}

export type TrendSummary =
  | { status: 'insufficient'; count: number; message: string }
  | {
      status: 'ok';
      count: number;
      first: TrendPoint;
      last: TrendPoint;
      absoluteChange: number;
      /** null when the baseline is zero: never shown as 0%. */
      percentChange: number | null;
      percentUnavailableReason: string | null;
    };

function round(n: number, dp = 2): number {
  const f = 10 ** dp;
  return Math.round(n * f) / f;
}

export function summariseTrend(results: readonly BloodTest[], analyte: AnalyteKey, window: DateWindow = {}): TrendSummary {
  const points = seriesFor(results, analyte, window);
  if (points.length < 2) {
    return {
      status: 'insufficient',
      count: points.length,
      message:
        points.length === 0
          ? 'There are no results for this test in the selected period.'
          : 'There is only one result for this test in the selected period, so no change can be calculated.',
    };
  }
  const first = points[0]!;
  const last = points[points.length - 1]!;
  const absoluteChange = round(last.value - first.value);
  const baselineZero = first.value === 0;
  return {
    status: 'ok',
    count: points.length,
    first,
    last,
    absoluteChange,
    percentChange: baselineZero ? null : round(((last.value - first.value) / first.value) * 100, 1),
    percentUnavailableReason: baselineZero ? 'Percentage unavailable: the first value is zero.' : null,
  };
}

export function formatSigned(n: number): string {
  if (n === 0) return '0';
  return n > 0 ? `+${n}` : `−${Math.abs(n)}`;
}
