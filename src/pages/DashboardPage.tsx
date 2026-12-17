import { Link } from 'react-router-dom';
import { useAppState } from '../context/AppStateContext';
import { sortByDate } from '../clinical/trends';
import { INTERVAL_VS_THRESHOLD } from '../clinical/copy';
import { ANALYTES, ANALYTE_KEYS, CORE_ANALYTES, type AnalyteKey, type BloodTest, type Measurement } from '../schemas';
import { formatDate, formatNumber } from '../services/format';

interface Latest {
  m: Measurement;
  date: string;
  labLabel?: string;
}

/** Most recent recorded value per test, with the date it came from. */
function latestPerAnalyte(results: readonly BloodTest[]): Partial<Record<AnalyteKey, Latest>> {
  const out: Partial<Record<AnalyteKey, Latest>> = {};
  for (const r of sortByDate(results)) {
    for (const k of ANALYTE_KEYS) {
      const m = r.measurements[k];
      if (m && Number.isFinite(m.value)) out[k] = { m, date: r.date, labLabel: r.labLabel };
    }
  }
  return out;
}

function LabRange({ m, unit }: { m: Measurement; unit: string }) {
  if (m.labRangeLow === undefined && m.labRangeHigh === undefined) {
    return <span className="text-slate-700">No lab reference range entered</span>;
  }
  return (
    <span>
      Lab reference range: {m.labRangeLow !== undefined ? formatNumber(m.labRangeLow) : '–'} to{' '}
      {m.labRangeHigh !== undefined ? formatNumber(m.labRangeHigh) : '–'} {unit}
    </span>
  );
}

/**
 * Records-only dashboard: shows what the user recorded, exactly as recorded.
 * It makes no comparison with any threshold and uses no profile data.
 */
export function DashboardPage() {
  const { state } = useAppState();
  const latest = latestPerAnalyte(state.results);
  const recorded = ANALYTE_KEYS.filter((k) => latest[k]);
  const core = CORE_ANALYTES.filter((k) => latest[k]);
  const other = recorded.filter((k) => !CORE_ANALYTES.includes(k));

  return (
    <div className="space-y-6">
      <section aria-labelledby="intro-heading">
        <h1 id="intro-heading" className="text-2xl font-semibold">
          Your iron-related results
        </h1>
        <p className="mt-2 max-w-3xl">
          A private record of the figures from your lab reports, kept in this browser. You can see your latest values and
          how they have changed over time, and look up published reference figures. The app does not interpret your
          results, compare them with thresholds, or give medical advice.
        </p>
      </section>

      {recorded.length === 0 ? (
        <section className="panel" aria-labelledby="empty-heading">
          <h2 id="empty-heading" className="text-xl font-semibold">
            No results yet
          </h2>
          <p className="mt-2">Start by adding a result from your lab report.</p>
          <div className="mt-3">
            <Link to="/results" className="btn-primary">
              Add a result
            </Link>
          </div>
        </section>
      ) : (
        <section aria-labelledby="latest-heading" className="space-y-4">
          <h2 id="latest-heading" className="text-xl font-semibold">
            Latest recorded values
          </h2>
          {core.length > 0 && (
            <div className="grid gap-4 md:grid-cols-3">
              {core.map((k) => {
                const { m, date, labLabel } = latest[k]!;
                return (
                  <article key={k} aria-labelledby={`latest-${k}`} className="panel">
                    <h3 id={`latest-${k}`} className="font-semibold">
                      {ANALYTES[k].label}
                    </h3>
                    <p className="mt-1">
                      <span className="text-3xl font-semibold tabular-nums">{formatNumber(m.value)}</span>{' '}
                      <span className="text-lg">{m.unit}</span>
                    </p>
                    {m.originalUnit && m.originalValue !== undefined && m.originalUnit !== m.unit && (
                      <p className="text-sm text-slate-700">
                        Entered as {formatNumber(m.originalValue)} {m.originalUnit}
                      </p>
                    )}
                    <p className="text-sm text-slate-700">
                      Test date: {formatDate(date)}
                      {labLabel ? ` · ${labLabel}` : ''}
                    </p>
                    <p className="mt-2 text-sm">
                      <LabRange m={m} unit={m.unit} />
                    </p>
                  </article>
                );
              })}
            </div>
          )}
          {other.length > 0 && (
            <div className="panel">
              <h3 className="font-semibold">Other recorded tests</h3>
              <ul className="mt-1 space-y-1">
                {other.map((k) => {
                  const { m, date } = latest[k]!;
                  return (
                    <li key={k}>
                      {ANALYTES[k].label}: <span className="tabular-nums">{formatNumber(m.value)}</span> {m.unit} ({formatDate(date)}).{' '}
                      <LabRange m={m} unit={m.unit} />
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <Link to="/trends" className="btn-secondary">
              See trends
            </Link>
            <Link to="/results" className="btn-secondary">
              Add or edit results
            </Link>
          </div>
        </section>
      )}

      <section aria-labelledby="ref-heading" className="panel">
        <h2 id="ref-heading" className="text-xl font-semibold">
          Understanding the numbers
        </h2>
        <ul className="mt-2 ml-5 list-disc space-y-1">
          <li>{INTERVAL_VS_THRESHOLD.labInterval}</li>
          <li>{INTERVAL_VS_THRESHOLD.decisionThreshold}</li>
        </ul>
        <p className="mt-2">
          <Link to="/reference" className="link">
            Published reference figures (the same for everyone)
          </Link>
        </p>
        <p className="mt-2">If you have questions about your results, discuss them with a healthcare professional.</p>
      </section>
    </div>
  );
}
