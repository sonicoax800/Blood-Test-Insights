import { useId, useState } from 'react';
import { useAppState } from '../context/AppStateContext';
import { seriesFor, summariseTrend, formatSigned, type DateWindow } from '../clinical/trends';
import { ANALYTES, TREND_ANALYTES, isValidIsoDate, type AnalyteKey } from '../schemas';
import { TrendChart } from '../components/TrendChart';
import { formatDate, formatNumber } from '../services/format';

export function TrendsPage() {
  const { state } = useAppState();
  const id = useId();
  const [analyte, setAnalyte] = useState<AnalyteKey>('ferritin');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const dateWindow: DateWindow = {};
  if (from && isValidIsoDate(from)) dateWindow.from = from;
  if (to && isValidIsoDate(to)) dateWindow.to = to;
  const rangeInvalid = !!(dateWindow.from && dateWindow.to && dateWindow.from > dateWindow.to);

  const def = ANALYTES[analyte];
  const points = rangeInvalid ? [] : seriesFor(state.results, analyte, dateWindow);
  const summary = rangeInvalid ? null : summariseTrend(state.results, analyte, dateWindow);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Trends</h1>
      <form className="panel grid gap-3 sm:grid-cols-3" onSubmit={(e) => e.preventDefault()} aria-label="Trend options">
        <div>
          <label htmlFor={`${id}-metric`} className="label">
            Test
          </label>
          <select id={`${id}-metric`} className="input" value={analyte} onChange={(e) => setAnalyte(e.target.value as AnalyteKey)}>
            {TREND_ANALYTES.map((k) => (
              <option key={k} value={k}>
                {ANALYTES[k].label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${id}-from`} className="label">
            From (optional)
          </label>
          <input id={`${id}-from`} type="date" className="input" value={from} onChange={(e) => setFrom(e.target.value)} />
        </div>
        <div>
          <label htmlFor={`${id}-to`} className="label">
            To (optional)
          </label>
          <input id={`${id}-to`} type="date" className="input" value={to} onChange={(e) => setTo(e.target.value)} />
        </div>
      </form>

      {rangeInvalid && (
        <p role="alert" className="panel border-amber-500 bg-amber-50">
          The start date is after the end date. Adjust the date range.
        </p>
      )}

      <section aria-labelledby="summary-heading" className="panel">
        <h2 id="summary-heading" className="text-xl font-semibold">
          Change in {def.label}
        </h2>
        <div aria-live="polite">
          {summary?.status === 'ok' ? (
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
              <dt>First</dt>
              <dd className="tabular-nums">
                {formatNumber(summary.first.value)} {def.canonicalUnit} on {formatDate(summary.first.date)}
              </dd>
              <dt>Latest</dt>
              <dd className="tabular-nums">
                {formatNumber(summary.last.value)} {def.canonicalUnit} on {formatDate(summary.last.date)}
              </dd>
              <dt>Change</dt>
              <dd className="tabular-nums">
                {formatSigned(summary.absoluteChange)} {def.canonicalUnit}
              </dd>
              <dt>Percentage change</dt>
              <dd className="tabular-nums">
                {summary.percentChange === null ? summary.percentUnavailableReason : `${formatSigned(summary.percentChange)}%`}
              </dd>
              <dt>Results used</dt>
              <dd>{summary.count}</dd>
            </dl>
          ) : summary ? (
            <p className="mt-2">{summary.message}</p>
          ) : null}
        </div>
        <p className="mt-2 text-sm text-slate-700">
          Changes are shown as numbers only. Differences between tests can reflect laboratory method, timing and other
          factors, and a percentage on its own does not indicate whether a change matters clinically.
        </p>
      </section>

      <section aria-labelledby="chart-heading">
        <h2 id="chart-heading" className="text-xl font-semibold">
          {def.label} over time
        </h2>
        <TrendChart points={points} unit={def.canonicalUnit} label={def.shortLabel} />
      </section>
    </div>
  );
}
